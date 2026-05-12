import React from 'react';
import { useStore } from '../lib/store';
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Search, 
  ChevronRight, 
  ShieldCheck, 
  Hexagon, 
  Link as LinkIcon,
  Copy,
  Check
} from 'lucide-react';
import { cn, formatDate } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function TrackingView() {
  const { complaints, currentUser, isAuthenticated } = useStore();
  const [search, setSearch] = React.useState('');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [showWelcome, setShowWelcome] = React.useState(isAuthenticated);

  React.useEffect(() => {
    if (isAuthenticated) {
      const timer = setTimeout(() => setShowWelcome(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated]);

  if (!currentUser) return null;

  const filtered = complaints.filter(c => c.id.includes(search.toUpperCase()));
  const selected = complaints.find(c => c.id === selectedId) || (filtered.length > 0 ? filtered[0] : null);

  const steps = [
    { status: 'Pending', label: 'Submitted', color: 'orange' },
    { status: 'Verified', label: 'Verified', color: 'blue' },
    { status: 'Assigned', label: 'Assigned', color: 'indigo' },
    { status: 'In-progress', label: 'In Progress', color: 'purple' },
    { status: 'Completed', label: 'Completed', color: 'green' },
  ];

  const currentStepIndex = steps.findIndex(s => s.status === selected?.status);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8 pb-32 sm:pb-8 relative">
      <AnimatePresence>
        {showWelcome && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="lg:col-span-3 bg-mint-green text-white p-4 rounded-2xl shadow-xl flex items-center justify-between gap-4 border border-white/20 mb-4"
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-xl">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="font-black text-sm uppercase tracking-widest">Authentication Success</p>
                <p className="text-xs opacity-90">You can now submit complaints as <span className="font-bold">{currentUser.name}</span></p>
              </div>
            </div>
            <button onClick={() => setShowWelcome(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Check size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar: List */}
      <div className="lg:col-span-1 space-y-4">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-vibrant-teal/40 group-focus-within:text-vibrant-teal transition-colors" size={18} />
          <input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Tracking ID..."
            className="w-full bg-soft-white border-mint-green text-vibrant-teal placeholder:text-vibrant-teal/40 rounded-2xl pl-12 pr-4 py-3 border focus:ring-2 focus:ring-mint-green transition-all"
          />
        </div>

        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {filtered.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={cn(
                "w-full text-left p-4 rounded-2xl transition-all border group",
                selectedId === c.id 
                  ? "bg-bright-coral text-white border-bright-coral shadow-lg" 
                  : "bg-white/10 backdrop-blur-md border-white/20 text-white hover:border-white/40"
              )}
            >
              <div className="flex justify-between items-start mb-2 text-white">
                <span className="text-[10px] uppercase font-bold opacity-60">ID: {c.id}</span>
                <span className={cn(
                  "text-[9px] px-2 py-0.5 rounded-full font-bold uppercase",
                  selectedId === c.id ? "bg-white/20" : "bg-white/10"
                )}>{c.status}</span>
              </div>
              <p className="font-bold text-sm mb-1">{c.type}</p>
              <div className="flex items-center gap-1 text-[10px] opacity-60">
                <MapPin size={10} />
                <span className="truncate">{c.location.address}</span>
              </div>
            </button>
          ))}
          {complaints.length === 0 && (
            <div className="p-8 text-center bg-white/5 border border-white/10 rounded-3xl opacity-50">
              <Clock size={40} className="mx-auto mb-4" />
              <p className="font-bold text-sm">No complaints found</p>
            </div>
          )}
        </div>
      </div>

      {/* Main: Details */}
      <div className="lg:col-span-2">
        {selected ? (
          <div className="space-y-6">
            {/* Status Timeline */}
            <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-6 shadow-xl border border-white/20 text-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-6 border-b border-white/10 gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Live Tracking</h2>
                  <p className="text-white/60 text-sm">Ref ID: {selected.id}</p>
                </div>
                <div className="flex items-center gap-2 bg-electric-yellow/10 px-4 py-2 rounded-xl text-electric-yellow font-bold border border-electric-yellow/20">
                  <ShieldCheck size={20} />
                  <span className="text-sm">Verified on Blockchain</span>
                </div>
              </div>

              <div className="relative flex flex-col sm:flex-row justify-between gap-6 overflow-x-auto pb-4 custom-scrollbar">
                {/* Connector Line */}
                <div className="absolute top-5 left-8 right-8 h-0.5 bg-white/10 hidden sm:block" />
                <div 
                   className="absolute top-5 left-8 h-0.5 bg-electric-yellow transition-all hidden sm:block shadow-[0_0_15px_rgba(255,209,102,0.5)]" 
                   style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                />

                {steps.map((step, idx) => {
                  const isActive = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;
                  return (
                    <div key={step.status} className="flex sm:flex-col items-center gap-4 sm:gap-2 relative z-10 min-w-fit">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                        isCurrent 
                          ? "bg-bright-coral text-white ring-4 ring-bright-coral/20 scale-110" 
                          : isActive ? "bg-electric-yellow text-vibrant-teal" : "bg-white/10 text-white/40 border border-white/10"
                      )}>
                        {isActive ? <CheckCircle2 size={24} /> : <div className="w-2.5 h-2.5 rounded-full bg-white/20" />}
                      </div>
                      <div className="text-left sm:text-center">
                        <p className={cn("text-xs font-bold uppercase tracking-wider", isActive ? "text-white" : "text-white/40")}>{step.label}</p>
                        {isActive && <p className="text-[10px] text-white/40 font-medium">Completed</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Evidence & Details */}
            <div className="grid sm:grid-cols-2 gap-6 text-white text-left">
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/20">
                <h3 className="font-bold mb-4 uppercase text-[10px] tracking-widest text-white/60">Visual Evidence</h3>
                
                <div className="grid gap-3">
                  <div className="relative rounded-2xl overflow-hidden aspect-video bg-black/20 group">
                    <img src={selected.imageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white/70">Before</div>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <span className="text-white font-bold text-xs">View Reported Photo</span>
                    </div>
                  </div>

                  {selected.resolvedImageUrl && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="relative rounded-2xl overflow-hidden aspect-video bg-black/20 group animate-glow-slow"
                    >
                      <img src={selected.resolvedImageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute top-3 left-3 bg-mint-green/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white">After (Resolved)</div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <span className="text-white font-bold text-xs">View Resolution Photo</span>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
                   <div className="flex justify-between text-sm">
                     <span className="text-white/60">Category</span>
                     <span className="font-bold">{selected.type}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                     <span className="text-white/60">Submitted</span>
                     <span className="font-bold">{formatDate(selected.createdAt)}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                     <span className="text-white/60">Severity</span>
                     <span className={cn("font-bold px-2 py-0.5 rounded-lg", selected.severity === 'High' ? 'bg-rose-500/20 text-rose-400' : 'bg-orange-500/20 text-orange-400')}>
                        {selected.severity}
                     </span>
                   </div>
                </div>
              </div>

              {/* Immutable Blockchain Log */}
              <div className="bg-black/40 backdrop-blur-xl text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden border border-white/5">
                <Hexagon className="absolute -top-10 -right-10 text-white/5 w-40 h-40" />
                <h3 className="font-bold mb-4 uppercase text-[10px] tracking-widest text-white/50 flex items-center gap-2">
                   <ShieldCheck size={14} className="text-electric-yellow" />
                   Blockchain Proof Audit
                </h3>
                
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                   {selected.blockchainLogs.map((log, idx) => (
                     <div key={idx} className="relative pl-6 border-l border-white/20 pb-4 last:pb-0">
                        <div className={cn(
                          "absolute -left-1.5 top-0 w-3 h-3 rounded-full border-2 border-black/40",
                          idx === 0 ? "bg-electric-yellow" : "bg-white/20"
                        )} />
                        <p className="text-[11px] font-bold text-white/70 uppercase mb-1">{log.action}</p>
                        <div className="flex items-center gap-2 mb-1 group">
                           <p className="text-[9px] font-mono text-white/40 truncate flex-1">{log.hash}</p>
                           <button onClick={() => handleCopy(log.hash)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                              {copied ? <Check size={12} className="text-mint-green" /> : <Copy size={12} className="text-white/40" />}
                           </button>
                        </div>
                        <p className="text-[9px] text-white/30">{formatDate(log.timestamp)}</p>
                     </div>
                   ))}
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex flex-col gap-2">
                   <div className="flex justify-between text-[10px] text-white/40">
                      <span>Network Status</span>
                      <span className="text-mint-green">Mainnet Live</span>
                   </div>
                   <div className="flex justify-between text-[10px] text-white/40">
                      <span>Hash Algorithm</span>
                      <span>SHA-256 (Layer-2 Sync)</span>
                   </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[600px] bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl flex flex-col items-center justify-center text-center p-12 opacity-50 text-white">
            <Search size={64} className="mb-4 text-white/20" />
            <h2 className="text-2xl font-bold">Select a complaint to track</h2>
            <p className="max-w-xs mx-auto mt-2">Enter your Tracking ID or select from the list to see real-time updates and blockchain verification.</p>
          </div>
        )}
      </div>
    </div>
  );
}
