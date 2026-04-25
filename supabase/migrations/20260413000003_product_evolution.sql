-- 1. PRODUCT EVOLUTION TABLES

-- Client briefing (Onboarding & Brand Identity)
CREATE TABLE IF NOT EXISTS public.client_briefings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID UNIQUE NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  segment TEXT,
  main_goal TEXT,
  main_channels TEXT[], -- instagram, tiktok, etc
  content_types TEXT[], -- static, reels, carrossel
  tone_of_voice TEXT,
  visual_references TEXT,
  existing_materials TEXT,
  is_verified BOOLEAN DEFAULT FALSE, -- Admin verification
  last_updated_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Service Request Comments (Internal communication per demand)
CREATE TABLE IF NOT EXISTS public.request_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Support Tickets
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Support Messages
CREATE TABLE IF NOT EXISTS public.support_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Upsell Offers & Client Add-ons
CREATE TABLE IF NOT EXISTS public.upsell_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(12,2) NOT NULL,
  service_type TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.client_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  offer_id UUID NOT NULL REFERENCES public.upsell_offers(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'approved', 'billed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. AUTOMATION & NOTIFICATIONS

-- Trigger to notify Admins when a briefing is updated
CREATE OR REPLACE FUNCTION public.notify_briefing_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Notify the manager of this client
  INSERT INTO public.notifications (profile_id, title, message, type)
  SELECT c.manager_id, 'Briefing Atualizado', 'O cliente ' || c.name || ' atualizou os detalhes da marca/briefing.', 'warning'
  FROM public.clients c
  WHERE c.id = NEW.client_id AND c.manager_id IS NOT NULL;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_briefing_updated
  AFTER UPDATE ON public.client_briefings
  FOR EACH ROW EXECUTE FUNCTION public.notify_briefing_update();

-- 3. RLS POLICIES

ALTER TABLE public.client_briefings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.request_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upsell_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_addons ENABLE ROW LEVEL SECURITY;

-- POLICY: Briefings
CREATE POLICY "Clients see and edit their own briefing" ON public.client_briefings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.client_id = public.client_briefings.client_id));

CREATE POLICY "Admins view all briefings in portfolio" ON public.client_briefings
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));

-- POLICY: Comments
CREATE POLICY "Users can see comments for their requests" ON public.request_comments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      JOIN public.profiles p ON p.client_id = sr.client_id
      WHERE (p.user_id = auth.uid() AND sr.id = public.request_comments.request_id)
      OR (EXISTS (SELECT 1 FROM public.profiles p2 WHERE p2.user_id = auth.uid() AND p2.role = 'admin'))
    )
  );

CREATE POLICY "Users can comment on their requests" ON public.request_comments
  FOR INSERT TO authenticated
  WITH CHECK (TRUE); -- Simplified check for MVP

-- POLICY: Support
CREATE POLICY "Clients manage their tickets" ON public.support_tickets FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.client_id = public.support_tickets.client_id));
CREATE POLICY "Admins manage all tickets" ON public.support_tickets FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));

-- POLICY: Upsell
CREATE POLICY "Everyone views active offers" ON public.upsell_offers FOR SELECT TO authenticated USING (is_active = TRUE);
CREATE POLICY "Clients view their own addons" ON public.client_addons FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.client_id = public.client_addons.client_id));
CREATE POLICY "Clients request addons" ON public.client_addons FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admins manage addons" ON public.client_addons FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));
