alter table "public"."tenant_settings" add column "impact_metrics" jsonb;

CREATE OR REPLACE FUNCTION "public"."is_valid_impact_metrics"("metrics" "jsonb") RETURNS boolean
    LANGUAGE "sql" IMMUTABLE
    SET search_path = public, pg_temp
    AS $$
  SELECT CASE WHEN jsonb_typeof(metrics) <> 'array' THEN false ELSE
    NOT EXISTS (
      SELECT 1 FROM jsonb_array_elements(metrics) m
      WHERE CASE WHEN jsonb_typeof(m) <> 'object' THEN true ELSE
          m - ARRAY['id','label','question','unit','total','iconUrl','highlight','archived'] <> '{}'::jsonb
          OR jsonb_typeof(m->'id') IS DISTINCT FROM 'string'
          OR m->>'id' !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
          OR jsonb_typeof(m->'label') IS DISTINCT FROM 'string' OR btrim(m->>'label') = ''
          OR jsonb_typeof(m->'question') IS DISTINCT FROM 'string' OR btrim(m->>'question') = ''
          OR jsonb_typeof(m->'unit') IS DISTINCT FROM 'string' OR btrim(m->>'unit') = ''
          OR (m->>'total' IS DISTINCT FROM 'sum' AND m->>'total' IS DISTINCT FROM 'latest')
          OR (m ? 'iconUrl' AND jsonb_typeof(m->'iconUrl') <> 'string')
          OR (m ? 'highlight' AND jsonb_typeof(m->'highlight') <> 'boolean')
          OR (m ? 'archived' AND jsonb_typeof(m->'archived') <> 'boolean')
        END
    )
    AND (SELECT count(*) = count(DISTINCT m->>'id') FROM jsonb_array_elements(metrics) m)
  END
$$;

alter table "public"."tenant_settings" add constraint "check_impact_metrics_schema" check ("impact_metrics" IS NULL OR "public"."is_valid_impact_metrics"("impact_metrics"));
