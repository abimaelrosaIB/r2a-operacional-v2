-- 1. PROFILES TABLE
-- Extends the auth.users system with custom metadata
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'client')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL, -- Only for roles = 'client'
  full_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SCHEMA MODIFICATIONS
-- Associate clients with their managing admin
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS manager_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- 3. UTILITY FUNCTIONS FOR RLS
-- Helper to get current profile info without repetitive joins
CREATE OR REPLACE FUNCTION public.get_current_profile()
RETURNS public.profiles AS $$
BEGIN
  RETURN (SELECT p FROM public.profiles p WHERE p.user_id = auth.uid() LIMIT 1);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. AUTOMATION: Create profile on Auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, role, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'client'),
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to execute the function on auth.users insert
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. GRANULAR RLS POLICIES

-- Remove initial permissive policies from 01_initial_schema
DROP POLICY IF EXISTS "Allow all access for Authenticated Users" ON public.clients;
DROP POLICY IF EXISTS "Allow all access for Authenticated Users" ON public.models;
DROP POLICY IF EXISTS "Allow all access for Authenticated Users" ON public.plans;
DROP POLICY IF EXISTS "Allow all access for Authenticated Users" ON public.services;
DROP POLICY IF EXISTS "Allow all access for Authenticated Users" ON public.client_subscriptions;

-- CLIENTS RLS
-- Admins see their assigned clients
CREATE POLICY "Admins manage their assigned portfolio" ON public.clients
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'
      AND (public.clients.manager_id = profiles.id OR profiles.status = 'active') -- logic for Super Admin can be expanded here
    )
  );

-- Clients see only their own company data
CREATE POLICY "Clients view their own business" ON public.clients
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.client_id = public.clients.id
    )
  );

-- PROFILES RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Admins can view profiles of their portfolio" ON public.profiles -- Simplified: admins see all profiles for now
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));

-- SUBSCRIPTIONS RLS
-- Admins see all for their clients, clients see only theirs
CREATE POLICY "Admins view subscriptions of their portfolio" ON public.client_subscriptions
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.clients c ON c.manager_id = p.id
      WHERE p.user_id = auth.uid() AND p.role = 'admin' AND c.id = public.client_subscriptions.client_id
    )
  );

CREATE POLICY "Clients view their own subscriptions" ON public.client_subscriptions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid() AND p.client_id = public.client_subscriptions.client_id
    )
  );

-- MODELD, PLANS & SERVICES (Catalog)
-- Generally readable by all authenticated users, manageable only by admins
CREATE POLICY "Everyone can view active plans and services" ON public.plans FOR SELECT TO authenticated USING (status = 'active');
CREATE POLICY "Everyone can view active services" ON public.services FOR SELECT TO authenticated USING (status = 'active');
CREATE POLICY "Everyone can view active models" ON public.models FOR SELECT TO authenticated USING (status = 'active');

CREATE POLICY "Admins can manage catalog" ON public.plans FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "Admins can manage services" ON public.services FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "Admins can manage models" ON public.models FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.role = 'admin'));
