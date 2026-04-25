-- 1. EXTEND SUBSCRIPTIONS
-- Store the anniversary day to trigger check-ins
ALTER TABLE public.client_subscriptions ADD COLUMN IF NOT EXISTS anniversary_day INTEGER DEFAULT EXTRACT(DAY FROM NOW());

-- 2. AI PLANNING TABLES

-- Monthly Check-in Sessions
CREATE TABLE IF NOT EXISTS public.ai_monthly_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  month_year TEXT NOT NULL, -- Format: YYYY-MM
  status TEXT NOT NULL DEFAULT 'vazio' CHECK (status IN ('vazio', 'em_conversa', 'processando_ia', 'concluido')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(client_id, month_year)
);

-- Raw Responses from the client
CREATE TABLE IF NOT EXISTS public.ai_monthly_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checkin_id UUID NOT NULL REFERENCES public.ai_monthly_checkins(id) ON DELETE CASCADE,
  question_key TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI Content Suggestions (Visible to Admin first)
CREATE TABLE IF NOT EXISTS public.ai_content_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checkin_id UUID NOT NULL REFERENCES public.ai_monthly_checkins(id) ON DELETE CASCADE,
  category TEXT, -- Post, Video, Reels, etc
  title TEXT NOT NULL,
  suggested_copy TEXT,
  rationale TEXT, -- Why IA suggested this
  suggested_date DATE,
  admin_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI Admin Strategic Summaries
CREATE TABLE IF NOT EXISTS public.ai_admin_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checkin_id UUID NOT NULL REFERENCES public.ai_monthly_checkins(id) ON DELETE CASCADE,
  summary TEXT NOT NULL,
  operational_tips TEXT, -- Suggestion for the team
  upsell_opportunities TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI Client Insights (Long term learning)
CREATE TABLE IF NOT EXISTS public.ai_client_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL, -- Preference, PainPoint, Style
  content TEXT NOT NULL,
  strength INTEGER DEFAULT 1, -- How many times this was reinforced
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. AUTOMATION

CREATE TRIGGER set_updated_at_ai_checkins BEFORE UPDATE ON public.ai_monthly_checkins FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- 4. RLS POLICIES

ALTER TABLE public.ai_monthly_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_monthly_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_content_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_admin_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_client_insights ENABLE ROW LEVEL SECURITY;

-- CLIENTS
CREATE POLICY "Clients see their own checkins" ON public.ai_monthly_checkins
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.client_id = public.ai_monthly_checkins.client_id));

CREATE POLICY "Clients respond to checkins" ON public.ai_monthly_responses
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.ai_monthly_checkins c
    JOIN public.profiles p ON p.client_id = c.client_id
    WHERE p.user_id = auth.uid() AND c.id = public.ai_monthly_responses.checkin_id
  ));

-- ADMINS (The user requested Admin reviews first)
CREATE POLICY "Admins manage AI planning" ON public.ai_monthly_checkins
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));

CREATE POLICY "Admins view suggestions and summaries" ON public.ai_content_suggestions
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));

CREATE POLICY "Admins view AI summaries" ON public.ai_admin_summaries
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));

-- Note: Clients don't see suggestions until admin converts them to service_requests (existing table) or manually shares them.
