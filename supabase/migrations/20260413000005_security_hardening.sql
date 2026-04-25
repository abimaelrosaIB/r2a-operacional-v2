-- 20260413000005_security_hardening.sql
-- Fixes RLS vulnerabilities identified during audit

-- 1. HARDENING CLIENTS RLS
DROP POLICY IF EXISTS "Admins manage their assigned portfolio" ON public.clients;

-- Admins strictly manage ONLY clients where they are the manager_id
CREATE POLICY "Admins manage their assigned portfolio" ON public.clients
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.role = 'admin'
      AND public.clients.manager_id = profiles.id
    )
  );

-- 2. HARDENING SERVICE REQUESTS RLS
DROP POLICY IF EXISTS "Admins manage requests for their portfolio" ON public.service_requests;

CREATE POLICY "Admins manage requests for their portfolio" ON public.service_requests
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.clients c ON c.id = public.service_requests.client_id
      WHERE p.user_id = auth.uid()
      AND p.role = 'admin'
      AND c.manager_id = p.id
    )
  );

-- 3. HARDENING APPROVALS RLS
DROP POLICY IF EXISTS "Anyone can create approvals" ON public.approvals;
DROP POLICY IF EXISTS "Anyone can view relevant approvals" ON public.approvals;

CREATE POLICY "Admins insert approvals" ON public.approvals
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin'));

CREATE POLICY "Clients insert approvals for their deliverables" ON public.approvals
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.deliverables d
      JOIN public.service_requests sr ON sr.id = d.request_id
      JOIN public.profiles p ON p.client_id = sr.client_id
      WHERE p.user_id = auth.uid() AND d.id = public.approvals.deliverable_id
    )
  );

CREATE POLICY "Users view relevant approvals" ON public.approvals
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.deliverables d
      JOIN public.service_requests sr ON sr.id = d.request_id
      JOIN public.profiles p ON p.user_id = auth.uid()
      WHERE d.id = public.approvals.deliverable_id
      AND (p.role = 'admin' OR p.client_id = sr.client_id)
    )
  );

-- 4. HARDENING DELIVERABLES RLS (Add Admin portfolio check)
DROP POLICY IF EXISTS "Admins manage deliverables" ON public.deliverables;

CREATE POLICY "Admins manage deliverables of their portfolio" ON public.deliverables
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.service_requests sr ON sr.id = public.deliverables.request_id
      JOIN public.clients c ON c.id = sr.client_id
      WHERE p.user_id = auth.uid() AND p.role = 'admin' AND c.manager_id = p.id
    )
  );

-- 5. HARDENING BRIEFINGS RLS (Add Admin portfolio check)
DROP POLICY IF EXISTS "Admins view all briefings in portfolio" ON public.client_briefings;

CREATE POLICY "Admins manage briefings in portfolio" ON public.client_briefings
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.clients c ON c.id = public.client_briefings.client_id
      WHERE p.user_id = auth.uid() AND p.role = 'admin' AND c.manager_id = p.id
    )
  );
