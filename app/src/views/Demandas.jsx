import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { 
  Plus, Search, Filter, MoreHorizontal, 
  Clock, CheckCircle2, AlertCircle, MessageSquare 
} from 'lucide-react';

export default function Demandas({ profile }) {
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);

  useEffect(() => {
    fetchDemands();
  }, []);

  const fetchDemands = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          services (name),
          clients (name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDemands(data || []);
    } catch (err) {
      console.error('Erro ao buscar demandas:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Concluído': return { bg: '#ebfbee', color: '#087f5b' };
      case 'Produção': return { bg: '#e7f5ff', color: '#1971c2' };
      case 'Aguardando aprovação': return { bg: '#fff4e6', color: '#d9480f' };
      case 'Em análise': return { bg: '#f1f3f5', color: '#495057' };
      default: return { bg: '#f8f9fa', color: '#adb5bd' };
    }
  };

  return (
    <div className="main-content">
      <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Gerenciamento de Demandas</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Controle o fluxo de produção e aprovações da agência.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNewModal(true)}>
          <Plus size={18} /> Abrir Demanda
        </button>
      </header>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Buscar por título, cliente ou serviço..." 
            style={{ width: '100%', padding: '0.8rem 1rem 0.8rem 3rem', borderRadius: '12px', border: '1px solid var(--border)', background: '#fff' }}
          />
        </div>
        <button style={{ padding: '0.8rem 1.5rem', borderRadius: '12px', border: '1px solid var(--border)', background: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
          <Filter size={18} /> Filtros
        </button>
      </div>

      <div className="card" style={{ padding: '0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1.5rem', fontSize: '0.75rem' }}>Demanda</th>
              <th style={{ padding: '1.5rem', fontSize: '0.75rem' }}>Cliente</th>
              <th style={{ padding: '1.5rem', fontSize: '0.75rem' }}>Serviço</th>
              <th style={{ padding: '1.5rem', fontSize: '0.75rem' }}>Status</th>
              <th style={{ padding: '1.5rem', fontSize: '0.75rem' }}>Prazo</th>
              <th style={{ padding: '1.5rem', fontSize: '0.75rem', textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Carregando demandas...</td></tr>
            ) : demands.length > 0 ? (
              demands.map(demand => {
                const style = getStatusStyle(demand.status);
                return (
                  <tr key={demand.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} className="hover:bg-gray-50">
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{demand.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>#{demand.id.slice(0,8)}</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.9rem' }}>
                      {demand.clients?.name || 'Cliente Geral'}
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <span style={{ fontSize: '0.85rem', padding: '0.3rem 0.6rem', background: '#f8f9fa', borderRadius: '6px', border: '1px solid #e9ecef' }}>
                        {demand.services?.name || 'Serviço'}
                      </span>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <span style={{ 
                        fontSize: '0.7rem', 
                        fontWeight: 700, 
                        padding: '0.4rem 0.8rem', 
                        borderRadius: '8px',
                        background: style.bg,
                        color: style.color,
                        textTransform: 'uppercase'
                      }}>
                        {demand.status || 'Recebido'}
                      </span>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Clock size={14} /> 24 Out
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                      <button style={{ color: 'var(--text-muted)' }}><MoreHorizontal size={20} /></button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr><td colSpan="6" style={{ padding: '5rem', textAlign: 'center' }}>
                <AlertCircle size={48} style={{ color: 'var(--border)', marginBottom: '1rem' }} />
                <p style={{ color: 'var(--text-secondary)' }}>Nenhuma demanda encontrada.</p>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
