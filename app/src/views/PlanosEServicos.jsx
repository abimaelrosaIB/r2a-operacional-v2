import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Plus, ShoppingBag, Layers, Info, Check } from 'lucide-react';

export default function PlanosEServicos() {
  const [services, setServices] = useState([]);
  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('servicos');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: svcs } = await supabase.from('services').select('*').order('name');
      const { data: cmbs } = await supabase.from('service_combos').select('*').order('name');
      setServices(svcs || []);
      setCombos(cmbs || []);
    } catch (err) {
      console.error('Erro ao buscar planos:', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <header style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Planos & Serviços</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Gerencie seu catálogo de serviços e combos estratégicos.</p>
      </header>

      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
        <button 
          onClick={() => setActiveTab('servicos')}
          style={{ 
            padding: '1rem 0.5rem', 
            fontWeight: 600, 
            color: activeTab === 'servicos' ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom: activeTab === 'servicos' ? '2px solid #000' : 'none'
          }}
        >
          Serviços Individuais
        </button>
        <button 
          onClick={() => setActiveTab('combos')}
          style={{ 
            padding: '1rem 0.5rem', 
            fontWeight: 600, 
            color: activeTab === 'combos' ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom: activeTab === 'combos' ? '2px solid #000' : 'none'
          }}
        >
          Combos de Orçamento
        </button>
      </div>

      {activeTab === 'servicos' ? (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Catálogo de Serviços</h3>
            <button className="btn-primary">
              <Plus size={18} /> Novo Serviço
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {services.map(svc => (
              <div key={svc.id} style={{ padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '16px', background: '#fcfcfc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                   <div style={{ padding: '0.5rem', background: '#fff', borderRadius: '10px', boxShadow: 'var(--shadow-sm)' }}>
                      <ShoppingBag size={20} />
                   </div>
                   <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)' }}>ATIVO</span>
                </div>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{svc.name}</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', minHeight: '3rem' }}>
                  {svc.description || 'Sem descrição cadastrada.'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                   <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                      R$ {svc.base_price?.toLocaleString('pt-BR')}
                   </span>
                   <button style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Editar</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Meus Combos</h3>
            <button className="btn-primary">
              <Layers size={18} /> Criar Novo Combo
            </button>
          </div>

          {combos.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
              {combos.map(combo => (
                <div key={combo.id} style={{ background: '#000', color: '#fff', padding: '2rem', borderRadius: '20px' }}>
                   <h4 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '0.5rem' }}>{combo.name}</h4>
                   <p style={{ opacity: 0.7, fontSize: '0.875rem', marginBottom: '1.5rem' }}>{combo.description}</p>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.8rem' }}>
                        <Check size={14} color="var(--success)" /> <span>Serviços inclusos</span>
                      </div>
                   </div>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>R$ {combo.total_price}</span>
                      <button style={{ color: '#fff', fontSize: '0.875rem', borderBottom: '1px solid #fff' }}>Detalhes</button>
                   </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '4rem' }}>
               <Layers size={48} style={{ color: 'var(--border)', marginBottom: '1.5rem' }} />
               <p style={{ color: 'var(--text-secondary)' }}>Nenhum combo estratégico criado ainda.</p>
               <button className="btn-primary" style={{ marginTop: '1.5rem' }}>Começar Primeiro Combo</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
