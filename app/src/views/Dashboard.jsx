import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import StatsCard from '../components/StatsCard';
import { 
  CheckCircle2, Clock, Sparkles, Plus, AlertCircle, 
  ChevronRight, BrainCircuit, Calendar, PieChart 
} from 'lucide-react';

export default function Dashboard({ user, profile }) {
  const [stats, setStats] = useState({ active: 0, pending: 0, credits: 0 });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [profile]);

  const fetchDashboardData = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      // Fetch requests
      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          services (name)
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setRequests(data || []);

      // Simulating stats logic for MVP
      setStats({
        active: data?.filter(r => r.status === 'in_progress').length || 0,
        pending: data?.filter(r => r.status === 'pending').length || 0,
        credits: 2
      });
    } catch (err) {
      console.error('Error fetching dashboard:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (profile?.role === 'admin') {
     return <AdminDashboard profile={profile} />;
  }

  return (
    <div className="main-content">
      <header style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.875rem' }}>Área do Cliente</h2>
        <p style={{ color: '#6b7280' }}>Boas-vindas, {profile?.full_name || 'Cliente'}.</p>
      </header>

      <div className="stats-grid">
        <StatsCard icon={CheckCircle2} label="Concluídos" value={stats.active} trend="+2" />
        <StatsCard icon={Clock} label="Em Produção" value={stats.active + stats.pending} trend="OK" />
        <StatsCard icon={Sparkles} label="Créditos Extras" value={stats.credits} trend="Uso" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem' }}>Demandas Recentes</h3>
            <button className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>
              <Plus size={16} /> Nova Demanda
            </button>
          </div>
          
          {loading ? (
             <p style={{ color: '#9ca3af' }}>Carregando...</p>
          ) : requests.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {requests.map(req => (
                <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #f3f4f6', borderRadius: '8px' }}>
                  <div>
                    <h4 style={{ fontSize: '0.925rem' }}>{req.title}</h4>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{req.services?.name || 'Serviço'}</p>
                  </div>
                  <span className={`badge badge-${req.status === 'completed' ? 'active' : 'pending'}`}>
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', background: '#f9fafb', borderRadius: '12px' }}>
              <AlertCircle size={32} style={{ color: '#d1d5db', marginBottom: '1rem' }} />
              <p style={{ color: '#6b7280' }}>Nenhuma demanda encontrada.</p>
            </div>
          )}
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
           <div className="card" style={{ background: 'black', color: 'white' }}>
              <h4 style={{ marginBottom: '1rem' }}>Suporte R2A</h4>
              <p style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '1.5rem' }}>Precisa de ajuda com sua estratégia ou deseja um adicional?</p>
              <button style={{ width: '100%', background: 'white', color: 'black', padding: '0.75rem', borderRadius: '8px', fontWeight: '600' }}>Falar com Consultor</button>
           </div>
        </aside>
      </div>
    </div>
  );
}

function AdminDashboard({ profile }) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
  }, [profile]);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select(`
          *,
          client_subscriptions (
            plans (name)
          )
        `)
        .eq('manager_id', profile.id);

      if (error) throw error;
      setClients(data || []);
    } catch (err) {
      console.error('Error fetching clients:', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <header style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.875rem' }}>Operação R2A</h2>
        <p style={{ color: '#6b7280' }}>Gestão estratégica de carteira: {profile?.full_name}.</p>
      </header>
      
      <div className="card">
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem' }}>Sua Carteira</h3>
            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{clients.length} clientes ativos</span>
         </div>

         {loading ? (
             <p style={{ color: '#9ca3af' }}>Carregando clientes...</p>
         ) : clients.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #f3f4f6' }}>
                    <th style={{ padding: '0.75rem 0', fontSize: '0.875rem' }}>Cliente</th>
                    <th style={{ padding: '0.75rem 0', fontSize: '0.875rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 0', fontSize: '0.875rem' }}>Plano Ativo</th>
                    <th style={{ padding: '0.75rem 0', fontSize: '0.875rem', textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '1rem 0' }}>
                        <div style={{ fontWeight: '600' }}>{c.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{c.email}</div>
                      </td>
                      <td style={{ padding: '1rem 0' }}>
                        <span className={`badge badge-${c.status === 'active' ? 'active' : 'pending'}`}>{c.status}</span>
                      </td>
                      <td style={{ padding: '1rem 0', fontSize: '0.875rem' }}>
                        {c.client_subscriptions?.[0]?.plans?.name || 'Nenhum'}
                      </td>
                      <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                        <button style={{ fontSize: '0.75rem', color: '#3b82f6', fontWeight: '600' }}>Ver Demandas</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
         ) : (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ color: '#6b7280' }}>Você ainda não possui clientes vinculados à sua carteira.</p>
            </div>
         )}
      </div>
    </div>
  );
}
