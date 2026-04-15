import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import PublicView from './components/PublicView';
import AdminView from './components/AdminView';
import Auth from './components/Auth';

type View = 'public' | 'admin' | 'auth';

function App() {
  const [view, setView] = useState<View>('public');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      if (session && view === 'auth') {
        setView('admin');
      } else if (!session && view === 'admin') {
        setView('public');
      }
    });

    return () => subscription.unsubscribe();
  }, [view]);

  async function checkAuth() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    } catch (error) {
      console.error('Error checking auth:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setView('public');
  }

  function handleAdminClick() {
    if (isAuthenticated) {
      setView('admin');
    } else {
      setView('auth');
    }
  }

  function handleAuthSuccess() {
    setView('admin');
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <>
      {view === 'public' && <PublicView onAdminClick={handleAdminClick} />}
      {view === 'admin' && isAuthenticated && <AdminView onSignOut={handleSignOut} />}
      {view === 'auth' && <Auth onClose={() => setView('public')} onSuccess={handleAuthSuccess} />}
    </>
  );
}

export default App;
