import React from 'react';
import { motion } from 'motion/react';
import { 
  Award, 
  Coins, 
  ClipboardList, 
  ShieldCheck, 
  Smartphone, 
  MapPin, 
  Clock, 
  ChevronRight,
  TrendingUp,
  Shield,
  Activity
} from 'lucide-react';
import { useStore } from '../lib/store';
import { cn, formatDate } from '../lib/utils';
import { ComplaintStatus } from '../types';

export default function Profile() {
  const { currentUser, complaints } = useStore();
  
  if (!currentUser) return null;

  const isCitizen = currentUser.role === 'Citizen';
  const userComplaints = complaints.filter(c => c.userId === currentUser.id);
  
  const stats = isCitizen ? [
    { 
      label: 'Points Earned', 
      value: currentUser.coins, 
      icon: <Coins className="text-amber-500" size={20} />,
      color: 'bg-amber-500/10'
    },
    { 
      label: 'Active Reports', 
      value: userComplaints.filter(c => c.status !== 'Completed').length, 
      icon: <Activity className="text-blue-500" size={20} />,
      color: 'bg-blue-500/10'
    },
    { 
      label: 'Verified Deeds', 
      value: currentUser.reportedCount, 
      icon: <ShieldCheck className="text-emerald-500" size={20} />,
      color: 'bg-emerald-500/10'
    }
  ] : [
    { 
      label: 'System Uptime', 
      value: '99.98%', 
      icon: <Activity className="text-blue-500" size={20} />,
      color: 'bg-blue-500/10'
    },
    { 
      label: 'AI Confidence', 
      value: '94.2%', 
      icon: <TrendingUp className="text-emerald-500" size={20} />,
      color: 'bg-emerald-500/10'
    },
    { 
      label: 'Active Nodes', 
      value: '1,240', 
      icon: <Shield className="text-civic-blue" size={20} />,
      color: 'bg-civic-blue/10'
    }
  ];

  const adminMetrics = [
    { label: 'System Uptime', value: '99.98%', trend: '+0.02%', icon: <Activity size={18} /> },
    { label: 'AI Confidence', value: '94.2%', trend: '+1.4%', icon: <TrendingUp size={18} /> },
    { label: 'Network Nodes', value: '1,240', trend: 'Active', icon: <Shield size={18} /> }
  ];

  const statusColors: Record<ComplaintStatus, string> = {
    'Pending': 'text-amber-500 bg-amber-500/10',
    'Verified': 'text-blue-500 bg-blue-500/10',
    'Assigned': 'text-purple-500 bg-purple-500/10',
    'In-progress': 'text-indigo-500 bg-indigo-500/10',
    'Completed': 'text-emerald-500 bg-emerald-500/10'
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 pb-32">
      {/* Header Profile Section */}
      <div className="relative mb-12">
        <div className={cn(
          "h-48 w-full rounded-[3rem] overflow-hidden relative shadow-2xl",
          isCitizen ? "bg-vibrant-teal" : "bg-civic-blue"
        )}>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
        
        <div className="absolute -bottom-6 left-12 flex items-end gap-6">
          <div className="relative">
            <div className="w-32 h-32 rounded-[2.5rem] bg-white dark:bg-slate-900 p-2 shadow-2xl">
              <div className={cn(
                "w-full h-full rounded-[2rem] flex items-center justify-center text-white text-4xl font-black",
                isCitizen ? "bg-bright-coral" : "bg-civic-blue"
              )}>
                {currentUser.name.charAt(0)}
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 bg-white dark:bg-slate-900 p-1.5 rounded-2xl shadow-lg border border-slate-100 dark:border-white/10">
              <div className={cn(
                "p-2 rounded-xl text-white",
                isCitizen ? "bg-emerald-500" : "bg-blue-600"
              )}>
                {isCitizen ? <Smartphone size={16} /> : <ShieldCheck size={16} />}
              </div>
            </div>
          </div>
          
          <div className="mb-6 text-white">
            <h1 className="text-3xl font-display font-bold tracking-tight">{currentUser.name}</h1>
            <div className="flex items-center gap-2 text-white/70 text-[10px] font-black uppercase tracking-[0.2em] mt-1">
              <span>{currentUser.role} Protocol</span>
              <div className="w-1 h-1 rounded-full bg-white/40" />
              <span>ID: {currentUser.id}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 mt-16">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            {stats.map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm"
              >
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-4", stat.color)}>
                  {stat.icon}
                </div>
                <div className="text-2xl font-black mb-1">{stat.value}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* User Specific Content */}
          {isCitizen ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-tight">Recent Activity</h2>
                <button className="text-[10px] font-black uppercase tracking-widest text-bright-coral">View All</button>
              </div>
              
              <div className="space-y-3">
                {userComplaints.length > 0 ? userComplaints.map((c, i) => (
                  <motion.div 
                    key={c.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="group bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm flex items-center justify-between hover:border-vibrant-teal/30 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-white/5 overflow-hidden">
                        {c.imageUrl ? (
                          <img src={c.imageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <MapPin size={20} />
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm tracking-tight">{c.type}</h3>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                          <Clock size={12} />
                          {formatDate(c.createdAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                        statusColors[c.status]
                      )}>
                        {c.status}
                      </span>
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-vibrant-teal transition-colors" />
                    </div>
                  </motion.div>
                )) : (
                  <div className="bg-slate-50 dark:bg-white/5 rounded-[2rem] p-12 text-center border border-dashed border-slate-200 dark:border-white/10">
                    <ClipboardList className="mx-auto text-slate-300 mb-4" size={48} />
                    <h3 className="font-bold text-slate-600 dark:text-slate-400">No reports documented yet</h3>
                    <p className="text-sm text-slate-400 mt-1">Your civic contributions will appear here.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold tracking-tight">Network Status</h2>
                <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  Real-time Node Sync
                </span>
              </div>
              
              <div className="bg-slate-50 dark:bg-white/5 rounded-[2rem] p-8 border border-slate-100 dark:border-white/5">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Recent System Logs</h3>
                <div className="space-y-4">
                  {[
                    { type: 'AI_OPTIMIZATION', msg: 'Road surface diagnostic engine updated', time: '2m ago' },
                    { type: 'NODE_SYNC', msg: 'Central District grid recalibrated', time: '14m ago' },
                    { type: 'SECURITY', msg: 'Admin session handshake protocol verified', time: '1h ago' }
                  ].map((log, i) => (
                    <div key={i} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-white-5 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-civic-blue" />
                        <span className="text-[10px] font-bold text-slate-400 w-24 truncate">{log.type}</span>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{log.msg}</span>
                      </div>
                      <span className="text-[10px] font-medium text-slate-400">{log.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-civic-blue/5 border border-civic-blue/10 p-8 rounded-[2.5rem]">
                <div className="flex items-center gap-3 mb-4">
                  <ShieldCheck className="text-civic-blue" />
                  <h3 className="font-bold">Administrative Oversight</h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                  As a Municipal Admin, you have authorized access to the AI-driven infrastructure decision engine. 
                  All actions are logged on the immutable public ledger for transparency.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Column */}
        <div className="space-y-8">
          {/* Badges Section */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <Award className={cn(isCitizen ? "text-bright-coral" : "text-civic-blue")} />
              <h2 className="font-black uppercase tracking-widest text-sm">
                {isCitizen ? "Merit Badges" : "Security clearancE"}
              </h2>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {(isCitizen ? currentUser.badges : ['Root Access', 'System Auditor', 'DevOps']).map((badge, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ scale: 1.05 }}
                  className="flex flex-col items-center text-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/10"
                >
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg mb-3",
                    isCitizen ? "bg-gradient-to-br from-amber-400 to-orange-500" : "bg-gradient-to-br from-slate-600 to-slate-800"
                  )}>
                    {isCitizen ? <Award size={24} /> : <Shield size={24} />}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-tight leading-tight">{badge}</div>
                </motion.div>
              ))}
              {isCitizen && currentUser.badges.length === 0 && (
                <div className="col-span-2 text-center py-4 opacity-40 text-[10px] font-bold uppercase">No badges earned</div>
              )}
            </div>
          </div>

          {/* Account Settings / Info */}
          <div className="bg-slate-50 dark:bg-slate-800/20 p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5">
            <h2 className="font-black uppercase tracking-widest text-[10px] text-slate-400 mb-6 px-1">Session Configuration</h2>
            
            <div className="space-y-4">
              <button className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-bright-coral/30 transition-all text-left">
                <span className="text-xs font-bold">Privacy Settings</span>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
              <button className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-bright-coral/30 transition-all text-left">
                <span className="text-xs font-bold">Data Export (JSON)</span>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
              <button className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-rose-500 transition-all text-left group">
                <span className="text-xs font-bold text-rose-500">Terminate Session</span>
                <ShieldAlert className="text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity" size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShieldAlert(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}
