import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  ArrowRight, 
  Zap, 
  Target, 
  Globe, 
  Cpu, 
  Smartphone, 
  BarChart3,
  Star,
  Quote
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LandingPageProps {
  onStart: (role: 'Citizen' | 'Admin') => void;
  onExplore: () => void;
}

const TESTIMONIALS = [
  {
    name: "Dr. Ramesh Kumar",
    role: "City Commissioner",
    content: "RoadSense AI has transformed our response time from days to hours. The predictive alerts are a game-changer for municipal maintenance.",
    avatar: "https://i.pravatar.cc/150?u=ramesh"
  },
  {
    name: "Aditi S.",
    role: "Citizen Volunteer",
    content: "Being able to just snap a photo and know it's being tracked on the blockchain gives me real confidence in our local government.",
    avatar: "https://i.pravatar.cc/150?u=aditi"
  },
  {
    name: "Mark Thompson",
    role: "Urban Planner",
    content: "The data density and heatmaps provided by RoadSense allowed us to optimize our budget allocation for the entire quarter.",
    avatar: "https://i.pravatar.cc/150?u=mark"
  }
];


export default function LandingPage({ onStart, onExplore }: LandingPageProps) {
  const [activeTestimonial, setActiveTestimonial] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-vibrant-teal text-white overflow-x-hidden min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        {/* Organic Background Shapes */}
        <div className="absolute inset-0 bg-gradient-to-br from-vibrant-teal via-vibrant-teal/90 to-warm-sunset opacity-90" />
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-electric-yellow/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[700px] h-[700px] bg-bright-coral/20 rounded-full blur-[150px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto text-center pt-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 px-4 py-2 rounded-full mb-8 shadow-2xl"
          >
            <Zap size={16} className="text-electric-yellow" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-electric-yellow">Next-Gen Civic Infrastructure</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-9xl font-display font-bold tracking-tighter leading-[0.8] mb-10"
          >
            Citizen Voice, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-yellow via-bright-coral to-warm-sunset drop-shadow-2xl">
              Digital Action.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-14 leading-relaxed font-medium"
          >
            Empowering citizens to fix their neighborhoods through AI-driven reporting and transparent municipal accountability. 
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <div className="flex flex-col gap-2">
              <button
                onClick={() => onStart('Citizen')}
                className="group relative px-12 py-6 bg-bright-coral rounded-full font-black text-white shadow-lg shadow-bright-coral/30 hover:scale-105 transition-all overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <span className="relative flex items-center gap-3 text-lg">
                  <Smartphone size={24} />
                  Citizen Port
                </span>
              </button>
              <p className="text-[10px] font-black uppercase text-white/40 tracking-widest px-6">Report & Earn Rewards</p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => onStart('Admin')}
                className="px-12 py-6 bg-civic-blue backdrop-blur-md border border-white/20 rounded-full font-black text-white shadow-lg shadow-civic-blue/30 hover:scale-105 transition-all flex items-center gap-3 text-lg"
              >
                <ShieldCheck size={24} />
                Municipal Node
              </button>
              <p className="text-[10px] font-black uppercase text-white/40 tracking-widest px-6">Manage Infra & Data</p>
            </div>
            
            <div className="hidden sm:block h-12 w-px bg-white/10 mx-2" />

            <button
              onClick={onExplore}
              className="px-12 py-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-full font-black text-white hover:bg-white/20 hover:border-white/30 transition-all flex items-center gap-3 text-lg"
            >
              Explore Map
              <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      </section>


      {/* Feature Grid Section */}
      <section className="max-w-7xl mx-auto px-6 py-32">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-12">
            <div>
              <h2 className="text-4xl md:text-5xl font-display font-bold leading-none mb-6">
                Engineered for <br />
                <span className="text-electric-yellow">Accountability.</span>
              </h2>
              <p className="text-white/60 leading-relaxed text-lg font-medium opacity-80">
                We've combined modern cloud-native architecture with decentralized verification to create a system that citizens can actually trust.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-8">
              {[
                { title: 'AI Computer Vision', icon: Cpu, desc: 'Automated defect categorization and severity scoring from simple user photos.' },
                { title: 'Blockchain Logs', icon: Target, desc: 'Every update is cryptographically hashed, creating an unalterable paper trail.' },
                { title: 'Predictive ROI', icon: BarChart3, desc: 'Spend capital efficiently by fixing roads at the optimal point in the decay cycle.' },
                { title: 'Mobile First', icon: Smartphone, desc: 'PWA-ready reporting that works even in low-connectivity zones.' },
              ].map((item, idx) => (
                <div key={idx} className="group p-8 bg-white/5 border border-white/10 rounded-[2.5rem] hover:bg-white/[0.08] transition-all">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6 text-electric-yellow group-hover:scale-110 transition-transform">
                    <item.icon size={24} />
                  </div>
                  <h4 className="text-lg font-bold mb-3">{item.title}</h4>
                  <p className="text-sm text-white/40 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            {/* Visual Component Mockup */}
            <div className="absolute -inset-4 bg-gradient-to-tr from-bright-coral/20 to-electric-yellow/20 blur-3xl rounded-full" />
            <div className="relative glass-card bg-white/5 border border-white/10 rounded-[3rem] p-4 shadow-3xl overflow-hidden aspect-[4/5] md:aspect-[unset] h-[600px]">
               <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60 z-10" />
               <img 
                 src="https://images.unsplash.com/photo-1590480394626-821152a8c03b?q=80&w=2000&auto=format&fit=crop" 
                 className="w-full h-full object-cover rounded-[2.5rem]" 
                 alt="Infrastructure monitoring" 
                 referrerPolicy="no-referrer"
               />
               <div className="absolute top-10 right-10 z-20">
                  <motion.div 
                    initial={{ x: 20, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    className="bg-mint-green text-white px-6 py-3 rounded-2xl font-black text-sm shadow-2xl flex items-center gap-3"
                  >
                    <Star size={18} fill="white" />
                    +50 Coins Earned
                  </motion.div>
               </div>
               <div className="absolute bottom-10 left-10 right-10 z-20">
                  <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-6 rounded-3xl">
                     <p className="text-[10px] font-bold uppercase tracking-widest text-electric-yellow mb-2">Live AI Analysis</p>
                     <h3 className="text-xl font-bold mb-2">Major Structural Pothole</h3>
                     <div className="flex gap-4">
                        <div className="flex-1 bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                           <p className="text-[10px] text-white/40 uppercase mb-1">Severity</p>
                           <p className="font-bold text-bright-coral">High</p>
                        </div>
                        <div className="flex-1 bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                           <p className="text-[10px] text-white/40 uppercase mb-1">Certainty</p>
                           <p className="font-bold text-mint-green">98.2%</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial Carousel */}
      <section className="py-32 relative bg-vibrant-teal/30 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <Quote size={60} className="text-electric-yellow/20 mx-auto mb-10" />
          <div className="relative h-[300px]">
            <AnimatePresence mode="wait">
              {TESTIMONIALS.map((t, idx) => idx === activeTestimonial && (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="absolute inset-0 flex flex-col items-center justify-center"
                >
                  <p className="text-2xl md:text-3xl font-bold text-white mb-10 leading-relaxed italic">
                    "{t.content}"
                  </p>
                  <div className="flex items-center gap-4">
                    <img src={t.avatar} className="w-14 h-14 rounded-full border-2 border-electric-yellow/30" alt={t.name} referrerPolicy="no-referrer" />
                    <div className="text-left">
                      <h4 className="font-bold text-lg">{t.name}</h4>
                      <p className="text-sm text-white/50 font-medium uppercase tracking-widest">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          
          <div className="flex justify-center gap-3 mt-10">
            {TESTIMONIALS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTestimonial(idx)}
                className={cn(
                  "w-12 h-1.5 rounded-full transition-all",
                  idx === activeTestimonial ? "bg-electric-yellow shadow-glow" : "bg-white/10"
                )}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-20 border-t border-white/5 bg-black/20">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="bg-bright-coral p-2 rounded-xl text-white shadow-lg">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2 className="font-black text-2xl tracking-tighter">RoadSense AI</h2>
              <p className="text-[10px] uppercase font-bold text-electric-yellow tracking-widest leading-none">Civic Intelligence</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-md-end gap-10 text-sm font-bold uppercase tracking-widest text-white/40">
            <a href="#" className="hover:text-white transition-colors">Home</a>
            <a href="#" className="hover:text-white transition-colors">About</a>
            <a href="#" className="hover:text-white transition-colors">Services</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-20 text-center">
          <p className="text-xs text-white/20 font-medium">
            © 2026 RoadSense AI • Built for smarter, safer cities • hello@roadsense.ai
          </p>
        </div>
      </footer>
    </div>
  );
}
