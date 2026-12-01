-- Store one church profile and searchable knowledge records for the single-church Shepherd app.
CREATE TABLE public.church_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id uuid NOT NULL UNIQUE DEFAULT '00000000-0000-0000-0000-000000000001'::uuid,
  church_name text NOT NULL DEFAULT 'Hope Holl Assembly',
  church_vision text NOT NULL DEFAULT '',
  church_mission text NOT NULL DEFAULT '',
  church_address text NOT NULL DEFAULT '',
  phone_number text NOT NULL DEFAULT '',
  email_address text NOT NULL DEFAULT '',
  website text NOT NULL DEFAULT '',
  lead_pastor text NOT NULL DEFAULT '',
  assistant_pastors text NOT NULL DEFAULT '',
  service_times text NOT NULL DEFAULT '',
  branches text NOT NULL DEFAULT '',
  departments text NOT NULL DEFAULT '',
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.church_profiles TO authenticated;
GRANT UPDATE (church_name, church_vision, church_mission, church_address, phone_number, email_address, website, lead_pastor, assistant_pastors, service_times, branches, departments) ON public.church_profiles TO authenticated;
GRANT ALL ON public.church_profiles TO service_role;
ALTER TABLE public.church_profiles ENABLE ROW LEVEL SECURITY;

-- Keep FAQs searchable and optionally scoped to a department.
CREATE TABLE public.church_faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001'::uuid,
  question text NOT NULL,
  answer text NOT NULL,
  department text,
  search_document tsvector GENERATED ALWAYS AS (to_tsvector('english'::regconfig, coalesce(question, '') || ' ' || coalesce(answer, '') || ' ' || coalesce(department, ''))) STORED,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.church_faqs TO authenticated;
GRANT UPDATE (question, answer, department) ON public.church_faqs TO authenticated;
GRANT ALL ON public.church_faqs TO service_role;
ALTER TABLE public.church_faqs ENABLE ROW LEVEL SECURITY;

-- Keep sermons searchable by title, scripture references, and their teaching notes.
CREATE TABLE public.church_sermons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001'::uuid,
  sermon_title text NOT NULL,
  preacher text NOT NULL,
  sermon_date date NOT NULL,
  scripture_references text NOT NULL DEFAULT '',
  sermon_summary text NOT NULL DEFAULT '',
  key_points text NOT NULL DEFAULT '',
  action_steps text NOT NULL DEFAULT '',
  department text,
  search_document tsvector GENERATED ALWAYS AS (to_tsvector('english'::regconfig, coalesce(sermon_title, '') || ' ' || coalesce(preacher, '') || ' ' || coalesce(scripture_references, '') || ' ' || coalesce(sermon_summary, '') || ' ' || coalesce(key_points, '') || ' ' || coalesce(action_steps, '') || ' ' || coalesce(department, ''))) STORED,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.church_sermons TO authenticated;
GRANT UPDATE (sermon_title, preacher, sermon_date, scripture_references, sermon_summary, key_points, action_steps, department) ON public.church_sermons TO authenticated;
GRANT ALL ON public.church_sermons TO service_role;
ALTER TABLE public.church_sermons ENABLE ROW LEVEL SECURITY;

-- Store private document metadata and extracted text for search without exposing the original file.
CREATE TABLE public.church_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001'::uuid,
  document_title text NOT NULL,
  document_category text NOT NULL CHECK (document_category IN ('Membership Handbook', 'Workers Manual', 'Church Constitution', 'Department Guidelines', 'Training Materials', 'Policies', 'Other')),
  description text NOT NULL DEFAULT '',
  department text,
  file_path text NOT NULL UNIQUE,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 20971520),
  extracted_text text NOT NULL DEFAULT '',
  uploaded_by_name text NOT NULL DEFAULT '',
  enabled_for_ai boolean NOT NULL DEFAULT true,
  search_document tsvector GENERATED ALWAYS AS (to_tsvector('english'::regconfig, coalesce(document_title, '') || ' ' || coalesce(document_category, '') || ' ' || coalesce(description, '') || ' ' || coalesce(extracted_text, '') || ' ' || coalesce(department, ''))) STORED,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.church_documents TO authenticated;
GRANT UPDATE (document_title, document_category, description, department, file_path, mime_type, file_size_bytes, extracted_text, uploaded_by_name, enabled_for_ai) ON public.church_documents TO authenticated;
GRANT ALL ON public.church_documents TO service_role;
ALTER TABLE public.church_documents ENABLE ROW LEVEL SECURITY;

-- Store curated Q&A training entries separately from the public FAQ list.
CREATE TABLE public.church_ai_training (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001'::uuid,
  question text NOT NULL,
  answer text NOT NULL,
  department text,
  search_document tsvector GENERATED ALWAYS AS (to_tsvector('english'::regconfig, coalesce(question, '') || ' ' || coalesce(answer, '') || ' ' || coalesce(department, ''))) STORED,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.church_ai_training TO authenticated;
GRANT UPDATE (question, answer, department) ON public.church_ai_training TO authenticated;
GRANT ALL ON public.church_ai_training TO service_role;
ALTER TABLE public.church_ai_training ENABLE ROW LEVEL SECURITY;

-- Match the existing Shepherd role model: approved Pastorate/Admin manage all; approved HODs read shared or assigned-department records only.
CREATE OR REPLACE FUNCTION app.can_view_knowledge_department(_user_id uuid, _department text)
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
REVOKE ALL ON FUNCTION app.can_view_knowledge_department(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION app.can_view_knowledge_department(uuid, text) TO authenticated, service_role;

-- Allow approved HODs to read the global church profile; only Pastorate/Admin can change it.
CREATE POLICY church_profiles_read_authorized ON public.church_profiles FOR SELECT TO authenticated
USING (app.has_full_access(auth.uid()) OR app.has_role(auth.uid(), 'hod'::public.app_role));
CREATE POLICY church_profiles_insert_full_access ON public.church_profiles FOR INSERT TO authenticated
WITH CHECK (app.has_full_access(auth.uid()) AND created_by = auth.uid() AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_profiles_update_full_access ON public.church_profiles FOR UPDATE TO authenticated
USING (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid)
WITH CHECK (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_profiles_delete_full_access ON public.church_profiles FOR DELETE TO authenticated
USING (app.has_full_access(auth.uid()));

-- Limit FAQ reads by department while granting management only to full-access users.
CREATE POLICY church_faqs_read_authorized ON public.church_faqs FOR SELECT TO authenticated
USING (app.can_view_knowledge_department(auth.uid(), department));
CREATE POLICY church_faqs_insert_full_access ON public.church_faqs FOR INSERT TO authenticated
WITH CHECK (app.has_full_access(auth.uid()) AND created_by = auth.uid() AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_faqs_update_full_access ON public.church_faqs FOR UPDATE TO authenticated
USING (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid)
WITH CHECK (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_faqs_delete_full_access ON public.church_faqs FOR DELETE TO authenticated
USING (app.has_full_access(auth.uid()));

-- Apply the same department and edit rules to sermon records.
CREATE POLICY church_sermons_read_authorized ON public.church_sermons FOR SELECT TO authenticated
USING (app.can_view_knowledge_department(auth.uid(), department));
CREATE POLICY church_sermons_insert_full_access ON public.church_sermons FOR INSERT TO authenticated
WITH CHECK (app.has_full_access(auth.uid()) AND created_by = auth.uid() AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_sermons_update_full_access ON public.church_sermons FOR UPDATE TO authenticated
USING (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid)
WITH CHECK (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_sermons_delete_full_access ON public.church_sermons FOR DELETE TO authenticated
USING (app.has_full_access(auth.uid()));

-- Apply department-aware reads and full-access management to document metadata.
CREATE POLICY church_documents_read_authorized ON public.church_documents FOR SELECT TO authenticated
USING (app.can_view_knowledge_department(auth.uid(), department));
CREATE POLICY church_documents_insert_full_access ON public.church_documents FOR INSERT TO authenticated
WITH CHECK (app.has_full_access(auth.uid()) AND created_by = auth.uid() AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_documents_update_full_access ON public.church_documents FOR UPDATE TO authenticated
USING (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid)
WITH CHECK (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_documents_delete_full_access ON public.church_documents FOR DELETE TO authenticated
USING (app.has_full_access(auth.uid()));

-- Apply department-aware reads and full-access management to AI training entries.
CREATE POLICY church_ai_training_read_authorized ON public.church_ai_training FOR SELECT TO authenticated
USING (app.can_view_knowledge_department(auth.uid(), department));
CREATE POLICY church_ai_training_insert_full_access ON public.church_ai_training FOR INSERT TO authenticated
WITH CHECK (app.has_full_access(auth.uid()) AND created_by = auth.uid() AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_ai_training_update_full_access ON public.church_ai_training FOR UPDATE TO authenticated
USING (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid)
WITH CHECK (app.has_full_access(auth.uid()) AND church_id = '00000000-0000-0000-0000-000000000001'::uuid);
CREATE POLICY church_ai_training_delete_full_access ON public.church_ai_training FOR DELETE TO authenticated
USING (app.has_full_access(auth.uid()));

-- Index document/sermon/FAQ/training text for fast, bounded AI retrieval.
CREATE INDEX church_faqs_search_document_idx ON public.church_faqs USING gin (search_document);
CREATE INDEX church_sermons_search_document_idx ON public.church_sermons USING gin (search_document);
CREATE INDEX church_documents_search_document_idx ON public.church_documents USING gin (search_document);
CREATE INDEX church_ai_training_search_document_idx ON public.church_ai_training USING gin (search_document);
CREATE INDEX church_documents_ai_enabled_idx ON public.church_documents (enabled_for_ai, created_at DESC);
CREATE INDEX church_sermons_date_idx ON public.church_sermons (sermon_date DESC);

-- Keep edited timestamps current for all knowledge records.
CREATE TRIGGER church_profiles_updated_at BEFORE UPDATE ON public.church_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER church_faqs_updated_at BEFORE UPDATE ON public.church_faqs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER church_sermons_updated_at BEFORE UPDATE ON public.church_sermons FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER church_documents_updated_at BEFORE UPDATE ON public.church_documents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER church_ai_training_updated_at BEFORE UPDATE ON public.church_ai_training FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Return only relevant, AI-enabled knowledge to the authenticated chat handler; documents are reduced to short matching excerpts.
CREATE OR REPLACE FUNCTION app.search_ai_knowledge(p_query text, p_limit integer DEFAULT 8)
RETURNS TABLE (source_type text, title text, content text, department text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, app, pg_temp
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
REVOKE ALL ON FUNCTION app.search_ai_knowledge(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION app.search_ai_knowledge(text, integer) TO service_role;

-- Keep document files private; their read scope mirrors the document rows, while writes stay Pastorate/Admin-only.
CREATE POLICY ai_knowledge_documents_read ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'ai-knowledge-documents'
  AND EXISTS (
    SELECT 1 FROM public.church_documents d
    WHERE d.file_path = storage.objects.name
      AND d.church_id = '00000000-0000-0000-0000-000000000001'::uuid
      AND app.can_view_knowledge_department(auth.uid(), d.department)
  )
);
CREATE POLICY ai_knowledge_documents_insert ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'ai-knowledge-documents'
  AND (storage.foldername(name))[1] = '00000000-0000-0000-0000-000000000001'
  AND app.has_full_access(auth.uid())
);
CREATE POLICY ai_knowledge_documents_update ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'ai-knowledge-documents'
  AND (storage.foldername(name))[1] = '00000000-0000-0000-0000-000000000001'
  AND app.has_full_access(auth.uid())
)
WITH CHECK (
  bucket_id = 'ai-knowledge-documents'
  AND (storage.foldername(name))[1] = '00000000-0000-0000-0000-000000000001'
  AND app.has_full_access(auth.uid())
);
CREATE POLICY ai_knowledge_documents_delete ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'ai-knowledge-documents'
  AND (storage.foldername(name))[1] = '00000000-0000-0000-0000-000000000001'
  AND app.has_full_access(auth.uid())
);