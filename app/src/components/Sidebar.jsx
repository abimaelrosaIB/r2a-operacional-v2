import React from 'react';
import { 
  LayoutDashboard, Briefcase, BrainCircuit, FileText, 
  MessageSquare, LogOut 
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
        
        {userRole === 'admin' && (
          <>
            <SidebarItem 
              icon={Briefcase} 
              label="Administração" 
              active={view === 'admin'} 
              onClick={() => setView('admin')} 
            />
            <SidebarItem 
              icon={BrainCircuit} 
              label="Estratégia IA" 
              active={view === 'planning'} 
              onClick={() => setView('planning')} 
            />
          </>
        )}
        
        <SidebarItem icon={FileText} label="Demandas" />
        <SidebarItem icon={MessageSquare} label="Suporte" />
      </nav>
      
      <div style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
        <SidebarItem 
          icon={LogOut} 
          label="Sair da Conta" 
          onClick={onLogout} 
        />
      </div>
    </aside>
  );
}
