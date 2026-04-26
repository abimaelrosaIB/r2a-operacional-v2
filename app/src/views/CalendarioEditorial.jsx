import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, Calendar as CalendarIcon, Plus } from 'lucide-react';

export default function CalendarioEditorial({ profile }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Simulating editorial data for V1 demonstration
  const posts = [
    { id: 1, title: 'Post: Lançamento Produto X', date: 12, status: 'approved', type: 'Feed' },
    { id: 2, title: 'Stories: Bastidores Agência', date: 15, status: 'pending', type: 'Stories' },
    { id: 3, title: 'Reels: Tutorial de Uso', date: 18, status: 'delivered', type: 'Reels' },
  ];

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const renderDays = () => {
    const days = [];
    // Padding for first day
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} style={{ height: '120px', background: '#f9fafb', border: '1px solid #f1f3f5' }}></div>);
    }
    
    // Actual days
    for (let d = 1; d <= daysInMonth; d++) {
      const dayPosts = posts.filter(p => p.date === d);
      days.push(
        <div key={d} style={{ height: '120px', border: '1px solid #f1f3f5', padding: '0.75rem', position: 'relative', background: '#fff' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#adb5bd' }}>{d}</span>
          <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {dayPosts.map(post => (
              <div 
                key={post.id} 
                style={{ 
                  fontSize: '0.7rem', 
                  padding: '0.3rem 0.5rem', 
                  borderRadius: '6px',
                  background: post.status === 'approved' ? '#ebfbee' : post.status === 'pending' ? '#fff4e6' : '#e7f5ff',
                  color: post.status === 'approved' ? '#087f5b' : post.status === 'pending' ? '#d9480f' : '#1971c2',
                  border: '1px solid currentColor',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {post.title}
              </div>
            ))}
          </div>
        </div>
      );
    }
    return days;
  };

  return (
    <div className="main-content">
      <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'end' }}>
        <div>
          <h2 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Calendário Editorial</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Visualize e organize a régua de conteúdo do mês.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
           <button className="btn-primary" style={{ background: '#f1f3f5', color: '#000' }}>
              <Filter size={18} /> Filtrar
           </button>
           <button className="btn-primary">
              <Plus size={18} /> Novo Post
           </button>
        </div>
      </header>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <CalendarIcon size={24} />
             <h3 style={{ fontSize: '1.25rem' }}>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
             <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
               <ChevronLeft size={20} />
             </button>
             <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
               <ChevronRight size={20} />
             </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', background: '#f8f9fa', borderBottom: '1px solid var(--border)' }}>
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
            <div key={day} style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              {day}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {renderDays()}
        </div>
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1.5rem' }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#fff4e6', border: '1px solid #d9480f' }}></div>
            <span>Pendente</span>
         </div>
         <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#ebfbee', border: '1px solid #087f5b' }}></div>
            <span>Aprovado</span>
         </div>
         <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#e7f5ff', border: '1px solid #1971c2' }}></div>
            <span>Entregue</span>
         </div>
      </div>
    </div>
  );
}
