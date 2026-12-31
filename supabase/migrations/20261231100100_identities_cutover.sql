ALTER TABLE "public"."profiles" ALTER COLUMN "identity_id" SET NOT NULL;

DROP INDEX IF EXISTS "public"."profiles_username_tenant_id_key";

ALTER TABLE "public"."profiles"
    DROP COLUMN "username",
    DROP COLUMN "display_name",
    DROP COLUMN "about",
    DROP COLUMN "photo",
    DROP COLUMN "country",
    DROP COLUMN "website";

CREATE OR REPLACE FUNCTION "public"."is_username_available"("username" "text", "exclude_profile_id" integer DEFAULT NULL)
    RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $_$
  SELECT CASE WHEN $1 IS NULL THEN false
  ELSE NOT EXISTS (
    SELECT 1 FROM identities i
    WHERE LOWER(i.username) = LOWER($1)
      AND ($2 IS NULL OR i.id IS DISTINCT FROM (SELECT p.identity_id FROM profiles p WHERE p.id = $2))
  ) END;
$_$;

CREATE OR REPLACE FUNCTION "public"."create_profile"(
  "p_auth_id" "uuid",
  "p_profile_type" bigint,
  "p_signup_source" "text" DEFAULT 'sign_up',
  "p_display_name" "text" DEFAULT '',
  "p_username" "text" DEFAULT NULL,
  "p_about" "text" DEFAULT NULL,
  "p_website" "text" DEFAULT NULL,
  "p_photo" "json" DEFAULT NULL,
  "p_cover_images" "json"[] DEFAULT NULL,
  "p_moderation" "text" DEFAULT NULL
)
    RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
DECLARE
  v_tenant_id text := (SELECT current_setting('request.headers', true))::json ->> 'x-tenant-id';
  v_is_space boolean;
  v_identity_id bigint;
  v_profile_id bigint;
BEGIN
  SELECT pt.is_space INTO v_is_space
  FROM profile_types pt
  WHERE pt.id = p_profile_type AND pt.tenant_id = v_tenant_id;

  IF v_is_space IS NULL THEN
    RAISE EXCEPTION 'Unknown profile type' USING ERRCODE = '22023';
  END IF;

  IF EXISTS (
    SELECT 1 FROM identities i
    WHERE i.auth_id = p_auth_id AND (i.is_space OR v_is_space)
  ) THEN
    RAISE EXCEPTION 'Space accounts belong to one tenant' USING ERRCODE = '42501';
  END IF;

  IF NOT v_is_space THEN
    SELECT i.id INTO v_identity_id FROM identities i WHERE i.auth_id = p_auth_id AND NOT i.is_space;
  END IF;

  IF v_identity_id IS NULL THEN
    INSERT INTO identities (auth_id, is_space, username, display_name, about, website, photo)
    VALUES (p_auth_id, v_is_space, p_username, p_display_name, p_about, p_website, p_photo)
    RETURNING id INTO v_identity_id;
  END IF;

  INSERT INTO profiles (auth_id, tenant_id, identity_id, profile_type, signup_source, cover_images, moderation)
  VALUES (p_auth_id, v_tenant_id, v_identity_id, p_profile_type, p_signup_source, p_cover_images, p_moderation)
  RETURNING id INTO v_profile_id;

  RETURN v_profile_id;
END;
$$;

CREATE OR REPLACE FUNCTION "public"."is_space_from_another_site"()
    RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM identities i
    WHERE i.auth_id = auth.uid()
      AND i.is_space
      AND NOT EXISTS (
        SELECT 1
        FROM profiles p
        WHERE p.identity_id = i.id
          AND p.tenant_id = ((SELECT current_setting('request.headers'::"text", true))::"json" ->> 'x-tenant-id'::"text")
      )
  );
$$;

CREATE OR REPLACE FUNCTION get_profiles_with_any_badge(p_tenant_id text)
RETURNS TABLE (
  profile_id bigint,
  profile_created_at timestamp with time zone,
  display_name text,
  username text,
  roles text[],
  email text,
  comments boolean,
  replies boolean,
  research_updates boolean,
  is_unsubscribed boolean,
  content_reach content_reach,
  badge_ids bigint[]
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT
    p.id AS profile_id,
    p.created_at AS profile_created_at,
    i.display_name,
    i.username,
    COALESCE(p.roles, ARRAY[]::text[]) AS roles,
    au.email::text,
    COALESCE(np.comments, true) AS comments,
    COALESCE(np.replies, true) AS replies,
    COALESCE(np.research_updates, true) AS research_updates,
    COALESCE(np.is_unsubscribed, false) AS is_unsubscribed,
    np.content_reach,
    ARRAY[]::bigint[] AS badge_ids
  FROM profile_badges_relations pbr
  INNER JOIN profiles p ON pbr.profile_id = p.id
  INNER JOIN identities i ON i.id = p.identity_id
  LEFT JOIN auth.users au ON p.auth_id = au.id
  LEFT JOIN notifications_preferences np ON p.id = np.user_id
  WHERE p.tenant_id = p_tenant_id;
END;
$$;

CREATE OR REPLACE FUNCTION get_profiles_by_badge_ids(p_badge_ids bigint[], p_tenant_id text)
RETURNS TABLE (
  profile_id bigint,
  profile_created_at timestamp with time zone,
  display_name text,
  username text,
  roles text[],
  email text,
  comments boolean,
  replies boolean,
  research_updates boolean,
  is_unsubscribed boolean,
  content_reach content_reach,
  badge_ids bigint[]
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  WITH RECURSIVE granting (badge_id) AS (
    SELECT unnest(p_badge_ids)
    UNION
    SELECT pb.id
    FROM profile_badges pb
    JOIN granting g ON pb.grants_badge_id = g.badge_id
  )
  SELECT DISTINCT
    p.id AS profile_id,
    p.created_at AS profile_created_at,
    i.display_name,
    i.username,
    COALESCE(p.roles, ARRAY[]::text[]) AS roles,
    au.email::text,
    COALESCE(np.comments, true) AS comments,
    COALESCE(np.replies, true) AS replies,
    COALESCE(np.research_updates, true) AS research_updates,
    COALESCE(np.is_unsubscribed, false) AS is_unsubscribed,
    np.content_reach,
    ARRAY[]::bigint[] AS badge_ids
  FROM profile_badges_relations pbr
  INNER JOIN profiles p ON pbr.profile_id = p.id
  INNER JOIN identities i ON i.id = p.identity_id
  LEFT JOIN auth.users au ON p.auth_id = au.id
  LEFT JOIN notifications_preferences np ON p.id = np.user_id
  WHERE pbr.profile_badge_id IN (SELECT g.badge_id FROM granting g)
  AND p.tenant_id = p_tenant_id;
END;
$$;

CREATE OR REPLACE FUNCTION get_staff_profiles(p_tenant_id text)
RETURNS TABLE (
  profile_id bigint,
  profile_created_at timestamp with time zone,
  display_name text,
  username text,
  roles text[],
  email text,
  comments boolean,
  replies boolean,
  research_updates boolean,
  is_unsubscribed boolean,
  content_reach content_reach,
  badge_ids bigint[]
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT
    p.id AS profile_id,
    p.created_at AS profile_created_at,
    i.display_name,
    i.username,
    COALESCE(p.roles, ARRAY[]::text[]) AS roles,
    au.email::text,
    COALESCE(np.comments, true) AS comments,
    COALESCE(np.replies, true) AS replies,
    COALESCE(np.research_updates, true) AS research_updates,
    COALESCE(np.is_unsubscribed, false) AS is_unsubscribed,
    np.content_reach,
    ARRAY[]::bigint[] AS badge_ids
  FROM profiles p
  INNER JOIN identities i ON i.id = p.identity_id
  LEFT JOIN auth.users au ON p.auth_id = au.id
  LEFT JOIN notifications_preferences np ON p.id = np.user_id
  WHERE p.roles && ARRAY['admin', 'editor', 'moderator']::text[]
  AND p.tenant_id = p_tenant_id;
END;
$$;

CREATE OR REPLACE FUNCTION "public"."comment_authors_by_source_id"("source_id_input" bigint) RETURNS SETOF "text"
    LANGUAGE "sql"
    SET search_path = public, pg_temp
    AS $$
  SELECT DISTINCT (i.username)
  FROM comments c
  INNER JOIN profiles p
  ON c.created_by = p.id
  INNER JOIN identities i ON i.id = p.identity_id
  WHERE c.source_id = source_id_input
$$;

CREATE OR REPLACE FUNCTION "public"."get_comments_with_votes"("p_source_type" "text", "p_source_id" bigint, "p_current_user_id" bigint DEFAULT NULL::bigint) RETURNS TABLE("id" bigint, "comment" "text", "created_at" timestamp with time zone, "modified_at" timestamp with time zone, "deleted" boolean, "source_id" bigint, "source_type" "text", "parent_id" bigint, "created_by" bigint, "profile" "json", "vote_count" bigint, "has_voted" boolean)
    LANGUAGE "plpgsql"
    SET search_path = public, pg_temp
    AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.comment,
    c.created_at,
    c.modified_at,
    c.deleted,
    c.source_id,
    c.source_type,
    c.parent_id,
    c.created_by,
    -- Build the profile JSON structure
    CASE 
      WHEN p.id IS NOT NULL THEN 
        json_build_object(
          'id', p.id,
          'display_name', i.display_name,
          'username', i.username,
          'photo', i.photo,
          'country', i.country,
          'badges', COALESCE(badges_agg.badges_array, '[]'::json)
        )
      ELSE NULL 
    END as profile,
    -- Count of useful votes for this comment
    COALESCE(vote_counts.vote_count, 0) as vote_count,
    -- Whether current user has voted on this comment
    CASE 
      WHEN p_current_user_id IS NOT NULL AND user_votes.content_id IS NOT NULL 
      THEN TRUE 
      ELSE FALSE 
    END as has_voted
  FROM comments c
  LEFT JOIN profiles p ON c.created_by = p.id
  LEFT JOIN identities i ON i.id = p.identity_id
  -- Aggregate badges for each profile
  LEFT JOIN (
    SELECT 
      pbr.profile_id,
      json_agg(
        json_build_object(
          'id', pb.id,
          'name', pb.name,
          'display_name', pb.display_name,
          'image_url', pb.image_url,
          'action_url', pb.action_url
        )
      ) as badges_array
    FROM profile_badges_relations pbr
    JOIN profile_badges pb ON pbr.profile_badge_id = pb.id
    GROUP BY pbr.profile_id
  ) badges_agg ON p.id = badges_agg.profile_id
  -- Count useful votes for each comment
  LEFT JOIN (
    SELECT 
      uv.content_id,
      COUNT(*) as vote_count
    FROM useful_votes uv
    WHERE uv.content_type = 'comments'
    GROUP BY uv.content_id
  ) vote_counts ON c.id = vote_counts.content_id
  -- Check if current user has voted on each comment
  LEFT JOIN (
    SELECT DISTINCT uv.content_id
    FROM useful_votes uv
    WHERE uv.content_type = 'comments'
      AND uv.user_id = p_current_user_id
  ) user_votes ON c.id = user_votes.content_id
  WHERE 
    c.source_type = p_source_type
    AND c.source_id = p_source_id
  ORDER BY c.created_at ASC;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_admin_comments(p_limit integer, p_offset integer, p_states text[])
RETURNS TABLE(
  id bigint,
  comment text,
  source_type text,
  source_id bigint,
  parent_id bigint,
  created_at timestamp with time zone,
  deleted boolean,
  username text,
  display_name text,
  notification_count bigint,
  source_slug text,
  total_count bigint
)
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id,
    c.comment,
    c.source_type,
    c.source_id,
    c.parent_id,
    c.created_at,
    c.deleted,
    i.username,
    i.display_name,
    (
      SELECT COUNT(*)
      FROM notifications n
      WHERE n.content_id = c.id
        AND n.content_type IN ('comments', 'comment', 'reply')
    ),
    COALESCE(pr.slug, q.slug, nw.slug, r.slug),
    c.total_count
  FROM (
    SELECT cm.*, COUNT(*) OVER () AS total_count
    FROM comments cm
    WHERE (CASE WHEN cm.deleted IS TRUE THEN 'deleted' ELSE 'published' END) = ANY(p_states)
    ORDER BY cm.created_at DESC, cm.id DESC
    LIMIT p_limit OFFSET p_offset
  ) c
  LEFT JOIN profiles p ON p.id = c.created_by
  LEFT JOIN identities i ON i.id = p.identity_id
  LEFT JOIN projects pr ON c.source_type = 'projects' AND pr.id = c.source_id AND pr.deleted IS NOT TRUE
  LEFT JOIN questions q ON c.source_type = 'questions' AND q.id = c.source_id AND q.deleted IS NOT TRUE
  LEFT JOIN news nw ON c.source_type = 'news' AND nw.id = c.source_id AND nw.deleted IS NOT TRUE
  LEFT JOIN research_updates ru ON c.source_type = 'research_updates' AND ru.id = c.source_id AND ru.deleted IS NOT TRUE
  LEFT JOIN research r ON r.id = ru.research_id AND r.deleted IS NOT TRUE
  ORDER BY c.created_at DESC, c.id DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_subscribed_users_emails_to_notify(p_content_id bigint, p_content_type text)
 RETURNS TABLE(
    email character varying,
    profile_id bigint,
    profile_created_at timestamp with time zone,
    display_name character varying,
    comments boolean,
    replies boolean,
    research_updates boolean,
    is_unsubscribed boolean
)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
    RETURN QUERY
    SELECT DISTINCT ON (p.id)
        u.email,
        p.id AS profile_id,
        p.created_at AS profile_created_at,
        i.display_name::character varying,
        np.comments,
        np.replies,
        np.research_updates,
        np.is_unsubscribed
    FROM subscribers s
    INNER JOIN profiles p ON s.user_id = p.id
    INNER JOIN identities i ON i.id = p.identity_id
    INNER JOIN auth.users u ON p.auth_id = u.id
    LEFT JOIN notifications_preferences np ON np.user_id = p.id
    WHERE s.content_id = p_content_id AND s.content_type = p_content_type
    ORDER BY p.id;
END;
$function$;

CREATE OR REPLACE FUNCTION "public"."get_projects"("search_query" "text" DEFAULT NULL::"text", "category_id" bigint DEFAULT NULL::bigint, "sort_by" "text" DEFAULT 'Newest'::"text", "limit_val" integer DEFAULT 12, "offset_val" integer DEFAULT 0, "current_username" "text" DEFAULT NULL::"text", "days_back" integer DEFAULT 7) RETURNS TABLE("id" bigint, "created_at" timestamp with time zone, "created_by" bigint, "modified_at" timestamp with time zone, "description" "text", "slug" "text", "cover_image" "json", "category" "json", "tags" "text"[], "title" "text", "moderation" "text", "total_views" bigint, "author" "json", "comment_count" integer, "useful_votes_last_week" integer)
    LANGUAGE "plpgsql"
    SET search_path = public, pg_temp
    AS $$DECLARE
    ts_query tsquery;
BEGIN
    -- Parse search query once if provided, using prefix matching for partial words
    IF search_query IS NOT NULL THEN
        -- Split search query into words and create prefix-matching tsquery with AND logic
        -- Sanitize each word to prevent tsquery injection
        ts_query := to_tsquery('english', 
          array_to_string(
            ARRAY(
              SELECT quote_literal(regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g')) || ':*'
              FROM unnest(string_to_array(trim(search_query), ' ')) AS word
              WHERE word != '' 
                AND regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g') != ''
            ),
            ' & '
          )
        );
    END IF;
    
    RETURN QUERY
    SELECT
        p.id,
        p.created_at,
        p.created_by,
        p.modified_at,
        p.description,
        p.slug,
        p.cover_image,
        (SELECT json_build_object('id', c.id, 'name', c.name)
         FROM categories c
         WHERE c.id = p.category) AS category,
        p.tags,
        p.title,
        p.moderation,
        p.total_views,
        (SELECT json_build_object(
          'id', prof.id,
          'display_name', ai.display_name,
          'username', ai.username,
          'country', ai.country,
          'badges', COALESCE(
            (SELECT json_agg(
              json_build_object(
                'id', pb.id,
                'name', pb.name,
                'display_name', pb.display_name,
                'image_url', pb.image_url,
                'action_url', pb.action_url
                )
              )
              FROM profile_badges_relations pbr
              JOIN profile_badges pb ON pb.id = pbr.profile_badge_id
              WHERE pbr.profile_id = prof.id),
              '[]'::json
          )
        ) FROM profiles prof JOIN identities ai ON ai.id = prof.identity_id WHERE prof.id = p.created_by) AS author,
        p.comment_count,
        (SELECT COALESCE(COUNT(uv.id), 0)::integer
         FROM useful_votes uv
         WHERE uv.content_id = p.id
           AND uv.content_type = 'projects'
           AND uv.created_at >= NOW() - INTERVAL '1 day' * days_back) AS useful_votes_last_week
    FROM projects p
    JOIN profiles prof ON prof.id = p.created_by
    JOIN identities pi ON pi.id = prof.identity_id
    WHERE
        (search_query IS NULL OR
         p.fts @@ ts_query OR
         pi.username ILIKE '%' || search_query || '%'
        ) AND
        (category_id IS NULL OR p.category = category_id) AND
        (p.is_draft IS NULL OR p.is_draft = FALSE) AND
        (p.deleted IS NULL OR p.deleted = FALSE) AND
        (p.moderation = 'accepted' OR pi.username = current_username)
    ORDER BY
        -- Add relevance ranking when search query is provided
        CASE WHEN search_query IS NOT NULL THEN ts_rank_cd(p.fts, ts_query) END DESC NULLS LAST,
        CASE
            WHEN sort_by = 'Newest' THEN extract(epoch from p.published_at)
            WHEN sort_by = 'LatestUpdated' THEN extract(epoch from p.modified_at)
            WHEN sort_by = 'MostComments' THEN p.comment_count
            WHEN sort_by = 'MostDownloads' THEN p.file_download_count
            WHEN sort_by = 'MostUseful' THEN
                (SELECT COALESCE(COUNT(uv.id), 0)
                 FROM useful_votes uv
                 WHERE uv.content_id = p.id AND uv.content_type = 'projects')
            WHEN sort_by = 'MostUsefulLastWeek' THEN
                (SELECT COALESCE(COUNT(uv.id), 0)
                 FROM useful_votes uv
                 WHERE uv.content_id = p.id
                   AND uv.content_type = 'projects'
                   AND uv.created_at >= NOW() - INTERVAL '1 day' * days_back)
            WHEN sort_by = 'MostViews' THEN p.total_views
            ELSE 0
        END DESC NULLS LAST,
        CASE
            WHEN sort_by = 'LeastComments' THEN p.comment_count
        END ASC NULLS LAST,
        p.published_at DESC
    LIMIT limit_val OFFSET offset_val;
END;$$;

CREATE OR REPLACE FUNCTION "public"."get_projects_count"("search_query" "text" DEFAULT NULL::"text", "category_id" integer DEFAULT NULL::integer, "current_username" "text" DEFAULT NULL::"text") RETURNS integer
    LANGUAGE "plpgsql"
    SET search_path = public, pg_temp
    AS $$
DECLARE
  ts_query tsquery;
BEGIN
    IF search_query IS NOT NULL THEN
      -- Split search query into words and create prefix-matching tsquery with AND logic
      -- Sanitize each word to prevent tsquery injection
      ts_query := to_tsquery('english', 
        array_to_string(
          ARRAY(
            SELECT quote_literal(regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g')) || ':*'
            FROM unnest(string_to_array(trim(search_query), ' ')) AS word
            WHERE word != '' 
              AND regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g') != ''
          ),
          ' & '
        )
      );
    END IF;

  RETURN (
    SELECT COUNT(*)
    FROM projects p
    INNER JOIN profiles prof ON prof.id = p.created_by
    INNER JOIN identities pi ON pi.id = prof.identity_id
    WHERE
      (search_query IS NULL OR
       p.fts @@ ts_query OR
       pi.username ILIKE '%' || search_query || '%'
      ) AND
      (category_id IS NULL OR p.category = category_id) AND
      (p.is_draft IS NULL OR p.is_draft = FALSE) AND
      (p.deleted IS NULL OR p.deleted = FALSE) AND
      (p.moderation = 'accepted' OR pi.username = current_username)
  );
END;
$$;

CREATE OR REPLACE FUNCTION "public"."get_user_projects"("username_param" "text") RETURNS TABLE("id" bigint, "comment_count" integer, "cover_image" "json", "title" "text", "slug" "text", "total_useful" bigint, "total_views" bigint, "total_downloads" bigint)
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    pr.id,
    pr.comment_count,
    pr.cover_image,
    pr.title,
    pr.slug,
    COALESCE(COUNT(uv.id), 0)::BIGINT AS total_useful,
    COALESCE(pr.total_views, 0)::BIGINT AS total_views,
    COALESCE(pr.file_download_count, 0)::BIGINT AS total_downloads
  FROM projects pr
  INNER JOIN profiles p ON p.id = pr.created_by
  INNER JOIN identities i ON i.id = p.identity_id
  LEFT JOIN useful_votes uv ON uv.content_id = pr.id AND uv.content_type = 'projects'
  WHERE i.username = username_param
  AND (pr.deleted IS NULL OR pr.deleted = FALSE)
  AND (pr.is_draft IS NULL OR pr.is_draft = FALSE)
  AND (pr.moderation = 'accepted')
  GROUP BY pr.id, pr.title, pr.slug;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_user_questions(username_param text)
 RETURNS TABLE(id bigint, comment_count bigint, images json[], title text, slug text, total_useful bigint)
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    q.id,
    q.comment_count,
    q.images,
    q.title,
    q.slug,
    COALESCE(COUNT(uv.id), 0)::BIGINT AS total_useful
  FROM questions q
  INNER JOIN profiles p ON p.id = q.created_by
  INNER JOIN identities i ON i.id = p.identity_id
  LEFT JOIN useful_votes uv ON uv.content_id = q.id AND uv.content_type = 'questions'
  WHERE i.username = username_param
  AND (q.deleted IS NULL OR q.deleted = FALSE)
  GROUP BY q.id, q.title, q.slug;
END;
$function$;

CREATE OR REPLACE FUNCTION "public"."get_user_accepted_answers"("username_param" "text") RETURNS TABLE("id" bigint, "accepted_answer_id" bigint, "comment_count" bigint, "images" "json"[], "title" "text", "slug" "text", "total_useful" bigint, "total_views" bigint)
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    q.id,
    q.accepted_answer_id,
    q.comment_count,
    q.images,
    q.title,
    q.slug,
    COALESCE(COUNT(uv.id), 0)::BIGINT AS total_useful,
    COALESCE(q.total_views, 0)::BIGINT AS total_views
  FROM questions q
  INNER JOIN comments c ON c.id = q.accepted_answer_id
  INNER JOIN profiles p ON p.id = c.created_by
  INNER JOIN identities i ON i.id = p.identity_id
  LEFT JOIN useful_votes uv ON uv.content_id = q.id AND uv.content_type = 'questions'
  WHERE i.username = username_param
  AND (q.deleted IS NULL OR q.deleted = FALSE)
  AND (c.deleted IS NULL OR c.deleted = FALSE)
  GROUP BY q.id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_questions(search_query text DEFAULT NULL::text, category_id bigint DEFAULT NULL::bigint, sort_by text DEFAULT 'Newest'::text, limit_val integer DEFAULT 20, offset_val integer DEFAULT 0)
 RETURNS TABLE(id bigint, created_at timestamp with time zone, created_by bigint, modified_at timestamp with time zone, published_at timestamp with time zone, description text, slug text, category json, tags bigint[], title text, total_views bigint, is_draft boolean, comment_count bigint, images json[], author json, accepted_answer_id bigint, accepted_answer_date timestamp with time zone)
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  ts_query tsquery;
BEGIN
  IF search_query IS NOT NULL THEN
    -- Split search query into words and create prefix-matching tsquery with AND logic
    -- Sanitize each word to prevent tsquery injection
    ts_query := to_tsquery('english', 
      array_to_string(
        ARRAY(
          SELECT quote_literal(regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g')) || ':*'
          FROM unnest(string_to_array(trim(search_query), ' ')) AS word
          WHERE word != '' 
            AND regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g') != ''
        ),
        ' & '
      )
    );
  END IF;

  RETURN QUERY
  SELECT
    q.id,
    q.created_at,
    q.created_by,
    q.modified_at,
    q.published_at,
    q.description,
    q.slug,
    (SELECT json_build_object('id', c.id, 'name', c.name) FROM categories c WHERE c.id = q.category) AS category,
    q.tags,
    q.title,
    q.total_views,
    q.is_draft,
    q.comment_count,
    q.images,
    (SELECT json_build_object(
      'id', p.id,
      'display_name', ai.display_name,
      'username', ai.username,
      'photo', ai.photo,
      'country', ai.country,
      'badges', COALESCE(
        (SELECT json_agg(
          json_build_object(
            'id', pb.id,
            'name', pb.name,
            'display_name', pb.display_name,
            'image_url', pb.image_url,
            'action_url', pb.action_url
          )
        )
        FROM profile_badges_relations pbr
        JOIN profile_badges pb ON pb.id = pbr.profile_badge_id
        WHERE pbr.profile_id = p.id),
        '[]'::json
      )
    ) FROM profiles p JOIN identities ai ON ai.id = p.identity_id WHERE p.id = q.created_by) AS author,
    q.accepted_answer_id,
    q.accepted_answer_date
  FROM questions q
  JOIN profiles prof ON prof.id = q.created_by
  JOIN identities pi ON pi.id = prof.identity_id
  WHERE
    (search_query IS NULL OR
     q.fts @@ ts_query OR
     pi.username ILIKE '%' || search_query || '%'
    ) AND
    (category_id IS NULL OR q.category = category_id) AND
    q.is_draft = FALSE AND
    (q.deleted IS NULL OR q.deleted = FALSE)
  ORDER BY
    CASE WHEN search_query IS NOT NULL THEN ts_rank_cd(q.fts, ts_query) END DESC NULLS LAST,
    CASE
      WHEN sort_by = 'Newest' THEN extract(epoch from q.published_at)
      WHEN sort_by = 'Comments' THEN q.comment_count
      ELSE 0
    END DESC NULLS LAST,
    CASE
      WHEN sort_by = 'LeastComments' THEN q.comment_count
    END ASC NULLS LAST,
    q.published_at DESC
  LIMIT limit_val OFFSET offset_val;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_questions_count(search_query text DEFAULT NULL::text, category_id integer DEFAULT NULL::integer)
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  ts_query tsquery;
BEGIN
  IF search_query IS NOT NULL THEN
    -- Split search query into words and create prefix-matching tsquery with AND logic
    -- Sanitize each word to prevent tsquery injection
    ts_query := to_tsquery('english', 
      array_to_string(
        ARRAY(
          SELECT quote_literal(regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g')) || ':*'
          FROM unnest(string_to_array(trim(search_query), ' ')) AS word
          WHERE word != '' 
            AND regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g') != ''
        ),
        ' & '
      )
    );
  END IF;

  RETURN (
    SELECT COUNT(*)
    FROM questions q
    INNER JOIN profiles prof ON prof.id = q.created_by
    INNER JOIN identities pi ON pi.id = prof.identity_id
    WHERE
      (search_query IS NULL OR
       q.fts @@ ts_query OR
       pi.username ILIKE '%' || search_query || '%'
      ) AND
      (category_id IS NULL OR q.category = category_id) AND
      q.is_draft = FALSE AND
      (q.deleted IS NULL OR q.deleted = FALSE)
  );
END;
$function$;

CREATE OR REPLACE FUNCTION "public"."get_research"("search_query" "text" DEFAULT NULL::"text", "category_id" bigint DEFAULT NULL::bigint, "research_status" "public"."research_status" DEFAULT NULL::"public"."research_status", "sort_by" "text" DEFAULT 'Newest'::"text", "limit_val" integer DEFAULT 10, "offset_val" integer DEFAULT 0, "days_back" integer DEFAULT 7) RETURNS TABLE("id" bigint, "created_at" timestamp with time zone, "created_by" bigint, "modified_at" timestamp with time zone, "description" "text", "slug" "text", "image" "json", "status" "public"."research_status", "category" "json", "tags" "text"[], "title" "text", "total_views" integer, "author" "json", "update_count" bigint, "comment_count" bigint, "useful_votes_last_week" integer)
    LANGUAGE "plpgsql"
    SET search_path = public, pg_temp
    AS $$
DECLARE
  ts_query tsquery;
BEGIN
  -- Parse the search query once if provided, using prefix matching for partial words
  IF search_query IS NOT NULL THEN
    -- Split search query into words and create prefix-matching tsquery with AND logic
    -- Sanitize each word to prevent tsquery injection
    ts_query := to_tsquery('english', 
      array_to_string(
        ARRAY(
          SELECT quote_literal(regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g')) || ':*'
          FROM unnest(string_to_array(trim(search_query), ' ')) AS word
          WHERE word != '' 
            AND regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g') != ''
        ),
        ' & '
      )
    );
  END IF;
 
  RETURN QUERY
  SELECT
    r.id,
    r.created_at,
    r.created_by,
    GREATEST(
      r.modified_at,
      COALESCE(
        (SELECT MAX(ru.modified_at) FROM research_updates ru
         WHERE ru.research_id = r.id
           AND (ru.is_draft IS NULL OR ru.is_draft = FALSE)
           AND (ru.deleted IS NULL OR ru.deleted = FALSE)),
        r.modified_at
      )
    ) AS modified_at,
    r.description,
    r.slug,
    r.image,
    r.status,
    (SELECT json_build_object('id', c.id, 'name', c.name) FROM categories c WHERE c.id = r.category) AS category,
    r.tags,
    r.title,
    r.total_views,
    (SELECT json_build_object(
      'id', p.id,
      'display_name', ai.display_name,
      'username', ai.username,
      'country', ai.country,
      'badges', COALESCE(
        (SELECT json_agg(
          json_build_object(
            'id', pb.id,
            'name', pb.name,
            'display_name', pb.display_name,
            'image_url', pb.image_url,
            'action_url', pb.action_url
          )
        )
        FROM profile_badges_relations pbr
        JOIN profile_badges pb ON pb.id = pbr.profile_badge_id
        WHERE pbr.profile_id = p.id),
        '[]'::json
      )
    ) FROM profiles p JOIN identities ai ON ai.id = p.identity_id WHERE p.id = r.created_by) AS author,
    (SELECT COUNT(*) FROM research_updates ru WHERE ru.research_id = r.id AND (ru.is_draft IS NULL OR ru.is_draft = FALSE)
          AND (ru.deleted IS NULL OR ru.deleted = FALSE)) AS update_count,
    (SELECT COALESCE(SUM(ru.comment_count), 0) FROM research_updates ru WHERE ru.research_id = r.id AND (ru.is_draft IS NULL OR ru.is_draft = FALSE)
          AND (ru.deleted IS NULL OR ru.deleted = FALSE)) AS comment_count,
    (SELECT COALESCE(COUNT(uv.id), 0)::integer
     FROM useful_votes uv
     WHERE uv.content_id = r.id
       AND uv.content_type = 'research'
       AND uv.created_at >= NOW() - INTERVAL '1 day' * days_back) AS useful_votes_last_week
  FROM research r
  JOIN profiles prof ON prof.id = r.created_by
  JOIN identities pi ON pi.id = prof.identity_id
  WHERE
    (search_query IS NULL OR
     r.fts @@ ts_query OR
     pi.username ILIKE '%' || search_query || '%'
    ) AND
    (category_id IS NULL OR r.category = category_id) AND
    (research_status IS NULL OR r.status = research_status) AND
    (r.is_draft IS NULL OR r.is_draft = FALSE) AND
    (r.deleted IS NULL OR r.deleted = FALSE)
  ORDER BY
    -- Add relevance ranking when search query is provided
    CASE WHEN search_query IS NOT NULL THEN ts_rank_cd(r.fts, ts_query) END DESC NULLS LAST,
    CASE
      WHEN sort_by = 'Newest' THEN extract(epoch from r.published_at)
      WHEN sort_by = 'LatestUpdated' THEN extract(epoch from
        GREATEST(
          r.modified_at,
          COALESCE(
            (SELECT MAX(ru.modified_at) FROM research_updates ru
             WHERE ru.research_id = r.id
               AND (ru.is_draft IS NULL OR ru.is_draft = FALSE)
               AND (ru.deleted IS NULL OR ru.deleted = FALSE)),
            r.modified_at
          )
        )
      )
      WHEN sort_by = 'MostComments' THEN
        (SELECT COALESCE(SUM(ru.comment_count), 0) FROM research_updates ru WHERE ru.research_id = r.id AND (ru.is_draft IS NULL OR ru.is_draft = FALSE)
          AND (ru.deleted IS NULL OR ru.deleted = FALSE))
      WHEN sort_by = 'MostUseful' THEN
        (SELECT COALESCE(COUNT(uv.id), 0) FROM useful_votes uv WHERE uv.content_id = r.id AND uv.content_type = 'research')
      WHEN sort_by = 'MostUsefulLastWeek' THEN
        (SELECT COALESCE(COUNT(uv.id), 0) FROM useful_votes uv
         WHERE uv.content_id = r.id
           AND uv.content_type = 'research'
           AND uv.created_at >= NOW() - INTERVAL '1 day' * days_back)
      WHEN sort_by = 'MostUpdates' THEN
        (SELECT COUNT(*) FROM research_updates ru WHERE ru.research_id = r.id AND (ru.is_draft IS NULL OR ru.is_draft = FALSE)
          AND (ru.deleted IS NULL OR ru.deleted = FALSE))
      ELSE 0
    END DESC NULLS LAST,
    CASE
      WHEN sort_by = 'LeastComments' THEN
        (SELECT COALESCE(SUM(ru.comment_count), 0) FROM research_updates ru WHERE ru.research_id = r.id AND (ru.is_draft IS NULL OR ru.is_draft = FALSE)
          AND (ru.deleted IS NULL OR ru.deleted = FALSE))
    END ASC NULLS LAST,
    r.published_at DESC
  LIMIT limit_val OFFSET offset_val;
END;
$$;

CREATE OR REPLACE FUNCTION "public"."get_research_count"("search_query" "text" DEFAULT NULL::"text", "category_id" integer DEFAULT NULL::integer, "research_status" "public"."research_status" DEFAULT NULL::"public"."research_status") RETURNS integer
    LANGUAGE "plpgsql"
    SET search_path = public, pg_temp
    AS $$
DECLARE
  ts_query tsquery;
BEGIN
  IF search_query IS NOT NULL THEN
    -- Split search query into words and create prefix-matching tsquery with AND logic
    -- Sanitize each word to prevent tsquery injection
    ts_query := to_tsquery('english', 
      array_to_string(
        ARRAY(
          SELECT quote_literal(regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g')) || ':*'
          FROM unnest(string_to_array(trim(search_query), ' ')) AS word
          WHERE word != '' 
            AND regexp_replace(lower(word), '[^a-z0-9_-]', '', 'g') != ''
        ),
        ' & '
      )
    );
  END IF;

  RETURN (
    SELECT COUNT(*)
    FROM research r
    INNER JOIN profiles prof ON prof.id = r.created_by
    INNER JOIN identities pi ON pi.id = prof.identity_id
    WHERE
      (search_query IS NULL OR
       r.fts @@ ts_query OR
       pi.username ILIKE '%' || search_query || '%'
      ) AND
      (category_id IS NULL OR r.category = category_id) AND
      (research_status IS NULL OR r.status = research_status) AND
      (r.is_draft IS NULL OR r.is_draft = FALSE) AND
      (r.deleted IS NULL OR r.deleted = FALSE)
  );
END;
$$;

CREATE OR REPLACE FUNCTION "public"."get_user_research"("username_param" "text") RETURNS TABLE("id" bigint, "image" "json", "title" "text", "slug" "text", "total_useful" bigint, "total_views" bigint, "total_downloads" bigint)
    LANGUAGE "plpgsql"
    SET "search_path" TO 'public', 'pg_temp'
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.id,
    r.image,
    r.title,
    r.slug,
    COALESCE(COUNT(uv.id), 0)::BIGINT AS total_useful,
    COALESCE(r.total_views, 0)::BIGINT AS total_views,
    (
      SELECT COALESCE(SUM(ru.file_download_count), 0)
      FROM research_updates ru
      WHERE ru.research_id = r.id
      AND (ru.deleted IS NULL OR ru.deleted = FALSE)
      AND (ru.is_draft IS NULL OR ru.is_draft = FALSE)
    )::BIGINT AS total_downloads
  FROM research r
  INNER JOIN profiles p ON p.id = r.created_by
  INNER JOIN identities i ON i.id = p.identity_id
  LEFT JOIN useful_votes uv ON uv.content_id = r.id AND uv.content_type = 'research'
  WHERE i.username = username_param
  AND (r.deleted IS NULL OR r.deleted = FALSE)
  AND (r.is_draft IS NULL OR r.is_draft = FALSE)
  GROUP BY r.id, r.title, r.slug;
END;
$$;

CREATE OR REPLACE FUNCTION "public"."get_supporters"(p_tenant_id text)
RETURNS TABLE (
  profile_id bigint,
  username text,
  display_name text,
  email text,
  tier_name text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET "search_path" TO 'public', 'pg_temp'
AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT
    p.id AS profile_id,
    i.username,
    i.display_name,
    au.email::text,
    pb.display_name AS tier_name
  FROM stripe_tier_config stc
  INNER JOIN profile_badges pb ON pb.id = stc.badge_id
  INNER JOIN profile_badges_relations pbr ON pbr.profile_badge_id = pb.id
  INNER JOIN profiles p ON p.id = pbr.profile_id
  INNER JOIN identities i ON i.id = p.identity_id
  LEFT JOIN auth.users au ON au.id = p.auth_id
  WHERE stc.tenant_id = p_tenant_id
    AND pbr.tenant_id = p_tenant_id
    AND p.tenant_id = p_tenant_id;
END;
$$;

CREATE OR REPLACE FUNCTION "public"."get_audience_members_details"("p_tenant_id" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH accounts AS MATERIALIZED (
    SELECT
      p.id,
      COALESCE(btrim(i.username), '') = '' AS no_username,
      CASE
        WHEN sub.status = 'paused' THEN 'paused'
        WHEN sub.cancel_at IS NOT NULL THEN 'set_to_end'
        WHEN sub.pause_scheduled_at IS NOT NULL THEN 'pause_planned'
        ELSE 'active'
      END AS status,
      COALESCE(sub.tier_badge_id, held.badge_id) AS tier_badge_id,
      COALESCE(paid.first_paid_at, p.created_at) AS joined_at
    FROM get_audience_segments(p_tenant_id) s
    JOIN profiles p ON p.id = s.profile_id
    JOIN identities i ON i.id = p.identity_id
    LEFT JOIN LATERAL (
      SELECT ss.status, ss.cancel_at, ss.pause_scheduled_at, ss.tier_badge_id
      FROM stripe_subscriptions ss
      WHERE ss.tenant_id = p_tenant_id
        AND ss.auth_id = p.auth_id
        AND (
          ss.status = 'paused'
          OR (ss.status = 'active' AND (ss.cancel_at IS NULL OR ss.cancel_at > now()))
        )
      ORDER BY ss.status = 'active' DESC, ss.cancel_at DESC NULLS FIRST, ss.id DESC
      LIMIT 1
    ) sub ON true
    LEFT JOIN LATERAL (
      SELECT MIN(ss.first_paid_at) AS first_paid_at
      FROM stripe_subscriptions ss
      WHERE ss.tenant_id = p_tenant_id AND ss.auth_id = p.auth_id
    ) paid ON true
    LEFT JOIN LATERAL (
      SELECT pb.id AS badge_id
      FROM profile_badges_relations pbr
      JOIN profile_badges pb ON pb.id = pbr.profile_badge_id AND pb.tenant_id = p_tenant_id
      WHERE pbr.profile_id = p.id
        AND pbr.tenant_id = p_tenant_id
        AND (
          pb.name = 'pro'
          OR EXISTS (
            SELECT 1 FROM stripe_tier_config stc
            WHERE stc.tenant_id = p_tenant_id AND stc.badge_id = pb.id
          )
        )
      ORDER BY pb.premium_tier DESC NULLS LAST, pb.id
      LIMIT 1
    ) held ON true
    WHERE s.segment = 'members'
  ), recent_messages AS MATERIALIZED (
    SELECT sender_id, receiver_id
    FROM messages
    WHERE tenant_id = p_tenant_id AND created_at >= now() - interval '90 days'
  )
  SELECT jsonb_build_object(
    'segment', 'members',
    'by_status', jsonb_build_object(
      'active', COUNT(*) FILTER (WHERE status = 'active'),
      'pause_planned', COUNT(*) FILTER (WHERE status = 'pause_planned'),
      'paused', COUNT(*) FILTER (WHERE status = 'paused'),
      'set_to_end', COUNT(*) FILTER (WHERE status = 'set_to_end')
    ),
    'by_tier', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'badge_id', t.id,
          'badge_name', t.name,
          'display_name', t.display_name,
          'total', t.total
        )
        ORDER BY t.premium_tier NULLS LAST, t.id
      )
      FROM (
        SELECT pb.id, pb.name, pb.display_name, pb.premium_tier, COUNT(a.id) AS total
        FROM profile_badges pb
        LEFT JOIN accounts a ON a.tier_badge_id = pb.id
        WHERE pb.tenant_id = p_tenant_id
        GROUP BY pb.id, pb.name, pb.display_name, pb.premium_tier
        HAVING COUNT(a.id) > 0 OR EXISTS (
          SELECT 1 FROM stripe_tier_config stc
          WHERE stc.tenant_id = p_tenant_id AND stc.badge_id = pb.id
        )
      ) t
    ), '[]'::jsonb),
    'signup', jsonb_build_object(
      'complete', COUNT(*) FILTER (WHERE NOT no_username),
      'no_username', COUNT(*) FILTER (WHERE no_username)
    ),
    'no_username_by_time', jsonb_build_object(
      'under_1_week', COUNT(*) FILTER (
        WHERE no_username AND joined_at > now() - interval '7 days'
      ),
      'weeks_1_to_4', COUNT(*) FILTER (
        WHERE no_username
          AND joined_at <= now() - interval '7 days'
          AND joined_at > now() - interval '28 days'
      ),
      'months_1_to_3', COUNT(*) FILTER (
        WHERE no_username
          AND joined_at <= now() - interval '28 days'
          AND joined_at > now() - interval '3 months'
      ),
      'over_3_months', COUNT(*) FILTER (
        WHERE no_username AND joined_at <= now() - interval '3 months'
      )
    ),
    'messages', jsonb_build_object(
      'sent', COUNT(*) FILTER (WHERE id IN (SELECT sender_id FROM recent_messages)),
      'received', COUNT(*) FILTER (WHERE id IN (SELECT receiver_id FROM recent_messages))
    )
  )
  FROM accounts;
$$;

CREATE OR REPLACE FUNCTION "public"."get_audience_core_details"("p_tenant_id" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH accounts AS MATERIALIZED (
    SELECT
      p.id,
      i.username,
      i.display_name,
      p.last_active,
      ARRAY(
        SELECT role
        FROM unnest(ARRAY['admin', 'editor', 'moderator', 'beta-tester']) AS role
        WHERE role = ANY (p.roles)
      ) AS roles
    FROM get_audience_segments(p_tenant_id) s
    JOIN profiles p ON p.id = s.profile_id
    JOIN identities i ON i.id = p.identity_id
    WHERE s.segment = 'core'
  )
  SELECT jsonb_build_object(
    'segment', 'core',
    'by_role', jsonb_build_object(
      'admin', COUNT(*) FILTER (WHERE 'admin' = ANY (roles)),
      'editor', COUNT(*) FILTER (WHERE 'editor' = ANY (roles)),
      'moderator', COUNT(*) FILTER (WHERE 'moderator' = ANY (roles)),
      'beta_tester', COUNT(*) FILTER (WHERE 'beta-tester' = ANY (roles))
    ),
    'accounts', COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'profile_id', id,
          'username', username,
          'display_name', display_name,
          'roles', roles,
          'last_active', last_active
        )
        ORDER BY last_active NULLS FIRST, id
      ),
      '[]'::jsonb
    )
  )
  FROM accounts;
$$;

CREATE OR REPLACE FUNCTION "public"."get_admin_checklist_stats"(
  "p_tenant_id" "text",
  "p_since" timestamp with time zone
)
    RETURNS jsonb
    LANGUAGE "sql"
    STABLE
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  WITH members AS (
    SELECT
      COALESCE(i.username <> '' AND i.about <> '' AND i.display_name <> '' AND i.photo ->> 'id' <> '', false) AS has_profile,
      EXISTS (SELECT 1 FROM new_member_checklist c WHERE c.profile_id = p.id AND c.step = 'share_community') AS has_shared,
      EXISTS (SELECT 1 FROM new_member_checklist c WHERE c.profile_id = p.id AND c.step = 'download_app') AS has_app,
      EXISTS (SELECT 1 FROM new_member_checklist c WHERE c.profile_id = p.id AND c.step = 'dismissed') AS has_dismissed
    FROM profiles p
    JOIN identities i ON i.id = p.identity_id
    LEFT JOIN profile_types t ON t.id = p.profile_type
    WHERE p.tenant_id = p_tenant_id
      AND p.created_at >= p_since
      AND NOT COALESCE(t.is_space, false)
  )
  SELECT jsonb_build_object(
    'members', COUNT(*),
    'complete_profile', COUNT(*) FILTER (WHERE has_profile),
    'share_community', COUNT(*) FILTER (WHERE has_shared),
    'download_app', COUNT(*) FILTER (WHERE has_app),
    'finished', COUNT(*) FILTER (WHERE has_profile AND has_shared AND has_app),
    'dismissed', COUNT(*) FILTER (WHERE has_dismissed)
  )
  FROM members;
$$;

CREATE OR REPLACE FUNCTION "public"."get_admin_profiles"(
  "p_tenant_id" "text",
  "p_search" "text" DEFAULT NULL,
  "p_profile_type" bigint DEFAULT NULL,
  "p_role" "text" DEFAULT NULL,
  "p_limit" integer DEFAULT 20,
  "p_offset" integer DEFAULT 0
)
    RETURNS TABLE(
      "id" bigint,
      "created_at" timestamp with time zone,
      "display_name" "text",
      "username" "text",
      "country" "text",
      "about" "text",
      "roles" "text"[],
      "email" "text",
      "email_confirmed" boolean,
      "last_sign_in_at" timestamp with time zone,
      "profile_type_id" bigint,
      "profile_type_name" "text",
      "badges" "text"[],
      "total_count" bigint
    )
    LANGUAGE "sql"
    STABLE
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  SELECT
    p.id,
    p.created_at,
    i.display_name,
    i.username,
    i.country,
    i.about,
    COALESCE(p.roles, ARRAY[]::text[]) AS roles,
    au.email::text,
    (au.email_confirmed_at IS NOT NULL) AS email_confirmed,
    au.last_sign_in_at,
    p.profile_type AS profile_type_id,
    pt.display_name AS profile_type_name,
    COALESCE((
      SELECT array_agg(pb.display_name ORDER BY pb.display_name)
      FROM profile_badges_relations pbr
      INNER JOIN profile_badges pb ON pb.id = pbr.profile_badge_id
      WHERE pbr.profile_id = p.id
    ), ARRAY[]::text[]) AS badges,
    COUNT(*) OVER () AS total_count
  FROM profiles p
  JOIN identities i ON i.id = p.identity_id
  LEFT JOIN auth.users au ON au.id = p.auth_id
  LEFT JOIN profile_types pt ON pt.id = p.profile_type
  WHERE p.tenant_id = p_tenant_id
    AND (p_profile_type IS NULL OR p.profile_type = p_profile_type)
    AND (p_role IS NULL OR p_role = ANY(p.roles))
    AND (
      p_search IS NULL
      OR i.display_name ILIKE '%' || p_search || '%'
      OR i.username ILIKE '%' || p_search || '%'
      OR au.email ILIKE '%' || p_search || '%'
    )
  ORDER BY p.created_at DESC, p.id DESC
  LIMIT GREATEST(p_limit, 1)
  OFFSET GREATEST(p_offset, 0);
$$;

CREATE OR REPLACE FUNCTION "public"."get_admin_share_stats"(
  "p_tenant_id" "text"
)
    RETURNS jsonb
    LANGUAGE "sql"
    STABLE
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  SELECT jsonb_build_object(
    'shares', (SELECT COUNT(*) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'shared'),
    'visits', (SELECT COUNT(*) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'visit'),
    'sharers', (SELECT COUNT(DISTINCT profile_id) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'shared'),
    'weekly', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('week_start', w.week_start, 'shares', COALESCE(c.shares, 0), 'visits', COALESCE(c.visits, 0)) ORDER BY w.week_start)
      FROM (
        SELECT generate_series(
          date_trunc('week', now() AT TIME ZONE 'utc') - interval '11 weeks',
          date_trunc('week', now() AT TIME ZONE 'utc'),
          interval '1 week'
        )::date AS week_start
      ) w
      LEFT JOIN (
        SELECT
          date_trunc('week', created_at AT TIME ZONE 'utc')::date AS week_start,
          COUNT(*) FILTER (WHERE event = 'shared') AS shares,
          COUNT(*) FILTER (WHERE event = 'visit') AS visits
        FROM share_events
        WHERE tenant_id = p_tenant_id
        GROUP BY 1
      ) c ON c.week_start = w.week_start
    ), '[]'::jsonb),
    'methods', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('method', method, 'total', total) ORDER BY total DESC, method)
      FROM (
        SELECT method, COUNT(*) AS total
        FROM share_events
        WHERE tenant_id = p_tenant_id AND event = 'shared'
        GROUP BY 1
      ) m
    ), '[]'::jsonb),
    'top_members', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('profile_id', profile_id, 'username', username, 'display_name', display_name, 'shares', shares, 'visits', visits) ORDER BY visits DESC, shares DESC, profile_id)
      FROM (
        SELECT
          p.id AS profile_id,
          i.username,
          i.display_name,
          COUNT(*) FILTER (WHERE e.event = 'shared') AS shares,
          COUNT(*) FILTER (WHERE e.event = 'visit') AS visits
        FROM share_events e
        JOIN profiles p ON p.id = e.profile_id
        JOIN identities i ON i.id = p.identity_id
        WHERE e.tenant_id = p_tenant_id
        GROUP BY p.id, i.id
        ORDER BY visits DESC, shares DESC, p.id
        LIMIT 10
      ) t
    ), '[]'::jsonb)
  );
$$;

CREATE OR REPLACE FUNCTION "public"."get_admin_ambassador_stats"(
  "p_tenant_id" "text",
  "p_limit" integer DEFAULT 25,
  "p_offset" integer DEFAULT 0
)
    RETURNS jsonb
    LANGUAGE "sql"
    STABLE
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  WITH codes AS (
    SELECT
      a.profile_id,
      a.code,
      a.created_at,
      i.username,
      i.display_name,
      COALESCE(e.shares, 0) AS shares,
      COALESCE(e.visits, 0) AS visits
    FROM ambassador_codes a
    JOIN profiles p ON p.id = a.profile_id
    JOIN identities i ON i.id = p.identity_id
    LEFT JOIN (
      SELECT
        profile_id,
        COUNT(*) FILTER (WHERE event = 'shared') AS shares,
        COUNT(*) FILTER (WHERE event = 'visit') AS visits
      FROM share_events
      WHERE tenant_id = p_tenant_id
      GROUP BY profile_id
    ) e ON e.profile_id = a.profile_id
    WHERE a.tenant_id = p_tenant_id
  )
  SELECT jsonb_build_object(
    'codes', (SELECT COUNT(*) FROM codes),
    'shared', (SELECT COUNT(*) FROM codes WHERE shares > 0),
    'opened', (SELECT COUNT(*) FROM codes WHERE visits > 0),
    'weekly', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('week_start', w.week_start, 'total', COALESCE(c.total, 0)) ORDER BY w.week_start)
      FROM (
        SELECT generate_series(
          date_trunc('week', now() AT TIME ZONE 'utc') - interval '11 weeks',
          date_trunc('week', now() AT TIME ZONE 'utc'),
          interval '1 week'
        )::date AS week_start
      ) w
      LEFT JOIN (
        SELECT date_trunc('week', created_at AT TIME ZONE 'utc')::date AS week_start, COUNT(*) AS total
        FROM codes
        GROUP BY 1
      ) c ON c.week_start = w.week_start
    ), '[]'::jsonb),
    'members', COALESCE((
      SELECT jsonb_agg(to_jsonb(m) ORDER BY visits DESC, shares DESC, created_at DESC, profile_id)
      FROM (
        SELECT * FROM codes
        ORDER BY visits DESC, shares DESC, created_at DESC, profile_id
        LIMIT p_limit OFFSET p_offset
      ) m
    ), '[]'::jsonb)
  );
$$;

REVOKE EXECUTE ON FUNCTION "public"."is_space_from_another_site"() FROM PUBLIC, "anon";
