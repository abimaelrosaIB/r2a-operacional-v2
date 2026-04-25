-- 1. EXTENSIONS & UTILS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Function to handle updated_at
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. TABLES

-- Clients: Gestão de clientes e contatos
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  company_name TEXT,
  document TEXT UNIQUE, -- CPF ou CNPJ
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Models: Modelos de serviço ou templates
CREATE TABLE IF NOT EXISTS public.models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Plans: Planos comerciais e precificação
CREATE TABLE IF NOT EXISTS public.plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Services: Catálogo de serviços individuais
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  service_type TEXT NOT NULL DEFAULT 'other',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Client Subscriptions: Tabela de ligação entre clientes e planos
CREATE TABLE IF NOT EXISTS public.client_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'past_due', 'cancelled')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TRIGGERS (Automate updated_at)

CREATE TRIGGER set_updated_at_clients BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER set_updated_at_models BEFORE UPDATE ON public.models FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER set_updated_at_plans BEFORE UPDATE ON public.plans FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER set_updated_at_services BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER set_updated_at_subscriptions BEFORE UPDATE ON public.client_subscriptions FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- 4. INDEXES (Performance)

CREATE INDEX IF NOT EXISTS idx_clients_email ON public.clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_phone ON public.clients(phone);
CREATE INDEX IF NOT EXISTS idx_clients_name ON public.clients(name);
CREATE INDEX IF NOT EXISTS idx_clients_status ON public.clients(status);

CREATE INDEX IF NOT EXISTS idx_models_name ON public.models(name);
CREATE INDEX IF NOT EXISTS idx_models_status ON public.models(status);

CREATE INDEX IF NOT EXISTS idx_plans_status ON public.plans(status);

CREATE INDEX IF NOT EXISTS idx_services_status ON public.services(status);
CREATE INDEX IF NOT EXISTS idx_services_type ON public.services(service_type);

CREATE INDEX IF NOT EXISTS idx_subs_client_id ON public.client_subscriptions(client_id);
CREATE INDEX IF NOT EXISTS idx_subs_status ON public.client_subscriptions(status);

-- 5. INITIAL DATA (Services Catalog)

INSERT INTO public.services (name, description, service_type) VALUES
('Social Media', 'Gestão completa de redes sociais', 'social_media'),
('Criação de Imagem', 'Desenvolvimento de artes visuais', 'design'),
('Criação de Post', 'Elaboração de posts para redes sociais', 'social_media'),
('Copy para Post', 'Redação publicitária focada em engajamento', 'copywriting'),
('Gestão de Campanhas', 'Otimização e monitoramento de tráfego pago', 'advertising'),
('Estratégia de Conteúdo', 'Planejamento estratégico de inbound marketing', 'content_strategy')
ON CONFLICT DO NOTHING;

-- 6. RLS (Permissive Policies - "VAMOS MANTER ABERTO")

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_subscriptions ENABLE ROW LEVEL SECURITY;

-- Creating permissive policies for initial development
CREATE POLICY "Allow all access for Authenticated Users" ON public.clients FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all access for Authenticated Users" ON public.models FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all access for Authenticated Users" ON public.plans FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all access for Authenticated Users" ON public.services FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all access for Authenticated Users" ON public.client_subscriptions FOR ALL TO authenticated USING (true);

-- Adding an allow-all for service catalog reading (even unauthenticated if needed, but for now authenticated is safer)
-- If you want public reading, change TO authenticated to TO anon.
