import React from 'react';
import { motion } from 'motion/react';
import { X, Mail, Lock, ShieldCheck, Smartphone, Loader2, ArrowRight } from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';

interface LoginModalProps {
  role: 'Citizen' | 'Admin';
  onClose: () => void;
  onSuccess: () => void;
}

export default function LoginModal({ role, onClose, onSuccess }: LoginModalProps) {
  const login = useStore((state) => state.login);
  const [email, setEmail] = React.useState(role === 'Admin' ? 'admin@city.gov' : 'user@example.com');
  const [password, setPassword] = React.useState(role === 'Admin' ? 'admin123' : 'password123');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const success = await login(email, password);
      if (success) {
        onSuccess();
        onClose();
      } else {
        setError('Invalid credentials. Check demo notes.');
      }
    } catch (err) {
      setError('An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const isCitizen = role === 'Citizen';

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={cn(
          "relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl border",
          isCitizen ? "border-vibrant-teal/20" : "border-civic-blue/20"
        )}
      >
        <div className={cn(
          "p-8 pt-10 text-center relative",
          isCitizen ? "bg-gradient-to-b from-vibrant-teal/10 to-transparent" : "bg-gradient-to-b from-civic-blue/10 to-transparent"
        )}>
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X size={20} className="text-slate-400" />
          </button>

          <div className={cn(
            "w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl",
            isCitizen ? "bg-bright-coral text-white" : "bg-civic-blue text-white"
          )}>
            {isCitizen ? <Smartphone size={32} /> : <ShieldCheck size={32} />}
          </div>

          <h2 className="text-3xl font-display font-bold tracking-tight mb-2">
            {role} Portal
          </h2>
          <p className="text-slate-500 text-sm font-medium">
            Authentication node for {isCitizen ? 'civic action' : 'municipal oversight'}.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-civic-blue transition-all"
                  placeholder="name@agency.gov"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Security Key</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-civic-blue transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-rose-500/10 text-rose-500 text-xs font-bold p-4 rounded-xl border border-rose-500/20 text-center">
              {error}
            </div>
          )}

          <div className="bg-slate-100 dark:bg-slate-800/50 p-4 rounded-2xl text-[10px] text-slate-500 leading-relaxed font-medium mb-6">
            <p className="uppercase tracking-widest font-black mb-1 text-slate-400">Demo Credentials</p>
            <p>Citizen: user@example.com / password123</p>
            <p>Admin: admin@city.gov / admin123</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={cn(
              "w-full py-5 rounded-[1.5rem] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-lg transition-all",
              isCitizen 
                ? "bg-bright-coral text-white shadow-bright-coral/20 hover:scale-[1.02]" 
                : "bg-civic-blue text-white shadow-civic-blue/20 hover:scale-[1.02]",
              loading && "opacity-70 scale-95"
            )}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                Initialize Session
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
