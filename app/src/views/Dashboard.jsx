import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import StatsCard from '../components/StatsCard';
import { 
  CheckCircle2, Clock, Sparkles, Plus, AlertCircle, 
  Calendar, PieChart, Users, FileText, ArrowRight
} from 'lucide-react';

export default function Dashboard({ user, profile }) {
  const [stats, setStats] = useState({ active: 0, pending: 0, total_month: 0 });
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
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const currentMonth = new Date().getMonth();
      const monthDemands = data?.filter(r => new Date(r.created_at).getMonth() === currentMonth) || [];

      setRequests(data?.slice(0, 5) || []);
      setStats({
        active: data?.filter(r => r.status === 'Produção').length || 0,
        pending: data?.filter(r => r.status === 'Aguardando aprovação').length || 0,
        total_month: monthDemands.length
      });
    } catch (err) {
      console.error('Error fetching dashboard:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (profile?.role === 'admin') {
     return <AdminDashboard profile={profile} stats={stats} />;
  }

  return (
    <div className="main-content">
      <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'end' }}>
        <div>
          <h2 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Olá, {profile?.full_name || 'Cliente'}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Acompanhe o status da sua conta e próximas entregas.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
           <div style={{ padding: '0.5rem 1rem', background: '#fff', border: '1px solid var(--border)', borderRadius: '10px', fontSize: '0.85rem' }}>
              SLA Padrão: <span style={{ fontWeight: 700 }}>{profile?.sla_description || '48h'}</span>
           </div>
        </div>
      </header>

      <div className="stats-grid">
        <StatsCard icon={FileText} label="Demandas no Mês" value={stats.total_month} trend={`${stats.total_month}/${profile?.delivery_limit || 10}`} />
        <StatsCard icon={Clock} label="Em Produção" value={stats.active} trend="Acelerado" />
        <StatsCard icon={CheckCircle2} label="Aguardando Você" value={stats.pending} trend="Urgente" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Resumo do Plano</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 700 }}>{profile?.plan_name || 'Plano Essencial'}</span>
          </div>
          
          <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '16px', marginBottom: '2rem' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Consumo de Demandas</span>
                <span style={{ fontSize: '0.875rem' }}>{Math.round((stats.total_month / (profile?.delivery_limit || 10)) * 100)}%</span>
             </div>
             <div style={{ width: '100%', height: '8px', background: '#e9ecef', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${(stats.total_month / (profile?.delivery_limit || 10)) * 100}%`, height: '100%', background: '#000' }}></div>
             </div>
             {stats.total_month >= (profile?.delivery_limit || 10) * 0.8 && (
               <p style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--error)', fontWeight: 600 }}>
                 ⚠️ Você atingiu 80% do seu limite mensal.
               </p>
             )}
          </div>

          <h4 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Últimas Movimentações</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {requests.map(req => (
              <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', border: '1px solid var(--border)', borderRadius: '12px' }}>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{req.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.services?.name}</div>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>{req.status}</div>
              </div>
            ))}
          </div>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
           <div className="card" style={{ background: '#000', color: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h4 style={{ color: '#fff' }}>Calendário</h4>
                <Calendar size={20} />
              </div>
              <p style={{ fontSize: '0.85rem', opacity: 0.7, marginBottom: '1.5rem' }}>Você tem 3 posts agendados para os próximos 7 dias.</p>
              <button style={{ width: '100%', background: '#fff', color: '#000', padding: '0.75rem', borderRadius: '10px', fontWeight: 700 }}>Ver Calendário Editorial</button>
           </div>

           <div className="card">
              <h4 style={{ marginBottom: '1.5rem' }}>Próximas Entregas</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                 <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', background: '#f8f9fa', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>28</div>
                    <div>
                       <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Revisão de Estratégia</div>
                       <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Entrega de PDF</div>
                    </div>
                 </div>
                 <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', background: '#f8f9fa', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>30</div>
                    <div>
                       <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Pack de Artes Nov/24</div>
                       <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Google Drive</div>
                    </div>
                 </div>
              </div>
           </div>
        </aside>
      </div>
    </div>
  );
}

function AdminDashboard({ profile, stats }) {
  return (
    <div className="main-content">
      <header style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Gestão Operacional</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Visão geral da agência e produtividade.</p>
      </header>

      <div className="stats-grid">
        <StatsCard icon={Users} label="Total de Clientes" value="12" trend="Ativos" />
        <StatsCard icon={PieChart} label="Produtividade" value="84%" trend="+5% vs mês ant." />
        <StatsCard icon={Sparkles} label="Demandas Ativas" value={stats.active} trend="Em produção" />
      </div>

      <div className="card">
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Alertas de Clientes</h3>
         </div>
         <div style={{ display: 'flex', gap: '1rem', padding: '1rem', background: '#fff5f5', borderRadius: '12px', border: '1px solid #ffc9c9' }}>
            <AlertCircle color="#fa5252" />
            <div style={{ fontSize: '0.9rem' }}>
               <span style={{ fontWeight: 700 }}>Cliente Ravi</span> atingiu o limite de demandas do plano Essencial.
            </div>
            <button style={{ marginLeft: 'auto', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'underline' }}>Notificar Upgrade</button>
         </div>
      </div>
    </div>
  );
}
