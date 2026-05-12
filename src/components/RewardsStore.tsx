import React from 'react';
import { useStore } from '../lib/store';
import { ShoppingBag, Star, Ticket, Bus, FileText, Coffee, Gift, CheckCircle, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import confetti from 'canvas-confetti';

const iconMap: Record<string, any> = { Bus, FileText, Coffee, Gift };

export default function RewardsStore() {
  const { currentUser, rewards, redeemReward, isAuthenticated } = useStore();
  const [redeemedId, setRedeemedId] = React.useState<string | null>(null);

  const handleRedeem = (id: string, cost: number) => {
    if (!currentUser || currentUser.coins < cost) return;
    
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0F3B5F', '#FFA500', '#2E8B57']
    });

    redeemReward(id);
    setRedeemedId(id);
    setTimeout(() => setRedeemedId(null), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-32 sm:pb-8">
      {/* Wallet Header */}
      <div className="bg-gradient-to-br from-vibrant-teal to-vibrant-teal/80 rounded-[2.5rem] p-8 text-white mb-12 shadow-2xl relative overflow-hidden">
        <Star className="absolute -top-10 -right-10 w-48 h-48 text-electric-yellow/10 rotate-12" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h2 className="text-4xl font-bold tracking-tight mb-2">RoadSense Rewards</h2>
            <p className="text-white/70 max-w-md">Your contributions make the city safer. Redeem RoadSense Coins for exclusive municipal perks and local vouchers.</p>
          </div>
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl text-center min-w-[200px]">
             <div className="flex items-center justify-center gap-3 mb-2">
               <div className="p-3 bg-electric-yellow/20 rounded-2xl">
                 <Star className="text-electric-yellow fill-electric-yellow" size={32} />
               </div>
               <span className="text-5xl font-black">{currentUser?.coins || 0}</span>
             </div>
             <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Available Coins</p>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rewards.map(reward => {
          const Icon = iconMap[reward.icon] || Gift;
          const canAfford = isAuthenticated && currentUser && currentUser.coins >= reward.cost;
          const isRedeemed = redeemedId === reward.id;

          return (
            <motion.div 
              key={reward.id}
              whileHover={{ y: -5 }}
              className={cn(
                "bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-xl border transition-all relative overflow-hidden flex flex-col",
                canAfford ? "border-mint-green/20" : "opacity-75 border-slate-100"
              )}
            >
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center mb-6",
                canAfford ? "bg-vibrant-teal/10 text-vibrant-teal" : "bg-slate-100 text-slate-400"
              )}>
                <Icon size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">{reward.title}</h3>
              <p className="text-slate-500 text-sm mb-8 leading-relaxed h-12 overflow-hidden">{reward.description}</p>
              
              <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-50 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Star size={16} className="text-electric-yellow fill-electric-yellow" />
                  <span className="font-black text-xl text-vibrant-teal">{reward.cost}</span>
                </div>
                <button 
                  onClick={() => handleRedeem(reward.id, reward.cost)}
                  disabled={!canAfford || isRedeemed}
                  className={cn(
                    "px-6 py-3 rounded-2xl font-bold text-sm transition-all flex items-center gap-2",
                    isRedeemed ? "bg-mint-green text-white" : canAfford ? "bg-bright-coral text-white shadow-lg shadow-bright-coral/30 hover:scale-105" : "bg-slate-100 text-slate-400 cursor-not-allowed"
                  )}
                >
                  {isRedeemed ? (
                    <>
                      <CheckCircle size={18} />
                      Redeemed
                    </>
                  ) : (
                    <>
                      Redeem
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>

              <AnimatePresence>
                {isRedeemed && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 bg-mint-green/95 flex flex-col items-center justify-center p-8 text-center text-white"
                  >
                    <Star className="mb-4 animate-bounce text-electric-yellow fill-electric-yellow" size={48} />
                    <h4 className="text-2xl font-bold mb-2">Success!</h4>
                    <p className="text-sm font-medium mb-4 opacity-80">Your code has been sent to your registered email.</p>
                    <div className="bg-white/20 px-4 py-3 rounded-xl font-mono font-bold tracking-widest text-lg">
                       RS-REWARD-2026
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Rewards Info Section */}
      <div className="mt-20 grid md:grid-cols-3 gap-10">
         {[
           { title: 'How it works', desc: 'Every verified complaint earns you 50 coins. High severity issues and emergency reports earn up to 200 coins.' },
           { title: 'Civic Badges', desc: 'Earn badges to unlock exclusive municipal events, priority reporting, and special recognition on the leaderboard.' },
           { title: 'Corporate Matches', desc: 'Local businesses often match your coins for charitable donations toward ward improvements.' }
         ].map((item, i) => (
           <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-[2rem] text-white">
              <h4 className="font-bold text-lg mb-3 text-electric-yellow">{item.title}</h4>
              <p className="text-sm opacity-60 leading-relaxed font-medium">{item.desc}</p>
           </div>
         ))}
      </div>
    </div>
  );
}
