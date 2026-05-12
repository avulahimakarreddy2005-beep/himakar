import React from 'react';
import { MessageSquare, X, Send, Bot, ShieldCheck, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function RoadBot() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState([
    { role: 'bot', text: 'Namaste! I am RoadBot. How can I help you improve our city today?' }
  ]);
  const [input, setInput] = React.useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { role: 'user', text: input }]);
    setInput('');
    
    // Simulate AI Response
    setTimeout(() => {
      let response = "I'm not sure about that. Try reporting it via the camera button!";
      if (input.toLowerCase().includes('report')) {
        response = "To report a problem, click the massive Camera button in the navigation bar. I'll automatically detect the issue type for you!";
      } else if (input.toLowerCase().includes('coin')) {
        response = "You earn RoadSense Coins for every verified report! 50 coins for verified, up to 200 for emergency hazards.";
      } else if (input.toLowerCase().includes('status')) {
        response = "You can track your complaints in the Tracking tab using your unique Tracking ID.";
      }
      setMessages(prev => [...prev, { role: 'bot', text: response }]);
    }, 1000);
  };

  return (
    <div className="fixed bottom-24 sm:bottom-8 right-8 z-[2000]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden h-[450px]"
          >
            <div className="p-4 bg-civic-blue text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="bg-white/20 p-1.5 rounded-lg">
                  <ShieldCheck size={18} />
                </div>
                <div>
                   <h4 className="font-bold text-sm leading-tight">RoadBot AI</h4>
                   <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Active Assistant</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded-full"><X size={18} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
               {messages.map((m, idx) => (
                 <div key={idx} className={cn(
                   "max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed",
                   m.role === 'user' ? "bg-civic-blue text-white ml-auto rounded-tr-none" : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none"
                 )}>
                   {m.text}
                 </div>
               ))}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
               <input 
                 value={input}
                 onChange={(e) => setInput(e.target.value)}
                 onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                 placeholder="Ask RoadBot..."
                 className="flex-1 bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-civic-blue"
               />
               <button onClick={handleSend} className="bg-civic-blue text-white p-2 rounded-xl"><Send size={18} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all relative border-4 border-white dark:border-slate-800",
          isOpen ? "bg-red-500 rotate-90" : "bg-civic-blue hover:scale-110 active:scale-95"
        )}
      >
        {isOpen ? <X className="text-white" size={28} /> : <MessageSquare className="text-white" size={28} />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-warning-orange rounded-full flex items-center justify-center text-[10px] font-black text-white ring-2 ring-white  dark:ring-slate-800">1</span>
        )}
      </button>
    </div>
  );
}
