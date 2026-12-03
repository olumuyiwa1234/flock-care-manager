-- Expose a narrow, approved-department visibility check for row policies and private storage rules.
CREATE OR REPLACE FUNCTION public.can_view_knowledge_department(_user_id uuid, _department text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, app
AS $$
  SELECT app.has_full_access(_user_id)
    OR (
      app.has_role(_user_id, 'hod'::public.app_role)
      AND (
        _department IS NULL
        OR _department = ANY(app.csv_list(app.my_sub_role(_user_id)))
      )
    )
$$;
REVOKE ALL ON FUNCTION public.can_view_knowledge_department(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_knowledge_department(uuid, text) TO authenticated, service_role;

-- Update knowledge reads to use the public helper while preserving full-access-only edits.
DROP POLICY church_faqs_read_authorized ON public.church_faqs;
CREATE POLICY church_faqs_read_authorized ON public.church_faqs FOR SELECT TO authenticated
USING (public.can_view_knowledge_department(auth.uid(), department));
DROP POLICY church_sermons_read_authorized ON public.church_sermons;
CREATE POLICY church_sermons_read_authorized ON public.church_sermons FOR SELECT TO authenticated
USING (public.can_view_knowledge_department(auth.uid(), department));
DROP POLICY church_documents_read_authorized ON public.church_documents;
CREATE POLICY church_documents_read_authorized ON public.church_documents FOR SELECT TO authenticated
USING (public.can_view_knowledge_department(auth.uid(), department));
DROP POLICY church_ai_training_read_authorized ON public.church_ai_training;
CREATE POLICY church_ai_training_read_authorized ON public.church_ai_training FOR SELECT TO authenticated
USING (public.can_view_knowledge_department(auth.uid(), department));
DROP POLICY ai_knowledge_documents_read ON storage.objects;
CREATE POLICY ai_knowledge_documents_read ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'ai-knowledge-documents'
  AND EXISTS (
    SELECT 1 FROM public.church_documents d
    WHERE d.file_path = storage.objects.name
      AND d.church_id = '00000000-0000-0000-0000-000000000001'::uuid
      AND public.can_view_knowledge_department(auth.uid(), d.department)
  )
);

-- Return only relevant, AI-enabled knowledge to the authenticated chat handler; documents are reduced to short matching excerpts.
CREATE OR REPLACE FUNCTION public.search_ai_knowledge(p_query text, p_limit integer DEFAULT 8)
RETURNS TABLE (source_type text, title text, content text, department text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  WITH query_terms AS (
    SELECT plainto_tsquery('english'::regconfig, left(coalesce(p_query, ''), 1600)) AS terms
  ),
  profile_context AS (
    SELECT
      'Church Profile'::text AS source_type,
      'Church Profile'::text AS title,
      jsonb_strip_nulls(jsonb_build_object(
        'Church Name', nullif(church_name, ''),
        'Vision', nullif(church_vision, ''),
        'Mission', nullif(church_mission, ''),
        'Address', nullif(church_address, ''),
        'Phone', nullif(phone_number, ''),
        'Email', nullif(email_address, ''),
        'Website', nullif(website, ''),
        'Lead Pastor', nullif(lead_pastor, ''),
        'Assistant Pastors', nullif(assistant_pastors, ''),
        'Service Times', nullif(service_times, ''),
        'Branches', nullif(branches, ''),
        'Departments', nullif(departments, '')
      ))::text AS content,
      NULL::text AS department
    FROM public.church_profiles
    WHERE church_id = '00000000-0000-0000-0000-000000000001'::uuid
  ),
  matched_context AS (
    SELECT 'FAQ'::text AS source_type, f.question AS title,
      'Question: ' || f.question || E'\nAnswer: ' || f.answer AS content,
      f.department, ts_rank_cd(f.search_document, q.terms) AS relevance
    FROM public.church_faqs f CROSS JOIN query_terms q
    WHERE f.church_id = '00000000-0000-0000-0000-000000000001'::uuid
      AND numnode(q.terms) > 0 AND f.search_document @@ q.terms
    UNION ALL
    SELECT 'Sermon', s.sermon_title,
      concat_ws(E'\n', 'Preacher: ' || s.preacher, 'Date: ' || s.sermon_date::text,
        'Scripture: ' || s.scripture_references, 'Summary: ' || s.sermon_summary,
        'Key points: ' || s.key_points, 'Action steps: ' || s.action_steps),
      s.department, ts_rank_cd(s.search_document, q.terms)
    FROM public.church_sermons s CROSS JOIN query_terms q
    WHERE s.church_id = '00000000-0000-0000-0000-000000000001'::uuid
      AND numnode(q.terms) > 0 AND s.search_document @@ q.terms
    UNION ALL
    SELECT 'Training Data', t.question,
      'Question: ' || t.question || E'\nAnswer: ' || t.answer,
      t.department, ts_rank_cd(t.search_document, q.terms)
    FROM public.church_ai_training t CROSS JOIN query_terms q
    WHERE t.church_id = '00000000-0000-0000-0000-000000000001'::uuid
      AND numnode(q.terms) > 0 AND t.search_document @@ q.terms
    UNION ALL
    SELECT 'Document', d.document_title,
      concat_ws(E'\n', 'Category: ' || d.document_category, 'Description: ' || d.description,
        ts_headline('english', d.extracted_text, q.terms,
          'MaxFragments=3,MinWords=8,MaxWords=45,StartSel=[,StopSel=]')),
      d.department, ts_rank_cd(d.search_document, q.terms)
    FROM public.church_documents d CROSS JOIN query_terms q
    WHERE d.church_id = '00000000-0000-0000-0000-000000000001'::uuid
      AND d.enabled_for_ai = true
      AND numnode(q.terms) > 0 AND d.search_document @@ q.terms
  ),
  selected_context AS (
    SELECT source_type, title, content, department
    FROM matched_context
    ORDER BY relevance DESC, title
    LIMIT least(greatest(coalesce(p_limit, 8), 1), 12)
  )
  SELECT source_type, title, content, department FROM profile_context
  UNION ALL
  SELECT source_type, title, content, department FROM selected_context
$$;
REVOKE ALL ON FUNCTION public.search_ai_knowledge(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_ai_knowledge(text, integer) TO service_role;

-- Mark the initial internal-schema helpers as intentionally replaced by their public equivalents.
COMMENT ON FUNCTION app.can_view_knowledge_department(uuid, text) IS 'DEPRECATED: replaced by public.can_view_knowledge_department for app policies and storage rules.';
COMMENT ON FUNCTION app.search_ai_knowledge(text, integer) IS 'DEPRECATED: replaced by public.search_ai_knowledge for server-side chat retrieval.';