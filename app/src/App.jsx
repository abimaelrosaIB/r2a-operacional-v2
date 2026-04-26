import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import Sidebar from './components/Sidebar';
import Login from './views/Login';
import Dashboard from './views/Dashboard';
import { AIPlanningModal, AIAdminReport } from './views/AIPlanning';
import PlanosEServicos from './views/PlanosEServicos';
import CalendarioEditorial from './views/CalendarioEditorial';
import Demandas from './views/Demandas';
import Arquivos from './views/Arquivos';

// Placeholders for remaining views
const PlaceholderView = ({ name }) => (
  <div className="main-content">
    <header style={{ marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '2rem' }}>{name}</h2>
      <p style={{ color: 'var(--text-secondary)' }}>Esta funcionalidade está sendo implementada para a V1.</p>
    </header>
    <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
      <div className="animate-pulse" style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>Construindo interface...</div>
    </div>
  </div>
);

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [showAIModal, setShowAIModal] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
      
      if (data.role === 'client') {
         setTimeout(() => setShowAIModal(true), 2000);
      }
    } catch (err) {
      console.error('Error fetching profile:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard user={session.user} profile={profile} />;
      case 'planning':
        return <AIAdminReport />;
      case 'demands':
        return <Demandas profile={profile} />;
      case 'calendar':
        return <CalendarioEditorial profile={profile} />;
      case 'files':
        return <Arquivos profile={profile} />;
      case 'plans':
        return <PlanosEServicos profile={profile} />;
      case 'settings':
        return <PlaceholderView name="Configurações" />;
      case 'admin':
        return <Dashboard user={session.user} profile={profile} />; // Admin also uses dashboard but with admin view
      default:
        return <Dashboard user={session.user} profile={profile} />;
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="animate-pulse text-gray-400 font-medium">Carregando R2A...</div>
      </div>
    );
  }

  if (!session) {
    return <Login onLogin={(user) => fetchProfile(user.id)} />;
  }

  return (
    <div className="dashboard-container">
      {showAIModal && <AIPlanningModal onComplete={() => setShowAIModal(false)} profile={profile} />}
      
      <Sidebar 
        view={view} 
        setView={setView} 
        onLogout={handleLogout} 
        userRole={profile?.role} 
      />

      <main style={{ flex: 1, overflowY: 'auto' }}>
        {renderView()}
      </main>
    </div>
  );
}
