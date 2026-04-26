-- 1. Create Services Table
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT DEFAULT 'Serviço',
    base_price DECIMAL(10,2),
    include_in_combo BOOLEAN DEFAULT true,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Create Service Combos Table
CREATE TABLE IF NOT EXISTS public.service_combos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    total_price DECIMAL(10,2),
    scope_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. Create Combo Items (link between combos and services)
CREATE TABLE IF NOT EXISTS public.service_combo_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    combo_id UUID REFERENCES public.service_combos(id) ON DELETE CASCADE,
    service_id UUID REFERENCES public.services(id) ON DELETE CASCADE
);

-- 4. Update Clients table to include Plan details
ALTER TABLE public.clients 
ADD COLUMN IF NOT EXISTS plan_name TEXT,
ADD COLUMN IF NOT EXISTS delivery_limit INTEGER DEFAULT 10,
ADD COLUMN IF NOT EXISTS sla_description TEXT DEFAULT '48h para análise';

-- 5. Update Service Requests (Demands) to include Service ID
ALTER TABLE public.service_requests 
ADD COLUMN IF NOT EXISTS service_id UUID REFERENCES public.services(id);

-- 6. Insert Initial Services
INSERT INTO public.services (name, description, base_price) VALUES
('Social Media', 'Gestão completa de redes sociais', 1500.00),
('Plano Essencial', 'Combo básico de entregas mensais', 2500.00),
('Plano Intermediário', 'Combo equilibrado para empresas em crescimento', 4500.00),
('Plano Avançado', 'Performance máxima e estratégia dedicada', 8000.00),
('Landing Page', 'Criação de página de alta conversão', 1200.00),
('Gravação de Vídeos', 'Captação de conteúdo profissional', 800.00),
('Edição de Vídeos', 'Edição dinâmica para Reels/TikTok', 300.00),
('Visita In Loco', 'Consultoria e captação presencial', 500.00),
('Criação de Artes Individuais', 'Design pontual para posts ou anúncios', 150.00),
('Storemaker', 'Acompanhamento para criação de stories diários', 1200.00),
('Captação de Evento', 'Cobertura completa de eventos corporativos', 2000.00)
ON CONFLICT DO NOTHING;

-- 7. RLS Policies
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_combos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_combo_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Services viewable by all" ON public.services FOR SELECT USING (true);
CREATE POLICY "Combos viewable by all" ON public.service_combos FOR SELECT USING (true);
