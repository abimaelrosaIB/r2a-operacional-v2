import React, { useState } from 'react';
import { BrainCircuit, Zap, Calendar, PieChart, Handshake } from 'lucide-react';

export const AIPlanningModal = ({ onComplete, profile }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [specialEvents, setSpecialEvents] = useState('');

  const saveCheckin = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('ai_monthly_checkins')
        .insert({
          client_id: profile.client_id,
          month_year: new Date().toISOString().slice(0, 7) + '-01',
          feedback_last_month: feedback,
          special_events: specialEvents,
          status: 'pending'
        });

      if (error) throw error;
      onComplete();
    } catch (err) {
      console.error('Error saving checkin:', err.message);
      onComplete(); // Proceed anyway to not block user
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
      <div className="card" style={{ maxWidth: '500px', width: '100%', background: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ padding: '0.5rem', background: '#f3f4f6', borderRadius: '50%' }}>
            <BrainCircuit size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem' }}>Planejamento do Mês</h3>
            <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>IA Co-piloto R2A</p>
          </div>
        </div>

        {step === 1 && (
          <div className="fade-in">
            <p style={{ marginBottom: '1rem', fontWeight: '500' }}>Olá! O ciclo do seu plano renovou hoje. Como foi o desempenho do conteúdo no mês passado para você?</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button onClick={() => { setFeedback('excellent'); setStep(2); }} className="card" style={{ padding: '0.75rem', textAlign: 'left', cursor: 'pointer', border: '1px solid #e5e7eb' }}>🚀 Resultados excelentes!</button>
              <button onClick={() => { setFeedback('good'); setStep(2); }} className="card" style={{ padding: '0.75rem', textAlign: 'left', cursor: 'pointer', border: '1px solid #e5e7eb' }}>📈 Bom, mas podemos ajustar algo.</button>
              <button onClick={() => { setFeedback('bad'); setStep(2); }} className="card" style={{ padding: '0.75rem', textAlign: 'left', cursor: 'pointer', border: '1px solid #e5e7eb' }}>🤔 Não atingimos o que eu esperava.</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="fade-in">
            <p style={{ marginBottom: '1rem', fontWeight: '500' }}>Entendido. E para este novo mês, temos algum evento, lançamento ou data especial na sua empresa?</p>
            <textarea 
              placeholder="Ex: Aniversário da loja dia 15, ou queima de estoque..." 
              value={specialEvents}
              onChange={(e) => setSpecialEvents(e.target.value)}
              style={{ width: '100%', height: '100px', padding: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '8px', marginBottom: '1.5rem' }} 
            />
            <button className="btn-primary" style={{ width: '100%' }} onClick={() => setStep(3)}>Próximo</button>
          </div>
        )}

        {step === 3 && (
          <div className="fade-in" style={{ textAlign: 'center' }}>
            <div style={{ padding: '1.5rem', background: '#f9fafb', borderRadius: '12px', marginBottom: '1.5rem' }}>
              <Zap style={{ marginBottom: '0.5rem', color: '#f59e0b' }} />
              <p style={{ fontSize: '0.875rem', color: '#4b5563' }}>Obrigado! Vou analisar seu histórico e o plano contratado para sugerir o melhor calendário editorial para sua equipe.</p>
            </div>
            <button className="btn-primary" style={{ width: '100%' }} disabled={loading} onClick={saveCheckin}>
              {loading ? 'Processando...' : 'Finalizar e Entrar no Dashboard'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const AIAdminReport = () => (
  <div className="main-content">
    <header style={{ marginBottom: '2.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <BrainCircuit size={28} />
        <h2 style={{ fontSize: '1.875rem' }}>Sugestões de IA</h2>
      </div>
      <p style={{ color: '#6b7280' }}>Baseado no check-in mensal e histórico do cliente.</p>
    </header>

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <section className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={20} /> Calendário Sugerido (MVP)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { type: 'Reels', title: 'Bastidores: Preparação para Aniversário', date: 'Semana 1', rationale: 'Cliente mencionou evento dia 15.' },
              { type: 'Carrossel', title: '5 Dicas de Uso: Produto X', date: 'Semana 2', rationale: 'Histórico mostra alto engajamento em posts educativos.' },
              { type: 'Estático', title: 'Mensagem Especial de Aniversário', date: 'Dia 15', rationale: 'Data chave do negócio.' },
            ].map((sug, i) => (
              <div key={i} style={{ padding: '1.25rem', border: '1px solid #f3f4f6', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="badge badge-active">{sug.type}</span>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>{sug.date}</span>
                </div>
                <h4 style={{ marginBottom: '0.25rem' }}>{sug.title}</h4>
                <p style={{ fontSize: '0.8125rem', color: '#9ca3af', fontStyle: 'italic' }}>Por que: {sug.rationale}</p>
                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>Criar Demanda</button>
                  <button style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}>Editar</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <section className="card" style={{ background: '#fafafa' }}>
           <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PieChart size={18} /> Resumo Estratégico
          </h4>
          <p style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: '1.6' }}>
            O cliente está focado no aniversário da loja. No mês passado, vídeos de bastidores tiveram 40% mais retenção que artes de produto. Sugerimos priorizar Reels esta semana.
          </p>
        </section>

        <section className="card" style={{ borderColor: '#f59e0b' }}>
          <h4 style={{ marginBottom: '1rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Handshake size={18} /> Oportunidade Mensal
          </h4>
          <p style={{ fontSize: '0.875rem', color: '#4b5563', marginBottom: '1rem' }}>
            O plano atual não cobre cobertura de evento. Sugerir <strong>Adicional de Filmagem</strong> para o dia 15.
          </p>
          <button className="btn-primary" style={{ width: '100%', background: '#b45309' }}>Enviar Oferta</button>
        </section>
      </aside>
    </div>
  </div>
);
