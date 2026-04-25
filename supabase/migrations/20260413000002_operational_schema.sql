-- 1. OPERATIONAL TABLES

-- Service Requests (Demandas)
CREATE TABLE IF NOT EXISTS public.service_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'for_approval', 'completed', 'cancelled')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Deliverables (Materiais/Entregas)
CREATE TABLE IF NOT EXISTS public.deliverables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT, -- Link para Supabase Storage
  file_type TEXT CHECK (file_type IN ('image', 'video', 'copy', 'document', 'other')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Approvals (Histórico de aprovação)
CREATE TABLE IF NOT EXISTS public.approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deliverable_id UUID NOT NULL REFERENCES public.deliverables(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id), -- Quem aprovou/rejeitou
  status TEXT NOT NULL CHECK (status IN ('approved', 'rejected')),
  feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Publications (Agenda de postagens)
CREATE TABLE IF NOT EXISTS public.publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deliverable_id UUID NOT NULL REFERENCES public.deliverables(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('instagram', 'tiktok', 'youtube', 'facebook', 'linkedin', 'other')),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'published', 'failed')),
  scheduled_for TIMESTAMPTZ NOT NULL,
  published_at TIMESTAMPTZ,
  post_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Content Library (Arquivos finais)
CREATE TABLE IF NOT EXISTS public.content_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  deliverable_id UUID REFERENCES public.deliverables(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications (In-app only)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. AUTOMATION & TRIGGERS

-- Automate updated_at
CREATE TRIGGER set_updated_at_requests BEFORE UPDATE ON public.service_requests FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER set_updated_at_deliverables BEFORE UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER set_updated_at_publications BEFORE UPDATE ON public.publications FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- 3. INDEXES
CREATE INDEX idx_requests_client_id ON public.service_requests(client_id);
CREATE INDEX idx_requests_status ON public.service_requests(status);
CREATE INDEX idx_deliverables_request_id ON public.deliverables(request_id);
CREATE INDEX idx_approvals_deliverable_id ON public.approvals(deliverable_id);
CREATE INDEX idx_publications_scheduled ON public.publications(scheduled_for);
CREATE INDEX idx_notifications_profile_read ON public.notifications(profile_id, is_read);

-- 4. RLS POLICIES (Advanced Isolation)

-- Enable RLS
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- SERVICE REQUESTS
CREATE POLICY "Admins manage requests for their portfolio" ON public.service_requests
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Clients view their own requests" ON public.service_requests
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.user_id = auth.uid() AND profiles.client_id = public.service_requests.client_id));

-- DELIVERABLES
CREATE POLICY "Admins manage deliverables" ON public.deliverables
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Clients view deliverables of their requests" ON public.deliverables
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      JOIN public.profiles p ON p.client_id = sr.client_id
      WHERE p.user_id = auth.uid() AND sr.id = public.deliverables.request_id
    )
  );

-- APPROVALS
CREATE POLICY "Anyone can create approvals" ON public.approvals FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Anyone can view relevant approvals" ON public.approvals FOR SELECT TO authenticated USING (TRUE); -- Simplified for now

-- NOTIFICATIONS
CREATE POLICY "Users manage their own notifications" ON public.notifications
  FOR ALL TO authenticated
  USING (profile_id = (SELECT id FROM public.profiles WHERE user_id = auth.uid()));
