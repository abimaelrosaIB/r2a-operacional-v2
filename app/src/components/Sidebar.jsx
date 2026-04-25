import React from 'react';
import { 
  LayoutDashboard, Briefcase, BrainCircuit, FileText, 
  MessageSquare, LogOut 
} from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-all ${
      active 
        ? 'bg-black text-white' 
        : 'text-gray-500 hover:bg-gray-100 hover:text-black'
    }`}
  >
    <Icon size={20} />
    <span className="text-sm font-medium">{label}</span>
  </button>
);

export default function Sidebar({ view, setView, onLogout, userRole }) {
  return (
    <aside className="sidebar">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold tracking-tighter">
          R2A<span className="font-light text-gray-400">MKT</span>
        </h1>
      </div>
      
      <nav className="flex-1 flex flex-col gap-1">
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
              label="Planejamento IA" 
              active={view === 'planning'} 
              onClick={() => setView('planning')} 
            />
          </>
        )}
        
        <SidebarItem icon={FileText} label="Demandas" />
        <SidebarItem icon={MessageSquare} label="Suporte" />
      </nav>
      
      <div className="pt-4 border-t border-gray-100">
        <SidebarItem 
          icon={LogOut} 
          label="Sair" 
          onClick={onLogout} 
        />
      </div>
    </aside>
  );
}
