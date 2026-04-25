import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import Sidebar from './components/Sidebar';
import Login from './views/Login';
import Dashboard from './views/Dashboard';
import { AIPlanningModal, AIAdminReport } from './views/AIPlanning';

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [showAIModal, setShowAIModal] = useState(false);

  useEffect(() => {
    // Listen for auth changes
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
      
      // Feature: Trigger AI Modal for clients if they haven't done it this month
      if (data.role === 'client') {
         // Logic to check ai_monthly_checkins could be here
         // For now, simple simulation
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
        {view === 'planning' ? (
          <AIAdminReport />
        ) : (
          <Dashboard user={session.user} profile={profile} />
        )}
      </main>
    </div>
  );
}
