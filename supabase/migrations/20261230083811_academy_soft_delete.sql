ALTER TABLE "public"."academy_pages" ADD COLUMN "deleted" boolean;

ALTER TABLE "public"."academy_pages" ADD COLUMN "modified_by" bigint;

ALTER TABLE ONLY "public"."academy_pages"
    ADD CONSTRAINT "academy_pages_modified_by_fkey" FOREIGN KEY ("modified_by") REFERENCES "public"."profiles"("id") ON UPDATE CASCADE ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION "public"."set_academy_page_editor"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET search_path = public, pg_temp
    AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    NEW.modified_by := (SELECT id FROM profiles WHERE auth_id = auth.uid() AND tenant_id = NEW.tenant_id);
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER "set_academy_page_editor" BEFORE INSERT OR UPDATE OF "title", "menu_title", "slug", "content", "is_draft", "deleted" ON "public"."academy_pages" FOR EACH ROW EXECUTE FUNCTION "public"."set_academy_page_editor"();

ALTER POLICY "academy_pages_select_beta_or_admin" ON "public"."academy_pages"
    USING (
        EXISTS (
            SELECT 1
            FROM "public"."profiles" p
            WHERE p.auth_id = auth.uid()
              AND ('admin' = ANY(p.roles) OR ('beta-tester' = ANY(p.roles) AND NOT "is_draft" AND "deleted" IS NOT TRUE))
        )
    );

DROP POLICY "academy_pages_delete_admin" ON "public"."academy_pages";

REVOKE DELETE ON TABLE "public"."academy_pages" FROM "authenticated";

CREATE OR REPLACE FUNCTION "public"."delete_academy_page"(
    "p_id" bigint,
    "p_menu" "jsonb",
    "p_menu_modified_at" timestamp with time zone
) RETURNS boolean
    LANGUAGE "plpgsql"
    SET search_path = public, pg_temp
    AS $$
DECLARE
  page_tenant_id text;
BEGIN
  UPDATE academy_pages
  SET deleted = true,
      modified_at = clock_timestamp()
  WHERE id = p_id
    AND deleted IS NOT TRUE
  RETURNING tenant_id INTO page_tenant_id;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  UPDATE tenant_settings
  SET academy_menu = p_menu,
      academy_menu_modified_at = clock_timestamp()
  WHERE tenant_id = page_tenant_id
    AND academy_menu_modified_at = p_menu_modified_at;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The academy menu has changed' USING ERRCODE = 'PT409';
  END IF;

  RETURN true;
END;
$$;
