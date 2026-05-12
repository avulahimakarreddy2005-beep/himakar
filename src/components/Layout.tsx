import React from 'react';
import { useStore } from '../lib/store';
import { 
  Camera, 
  Map as MapIcon, 
  LayoutDashboard, 
  Trophy, 
  ShoppingBag, 
  Bell, 
  User as UserIcon,
  LogOut,
  Moon,
  Sun,
  ShieldCheck,
  Zap,
  LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Layout({ children, onNavigate, currentView }: { 
  children: React.ReactNode; 
  onNavigate: (view: string) => void;
  currentView: string;
}) {
  const { currentUser, setRole, complaints, alerts, logout, isAuthenticated } = useStore();
  const [isDark, setIsDark] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);

  const notifications = [
    ...alerts.map(a => ({ id: a.id, title: 'AI Prediction', message: a.message, type: 'alert' })),
    ...complaints.slice(0, 3).map(c => ({ id: c.id, title: 'Complaint Update', message: `${c.type} status changed to ${c.status}`, type: 'update' }))
  ];

  const handleLogout = () => {
    logout();
    alert('Logged out successfully!');
  };

  const isCitizen = currentUser?.role === 'Citizen' || !currentUser;

  return (
    <div className={cn(
      "min-h-screen flex flex-col transition-colors relative overflow-hidden",
      isCitizen 
        ? "bg-gradient-to-br from-vibrant-teal via-vibrant-teal/95 to-warm-sunset text-white" 
        : (isDark ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900")
    )}>
      {isCitizen && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-electric-yellow/20 blur-[150px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-bright-coral/20 blur-[150px] rounded-full translate-y-20" />
          <div className="absolute top-[40%] right-[-10%] w-[40%] h-[40%] bg-vibrant-teal blur-[100px] rounded-full opacity-50" />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay" />
        </div>
      )}

      {/* Header */}
      <header className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-xl px-6 py-4 flex items-center justify-between",
        isCitizen
          ? "bg-white/10 border-white/10"
          : (isDark ? "bg-slate-950/80 border-slate-800" : "bg-white/80 border-slate-200")
      )}>
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => onNavigate('home')}>
          <div className={cn(
            "p-3 rounded-2xl text-white shadow-lg group-hover:scale-110 transition-transform",
            isCitizen ? "bg-bright-coral shadow-bright-coral/30" : "bg-civic-blue shadow-glow"
          )}>
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className={cn(
              "font-display font-black text-2xl tracking-tighter leading-none",
              isCitizen ? "text-white" : "text-slate-900 dark:text-white"
            )}>RoadSense</h1>
            <p className={cn(
              "text-[9px] uppercase font-black tracking-[0.3em] leading-none mt-1",
              isCitizen ? "text-electric-yellow" : "text-civic-blue"
            )}>Citizen Intelligence</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated && (
            <div className="hidden lg:flex items-center gap-3">
              <div className="bg-mint-green/20 backdrop-blur-md px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest text-mint-green border border-mint-green/20">
                 Logged in as {currentUser?.name}
              </div>
              <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20 text-emerald-500 text-[8px] font-black uppercase tracking-widest">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                GPS Live
              </div>
            </div>
          )}

          <button 
            onClick={() => setIsDark(!isDark)}
            className={cn(
              "p-2.5 rounded-full transition-all",
              isCitizen ? "hover:bg-white/10 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={cn(
                "p-2.5 rounded-full relative transition-all",
                isCitizen ? "hover:bg-white/10 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800"
              )}
            >
              <Bell size={20} />
              {notifications.length > 0 && (
                <span className={cn(
                  "absolute top-2 right-2 w-2.5 h-2.5 rounded-full border-2",
                  isCitizen ? "bg-electric-yellow border-vibrant-teal" : "bg-red-500 border-white dark:border-slate-950"
                )}></span>
              )}
            </button>
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className={cn(
                    "absolute right-0 mt-4 w-80 rounded-3xl shadow-3xl border p-6 z-50 overflow-hidden",
                    isCitizen ? "bg-vibrant-teal/90 backdrop-blur-2xl border-white/20 text-white" : "bg-white border-slate-200"
                  )}
                >
                  <h3 className="font-bold mb-4 flex items-center gap-2 text-lg">
                    <Zap size={18} className="text-electric-yellow" />
                    Live Pulse
                  </h3>
                  <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                    {notifications.map(n => (
                      <div key={n.id} className={cn(
                        "p-4 rounded-2xl text-sm border",
                        isCitizen ? "bg-white/5 border-white/10" : "bg-slate-50 dark:bg-slate-800/50"
                      )}>
                        <p className={cn("font-black text-[10px] uppercase tracking-widest mb-1", isCitizen ? "text-electric-yellow" : "text-slate-400")}>{n.title}</p>
                        <p className="font-medium opacity-90">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className={cn("h-8 w-px mx-1", isCitizen ? "bg-white/20" : "bg-slate-200 dark:bg-slate-800")} />

          {isAuthenticated ? (
            <div className={cn(
              "flex items-center gap-3 px-4 py-2 rounded-full border transition-all",
              isCitizen ? "bg-white/10 border-white/20" : "bg-slate-100 dark:bg-white/5 border-transparent dark:border-white/5"
            )}>
              <div 
                className="text-right hidden sm:block cursor-pointer hover:opacity-70 transition-opacity"
                onClick={() => onNavigate('profile')}
              >
                <p className="text-xs font-black leading-none">{currentUser?.name}</p>
                <p className={cn("text-[10px] font-bold uppercase mt-1", isCitizen ? "text-white/60" : "text-slate-500")}>{currentUser?.role}</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => currentUser && setRole(currentUser.role === 'Admin' ? 'Citizen' : 'Admin')}
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-black shadow-lg",
                    isCitizen ? "bg-bright-coral" : "bg-civic-blue shadow-glow"
                  )}
                >
                  {currentUser?.name[0]}
                </button>
                <button 
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-red-500/10 text-white/60 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => onNavigate('login')}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-2xl font-black text-sm shadow-xl transition-all hover:scale-105 active:scale-95",
                isCitizen ? "bg-bright-coral text-white shadow-bright-coral/30" : "bg-civic-blue text-white"
              )}
            >
              <LogIn size={18} />
              Portal Access
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden relative z-10">
        {children}
      </main>

      {/* Mobile Navigation */}
      <nav className={cn(
        "fixed bottom-4 left-4 right-4 z-50 border flex items-center justify-around px-4 py-3 backdrop-blur-2xl rounded-3xl shadow-3xl", 
        isCitizen ? "bg-vibrant-teal/60 border-white/20" : (isDark ? "bg-slate-950/90 border-white/5" : "bg-white/90 border-slate-200")
      )}>
        {[
          { id: 'home', icon: LayoutDashboard, label: 'Dash' },
          { id: 'map', icon: MapIcon, label: 'Map' },
          { id: 'report', icon: Camera, label: 'Report', primary: true },
          { id: 'rewards', icon: ShoppingBag, label: 'Rewards' },
          { id: 'leaderboard', icon: Trophy, label: 'Top' },
          { id: 'profile', icon: UserIcon, label: 'Me' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              item.primary 
                ? cn("-mt-10 p-5 rounded-full text-white shadow-xl scale-110 active:scale-95", isCitizen ? "bg-bright-coral shadow-bright-coral/30" : "bg-civic-blue shadow-glow") 
                : cn("p-2 rounded-xl", currentView === item.id 
                    ? (isCitizen ? "text-white bg-white/20" : "text-civic-blue bg-civic-blue/5") 
                    : (isCitizen ? "text-white/40" : "text-slate-400 opacity-60"))
            )}
          >
            <item.icon size={item.primary ? 32 : 24} />
            {!item.primary && <span className="text-[9px] font-black uppercase tracking-tighter">{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Desktop Navigation (Floating Rail) */}
      <nav className={cn(
        "fixed left-6 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col gap-6 p-4 rounded-[2.5rem] border shadow-3xl",
        isCitizen ? "bg-white/10 backdrop-blur-3xl border-white/20" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/5"
      )}>
        {[
          { id: 'home', icon: LayoutDashboard, label: 'Dashboard' },
          { id: 'map', icon: MapIcon, label: 'Live Map' },
          { id: 'report', icon: Camera, label: 'Report Issue' },
          { id: 'rewards', icon: ShoppingBag, label: 'Rewards' },
          { id: 'leaderboard', icon: Trophy, label: 'Leaderboard' },
          { id: 'profile', icon: UserIcon, label: 'My Profile' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            title={item.label}
            className={cn(
              "p-4 rounded-2xl transition-all relative group",
              currentView === item.id 
                ? (isCitizen ? "bg-bright-coral text-white shadow-lg" : "bg-civic-blue text-white shadow-glow") 
                : (isCitizen ? "text-white/40 hover:bg-white/10" : "text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5")
            )}
          >
            <item.icon size={24} />
            <span className={cn(
              "absolute left-full ml-6 px-4 py-2 text-[10px] font-black uppercase rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap shadow-2xl",
              isCitizen ? "bg-white text-vibrant-teal" : "bg-slate-900 text-white"
            )}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <footer className={cn(
        "p-12 hidden md:block text-center border-t relative z-10", 
        isCitizen ? "bg-black/10 border-white/5 text-white/50" : (isDark ? "bg-slate-950 border-slate-800 text-slate-500" : "bg-white border-slate-100 text-slate-400")
      )}>
        <div className="max-w-4xl mx-auto">
          <p className="text-lg font-bold mb-4 tracking-tight">“We don’t just report problems. We close them.”</p>
          <div className="flex items-center justify-center gap-8 text-[10px] uppercase font-black tracking-[0.3em] opacity-60">
             <span>RoadSense AI</span>
             <div className="w-1.5 h-1.5 rounded-full bg-current opacity-20" />
             <span>Built for Smarter Cities</span>
             <div className="w-1.5 h-1.5 rounded-full bg-current opacity-20" />
             <span>2026 Production</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
