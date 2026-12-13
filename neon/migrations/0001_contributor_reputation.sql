-- Neon migration 0001: restore the contributor reputation read model.
-- The view is intentionally security_invoker so base-table RLS remains effective.
CREATE OR REPLACE VIEW public.contributor_reputation WITH (security_invoker = true) AS
SELECT
  contributor_id,
  COUNT(*)::integer AS approved_contributions,
  (COUNT(*) * 10)::integer AS reputation_points
FROM public.collaborator_resources
WHERE status = 'approved'
GROUP BY contributor_id;

REVOKE ALL ON public.contributor_reputation FROM PUBLIC, authenticated;
GRANT SELECT ON public.contributor_reputation TO authenticated;
