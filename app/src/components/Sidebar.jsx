import React from 'react';
import { 
  LayoutDashboard, Briefcase, BrainCircuit, FileText, 
  MessageSquare, LogOut, Calendar, FolderOpen, 
  Settings, ShoppingBag 
} from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`nav-item ${active ? 'active' : ''}`}
  >
    <Icon size={20} />
    <span>{label}</span>
  </button>
);

export default function Sidebar({ view, setView, onLogout, userRole }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        R2A<span style={{ fontWeight: 300, opacity: 0.5 }}>MKT</span>
      </div>
      
      <nav style={{ flex: 1 }}>
        <SidebarItem 
          icon={LayoutDashboard} 
          label="Dashboard" 
          active={view === 'dashboard'} 
          onClick={() => setView('dashboard')} 
        />
        
        <SidebarItem 
          icon={FileText} 
          label="Demandas" 
          active={view === 'demands'}
          onClick={() => setView('demands')}
        />

        <SidebarItem 
          icon={Calendar} 
          label="Calendário Editorial" 
          active={view === 'calendar'}
          onClick={() => setView('calendar')}
        />

        <SidebarItem 
          icon={FolderOpen} 
          label="Arquivos" 
          active={view === 'files'}
          onClick={() => setView('files')}
        />

        {userRole === 'admin' && (
          <>
            <div style={{ margin: '1.5rem 1rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Gestão</div>
            <SidebarItem 
              icon={Briefcase} 
              label="Administração" 
              active={view === 'admin'} 
              onClick={() => setView('admin')} 
            />
            <SidebarItem 
              icon={ShoppingBag} 
              label="Planos & Serviços" 
              active={view === 'plans'}
              onClick={() => setView('plans')}
            />
            <SidebarItem 
              icon={BrainCircuit} 
              label="Estratégia IA" 
              active={view === 'planning'} 
              onClick={() => setView('planning')} 
            />
          </>
        )}
      </nav>
      
      <div style={{ marginTop: 'auto', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <SidebarItem 
          icon={Settings} 
          label="Configurações" 
          active={view === 'settings'}
          onClick={() => setView('settings')}
        />
        <div style={{ borderTop: '1px solid var(--border)', margin: '0.5rem 0', paddingTop: '0.5rem' }}>
          <SidebarItem 
            icon={LogOut} 
            label="Sair da Conta" 
            onClick={onLogout} 
          />
        </div>
      </div>
    </aside>
  );
}
