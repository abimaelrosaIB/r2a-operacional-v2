import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import StatsCard from '../components/StatsCard';
import { 
  CheckCircle2, Clock, Sparkles, Plus, AlertCircle, 
  ChevronRight, BrainCircuit, Calendar, PieChart, Users 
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
      const { data, error } = await supabase
        .from('service_requests')
        .select(`*, services (name)`)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setRequests(data || []);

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
      <header style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
          Bem-vindo de volta, <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{profile?.full_name || 'Cliente'}</span>.
        </p>
      </header>

      <div className="stats-grid">
        <StatsCard icon={CheckCircle2} label="Concluídos" value={stats.active} trend="+2 este mês" />
        <StatsCard icon={Clock} label="Em Produção" value={stats.active + stats.pending} trend="Fluxo normal" />
        <StatsCard icon={Sparkles} label="Créditos R2A" value={stats.credits} trend="Disponíveis" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2.5rem', alignItems: 'start' }}>
        <div className="card" style={{ minHeight: '400px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Demandas Recentes</h3>
            <button className="btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.8rem' }}>
              <Plus size={18} /> Nova Demanda
            </button>
          </div>
          
          {loading ? (
             <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
               <div className="animate-spin" style={{ width: '24px', height: '24px', border: '3px solid #eee', borderTopColor: '#000', borderRadius: '50%' }}></div>
             </div>
          ) : requests.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {requests.map(req => (
                <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem', background: '#fcfcfc', border: '1px solid var(--border)', borderRadius: '12px' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{req.title}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{req.services?.name || 'Serviço Estratégico'}</p>
                  </div>
                  <span className={`badge badge-${req.status === 'completed' ? 'active' : 'pending'}`}>
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#fafafa', borderRadius: '16px', border: '1px dashed var(--border)' }}>
              <AlertCircle size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
              <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Nenhuma demanda em aberto.</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Inicie um novo projeto clicando no botão acima.</p>
            </div>
          )}
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
           <div className="card" style={{ background: '#000', color: '#fff', padding: '2.5rem', position: 'relative', overflow: 'hidden' }}>
              <Sparkles size={80} style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.1, transform: 'rotate(15deg)' }} />
              <h4 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#fff' }}>Consultoria R2A</h4>
              <p style={{ fontSize: '0.925rem', opacity: 0.7, marginBottom: '2rem', lineHeight: '1.5' }}>
                Precisa de um braço direito na sua estratégia de marketing este mês?
              </p>
              <button style={{ width: '100%', background: '#fff', color: '#000', padding: '1rem', borderRadius: '12px', fontWeight: '700', fontSize: '0.9rem' }}>
                Falar com Especialista
              </button>
           </div>

           <div className="card" style={{ background: '#fff' }}>
              <h4 style={{ fontSize: '1rem', marginBottom: '1.25rem' }}>Próximas Entregas</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--info)' }}></div>
                  <span style={{ fontSize: '0.875rem' }}>Revisão de Copy</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--warning)' }}></div>
                  <span style={{ fontSize: '0.875rem' }}>Análise de Tráfego</span>
                </div>
              </div>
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
        .select(`*, client_subscriptions (plans (name))`)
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
      <header style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Operação R2A</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Gestão estratégica de carteira: <span style={{ fontWeight: 600 }}>{profile?.full_name}</span></p>
      </header>
      
      <div className="stats-grid">
        <StatsCard icon={Users} label="Clientes Ativos" value={clients.length} trend="Total Carteira" />
        <StatsCard icon={PieChart} label="Taxa de Entrega" value="98%" trend="+2% este mês" />
        <StatsCard icon={Sparkles} label="Projetos IA" value="12" trend="Em análise" />
      </div>

      <div className="card">
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Sua Carteira de Clientes</h3>
            <button className="btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.8rem' }}>
              <Plus size={18} /> Novo Cliente
            </button>
         </div>

         {loading ? (
             <div style={{ padding: '3rem', textAlign: 'center' }}>
               <p style={{ color: 'var(--text-muted)' }}>Sincronizando dados...</p>
             </div>
         ) : clients.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 0.75rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left' }}>
                    <th style={{ padding: '0 1rem 1rem 1rem' }}>Cliente</th>
                    <th style={{ padding: '0 1rem 1rem 1rem' }}>Status</th>
                    <th style={{ padding: '0 1rem 1rem 1rem' }}>Plano Contratado</th>
                    <th style={{ padding: '0 1rem 1rem 1rem', textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map(c => (
                    <tr key={c.id} style={{ background: '#fcfcfc', borderRadius: '12px', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
                      <td style={{ padding: '1.25rem 1rem', borderRadius: '12px 0 0 12px' }}>
                        <div style={{ fontWeight: '600', fontSize: '1rem' }}>{c.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{c.email}</div>
                      </td>
                      <td style={{ padding: '1.25rem 1rem' }}>
                        <span className={`badge badge-${c.status === 'active' ? 'active' : 'pending'}`}>{c.status}</span>
                      </td>
                      <td style={{ padding: '1.25rem 1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {c.client_subscriptions?.[0]?.plans?.name || 'Standard Plan'}
                      </td>
                      <td style={{ padding: '1.25rem 1rem', textAlign: 'right', borderRadius: '0 12px 12px 0' }}>
                        <button style={{ color: 'var(--accent)', fontWeight: '700', fontSize: '0.8rem', borderBottom: '2px solid #000' }}>
                          Gerenciar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
         ) : (
            <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
              <Users size={48} style={{ color: 'var(--border)', marginBottom: '1.5rem' }} />
              <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Sua carteira está vazia.</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Cadastre seu primeiro cliente para começar a operar.</p>
            </div>
         )}
      </div>
    </div>
  );
}
