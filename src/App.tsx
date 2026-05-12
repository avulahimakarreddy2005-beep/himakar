import React from 'react';
import Layout from './components/Layout';
import LandingPage from './components/LandingPage';
import LiveMap from './components/Map';
import ReportForm from './components/ReportForm';
import TrackingView from './components/TrackingView';
import RewardsStore from './components/RewardsStore';
import Leaderboard from './components/Leaderboard';
import AdminDashboard from './components/AdminDashboard';
import RoadBot from './components/RoadBot';
import LoginPage from './components/LoginPage';
import Profile from './components/Profile';
import { useStore } from './lib/store';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { cn } from './lib/utils';
import { useGeolocation } from './hooks/useGeolocation';

export default function App() {
  const [view, setView] = React.useState('landing');
  const { currentUser, setRole, complaints, alerts, syncOfflineQueue, isAuthenticated } = useStore();
  
  // Initialize Live GPS Tracking
  useGeolocation();

  const handleStart = (role: 'Citizen' | 'Admin') => {
    if (isAuthenticated) {
      setRole(role);
      setView(role === 'Admin' ? 'home' : 'report');
    } else {
      setView('login');
    }
  };

  React.useEffect(() => {
    // Check connection and sync
    const handleOnline = () => syncOfflineQueue();
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [syncOfflineQueue]);

  return (
    <Layout currentView={view} onNavigate={setView}>
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <LandingPage 
            onStart={handleStart} 
            onExplore={() => setView('map')} 
          />
        )}

        {view === 'home' && (
          <motion.div key="home" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {!isAuthenticated ? (
              <LandingPage 
                onStart={handleStart} 
                onExplore={() => setView('map')} 
              />
            ) : (
              currentUser?.role === 'Admin' ? <AdminDashboard /> : <TrackingView />
            )}
          </motion.div>
        )}

        {view === 'map' && (
          <motion.div key="map" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="p-4 sm:p-8">
            <h2 className="text-3xl font-black mb-8 px-4">Live Infrastructure Map</h2>
            <LiveMap complaints={complaints} alerts={alerts} />
          </motion.div>
        )}

        {view === 'report' && (
          <motion.div key="report" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="p-4 sm:p-8 pt-20 sm:pt-8 min-h-screen">
            <ReportForm onComplete={() => setView('home')} />
          </motion.div>
        )}

        {view === 'rewards' && (
          <motion.div key="rewards" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <RewardsStore />
          </motion.div>
        )}

        {view === 'leaderboard' && (
          <motion.div key="leaderboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <Leaderboard />
          </motion.div>
        )}
        {view === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <Profile />
          </motion.div>
        )}
        {view === 'login' && (
          <LoginPage 
            onBack={() => setView('landing')}
            onSuccess={() => {
              // The store updates currentUser during login, we just need to route correctly
              const user = useStore.getState().currentUser;
              if (user?.role === 'Admin') {
                setView('home');
              } else {
                setView('report');
              }
            }}
          />
        )}
      </AnimatePresence>

      <RoadBot />

      {/* Admin Demo Switcher Helper (Invisible on small screens except via profile) */}
      {isAuthenticated && (
        <div className="fixed bottom-32 left-8 hidden lg:block">
           <button 
            onClick={() => {
              if (currentUser) {
                setRole(currentUser.role === 'Admin' ? 'Citizen' : 'Admin');
                setView('home');
              }
            }}
            className="bg-white/50 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-3 rounded-2xl shadow-xl text-[10px] font-black uppercase text-slate-500 hover:text-civic-blue transition-colors flex flex-col items-center gap-1"
           >
             <ShieldCheck size={16} />
             Switch to {currentUser?.role === 'Admin' ? 'Citizen' : 'Admin'} View
           </button>
        </div>
      )}
    </Layout>
  );
}
