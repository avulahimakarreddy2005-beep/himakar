import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Smartphone, 
  ArrowRight, 
  Cpu, 
  MapPin, 
  ShieldAlert,
  Mail,
  Lock,
  Loader2,
  ChevronLeft
} from 'lucide-react';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';

interface LoginPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onBack, onSuccess }) => {
  const [role, setRole] = React.useState<'Citizen' | 'Admin' | null>(null);
  const login = useStore((state) => state.login);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (role === 'Citizen') {
      setEmail('user@example.com');
      setPassword('password123');
    } else if (role === 'Admin') {
      setEmail('admin@city.gov');
      setPassword('admin123');
    }
  }, [role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const success = await login(email, password);
      if (success) {
        onSuccess();
      } else {
        setError('Authorization failed. Invalid credentials.');
      }
    } catch (err) {
      setError('System communication error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-vibrant-teal/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-bright-coral/10 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-4xl grid lg:grid-cols-2 gap-0 bg-white dark:bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl border border-white/10"
      >
        {/* Left Side: Branding / Visuals */}
        <div className={cn(
          "hidden lg:flex flex-col justify-between p-12 relative transition-colors duration-700",
          role === 'Admin' ? "bg-civic-blue" : "bg-vibrant-teal"
        )}>
          <div className="relative z-10">
            <button 
              onClick={onBack}
              className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-xs font-black uppercase tracking-widest mb-12"
            >
              <ChevronLeft size={16} />
              Return Home
            </button>
            <div className="flex items-center gap-3 text-white mb-6">
              <Cpu className="animate-pulse" size={32} />
              <span className="font-display font-black text-2xl tracking-tighter uppercase italic">RoadSense AI</span>
            </div>
            <h1 className="text-5xl font-display font-bold text-white leading-[0.9] tracking-tighter mb-6">
              Municipal<br />Authentication<br />Node
            </h1>
            <p className="text-white/70 max-w-sm font-medium leading-relaxed">
              Secure access to the city's autonomous infrastructure diagnostic network. 
              {role === 'Admin' 
                ? " Command center for municipal data oversight." 
                : " Unified portal for civic engagement and reporting."}
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-6">
            <div className="flex -space-x-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-white/20 bg-white/10 overflow-hidden backdrop-blur-sm" />
              ))}
            </div>
            <p className="text-[10px] font-black uppercase text-white/50 tracking-widest leading-tight">
              Trusted by 12,000+<br />Active Citizens
            </p>
          </div>

          {/* Abstract SVG Decoration */}
          <div className="absolute bottom-[-10%] right-[-10%] opacity-10 rotate-12">
            <MapPin size={400} strokeWidth={1} />
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="p-10 lg:p-16 flex flex-col justify-center bg-white dark:bg-slate-900">
          <div className="mb-10 block lg:hidden">
             <button 
                onClick={onBack}
                className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors text-xs font-black uppercase tracking-widest mb-8"
              >
                <ChevronLeft size={16} />
                Back
              </button>
          </div>

          {!role ? (
            <div className="space-y-8">
              <div className="space-y-2">
                <h2 className="text-3xl font-display font-bold tracking-tight">Select Access Level</h2>
                <p className="text-slate-500 font-medium">Choose your operational interface to begin.</p>
              </div>

              <div className="grid gap-4">
                <button 
                  onClick={() => setRole('Citizen')}
                  className="group flex items-center justify-between p-6 bg-slate-50 dark:bg-white/5 rounded-[2rem] border-2 border-transparent hover:border-vibrant-teal/30 hover:bg-white transition-all text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-bright-coral rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                      <Smartphone size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Citizen Portal</h3>
                      <p className="text-xs text-slate-500 font-medium tracking-tight">Report anomalies & earn rewards</p>
                    </div>
                  </div>
                  <ArrowRight size={20} className="text-slate-300 group-hover:text-vibrant-teal group-hover:translate-x-1 transition-all" />
                </button>

                <button 
                  onClick={() => setRole('Admin')}
                  className="group flex items-center justify-between p-6 bg-slate-50 dark:bg-white/5 rounded-[2rem] border-2 border-transparent hover:border-civic-blue/30 hover:bg-white transition-all text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-civic-blue rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Municipal Node</h3>
                      <p className="text-xs text-slate-500 font-medium tracking-tight">Data analytics & infrastructure oversight</p>
                    </div>
                  </div>
                  <ArrowRight size={20} className="text-slate-300 group-hover:text-civic-blue group-hover:translate-x-1 transition-all" />
                </button>
              </div>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4 mb-2">
                <button 
                  onClick={() => setRole(null)}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                >
                  <ChevronLeft size={20} className="text-slate-400" />
                </button>
                <div>
                   <h2 className="text-2xl font-bold tracking-tight">Login as {role}</h2>
                   <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest">Securing municipal handshake...</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Relay Address (Email)</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-vibrant-teal transition-all"
                        placeholder="agent@city.gov"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Access Protocol (Password)</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-vibrant-teal transition-all"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="bg-rose-500/10 text-rose-500 text-xs font-bold p-4 rounded-xl border border-rose-500/20 text-center flex items-center justify-center gap-2">
                    <ShieldAlert size={14} />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={cn(
                    "w-full py-5 rounded-[1.5rem] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-lg transition-all",
                    role === 'Citizen' 
                      ? "bg-bright-coral text-white shadow-bright-coral/20 hover:scale-[1.02]" 
                      : "bg-civic-blue text-white shadow-civic-blue/20 hover:scale-[1.02]",
                    loading && "opacity-70 scale-95"
                  )}
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                      Initialize Handshake
                      <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </form>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-white/5">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">System Audit Credentials</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter mb-1">Citizen Key</p>
                    <p className="text-[10px] font-mono break-all text-slate-900 dark:text-white">user@example.com / password123</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter mb-1">Admin Key</p>
                    <p className="text-[10px] font-mono break-all text-slate-900 dark:text-white">admin@city.gov / admin123</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
