import React from 'react';
import { useStore } from '../lib/store';
import { Trophy, Medal, Star, ShieldCheck, Flame, Award, ArrowUp, Zap } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const TOP_CITIZENS = [
  { id: '1', name: 'Arjun Mehra', reports: 124, coins: 4500, badge: 'Bin Buster', points: 9800 },
  { id: '2', name: 'Sarah Joseph', reports: 98, coins: 3200, badge: 'Drain Hero', points: 8400 },
  { id: '3', name: 'Anita Desai', reports: 85, coins: 2800, badge: 'Pothole Patroller', points: 7600 },
  { id: '4', name: 'Vikram Singh', reports: 72, coins: 2100, badge: 'Civic Guard', points: 6200 },
  { id: '5', name: 'Leo Carter', reports: 64, coins: 1800, badge: 'Newbie', points: 5400 },
];

export default function Leaderboard() {
  const { currentUser, isAuthenticated } = useStore();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-32 sm:pb-8 text-white">
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4 flex items-center justify-center gap-4">
          <Trophy className="text-electric-yellow" size={48} />
          Civic Champions
        </h2>
        <p className="text-white/60 max-w-xl mx-auto text-lg">Top RoadSense contributors improving our city infrastructure. Reporting problems saves lives and saves money.</p>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-1 mb-20 items-end">
        {/* 2nd Place */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col items-center"
        >
          <div className="relative mb-4">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 border-white/20 overflow-hidden shadow-2xl">
              <img src="https://i.pravatar.cc/150?u=sarah" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-white/20 backdrop-blur-md w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-sm border-2 border-white/40 shadow-lg">
              2
            </div>
          </div>
          <p className="font-bold text-sm sm:text-lg mb-1 truncate w-full text-center">{TOP_CITIZENS[1].name}</p>
          <div className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-bold uppercase text-white/50 border border-white/10">
            {TOP_CITIZENS[1].badge}
          </div>
          <motion.div 
            initial={{ height: 0 }} 
            animate={{ height: '140px' }} 
            className="w-full bg-white/5 backdrop-blur-md mt-4 rounded-t-3xl flex flex-col items-center justify-center pt-4 border-t border-x border-white/10"
          >
             <p className="font-black text-xl sm:text-2xl text-white">{TOP_CITIZENS[1].points}</p>
             <p className="text-[10px] font-bold uppercase opacity-40">Points</p>
          </motion.div>
        </motion.div>

        {/* 1st Place */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center z-10"
        >
          <Medal className="text-electric-yellow mb-2 animate-bounce" size={48} />
          <div className="relative mb-4">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-electric-yellow overflow-hidden shadow-2xl ring-8 ring-electric-yellow/10">
              <img src="https://i.pravatar.cc/150?u=arjun" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-electric-yellow w-10 h-10 rounded-full flex items-center justify-center text-vibrant-teal font-black text-lg border-4 border-white shadow-xl">
              1
            </div>
          </div>
          <p className="font-black text-lg sm:text-2xl mb-1 truncate w-full text-center">{TOP_CITIZENS[0].name}</p>
          <div className="bg-electric-yellow/20 text-electric-yellow border border-electric-yellow/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
            {TOP_CITIZENS[0].badge}
          </div>
          <motion.div 
            initial={{ height: 0 }} 
            animate={{ height: '220px' }} 
            className="w-full bg-gradient-to-b from-electric-yellow/20 to-transparent mt-4 rounded-t-[3rem] flex flex-col items-center justify-center pt-4 border-t border-x border-electric-yellow/20 relative"
          >
             <div className="absolute inset-x-0 top-0 h-1 bg-electric-yellow shadow-[0_0_20px_rgba(255,209,102,0.5)]" />
             <p className="font-black text-4xl sm:text-6xl text-electric-yellow">{TOP_CITIZENS[0].points}</p>
             <p className="text-[10px] font-bold uppercase opacity-70 mb-8 tracking-widest">Global Points</p>
          </motion.div>
        </motion.div>

        {/* 3rd Place */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center"
        >
          <div className="relative mb-4">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 border-bright-coral/40 overflow-hidden shadow-2xl">
              <img src="https://i.pravatar.cc/150?u=anita" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-bright-coral w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-sm border-2 border-white shadow-lg">
              3
            </div>
          </div>
          <p className="font-bold text-sm sm:text-lg mb-1 truncate w-full text-center">{TOP_CITIZENS[2].name}</p>
          <div className="bg-bright-coral/10 border border-bright-coral/20 text-bright-coral px-3 py-1 rounded-full text-[10px] font-bold uppercase">
            {TOP_CITIZENS[2].badge}
          </div>
          <motion.div 
            initial={{ height: 0 }} 
            animate={{ height: '100px' }} 
            className="w-full bg-white/5 backdrop-blur-md mt-4 rounded-t-3xl flex flex-col items-center justify-center border-t border-x border-white/10"
          >
             <p className="font-black text-xl sm:text-2xl text-white">{TOP_CITIZENS[2].points}</p>
             <p className="text-[10px] font-bold uppercase opacity-40">Points</p>
          </motion.div>
        </motion.div>
      </div>

      {/* Full List */}
      <div className="bg-white/5 backdrop-blur-3xl rounded-[3rem] shadow-3xl border border-white/10 overflow-hidden">
        <div className="p-8 border-b border-white/10 flex justify-between items-center">
            <h3 className="text-xl font-bold">Monthly Rankings</h3>
            <div className="flex gap-2">
               <span className="p-2 bg-white/5 rounded-lg text-white/40 hover:text-electric-yellow cursor-pointer transition-colors"><Medal size={20} /></span>
               <span className="p-2 bg-white/10 rounded-lg text-electric-yellow cursor-pointer"><Flame size={20} /></span>
            </div>
        </div>

        <div className="divide-y divide-white/5">
           {TOP_CITIZENS.map((user, idx) => (
             <div key={user.id} className={cn(
               "flex items-center gap-4 p-6 transition-colors hover:bg-white/5",
               idx === 0 ? "bg-electric-yellow/5" : ""
             )}>
                <span className="w-8 font-black text-white/20 text-xl">{idx + 1}</span>
                <div className={cn(
                  "w-12 h-12 rounded-full overflow-hidden border-2 shadow-sm",
                  idx === 0 ? "border-electric-yellow" : "border-white/10"
                )}>
                   <img src={`https://i.pravatar.cc/150?u=${user.id}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1">
                   <p className="font-bold text-white">{user.name}</p>
                   <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">{user.badge}</p>
                </div>
                <div className="hidden sm:flex items-center gap-8 mr-8">
                   <div className="text-center">
                      <p className="font-bold leading-none text-white">{user.reports}</p>
                      <p className="text-[9px] uppercase font-bold text-white/30">Reports</p>
                   </div>
                   <div className="text-center">
                      <p className="font-bold leading-none text-electric-yellow">{user.coins}</p>
                      <p className="text-[9px] uppercase font-bold text-white/30">Coins</p>
                   </div>
                </div>
                <div className="text-right">
                   <div className="flex items-center gap-1 font-black text-xl text-white">
                      <Zap size={16} className="text-electric-yellow fill-electric-yellow" />
                      {user.points}
                   </div>
                   <div className="flex items-center justify-end gap-1 text-[9px] font-bold text-mint-green uppercase tracking-widest">
                      <ArrowUp size={10} />
                      12% Growth
                   </div>
                </div>
             </div>
           ))}
        </div>
      </div>

      {/* User Status Card */}
      {isAuthenticated && currentUser && (
        <div className="mt-12 bg-vibrant-teal/40 backdrop-blur-2xl rounded-[3rem] border border-white/10 p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
           <div className="flex items-center gap-6 relative z-10">
              <div className="w-16 h-16 rounded-full border-4 border-electric-yellow overflow-hidden ring-4 ring-electric-yellow/10">
                 <img src="https://i.pravatar.cc/150?u=admin" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="text-left">
                 <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">Your Ranking</p>
                 <h4 className="text-2xl font-bold leading-none">{currentUser.name}</h4>
                 <p className="text-sm text-electric-yellow font-medium mt-1">#42 • Level 8 Pothole Patroller</p>
              </div>
           </div>
           <div className="flex items-center gap-8 relative z-10 bg-white/10 backdrop-blur-xl border border-white/20 px-8 py-6 rounded-[2rem]">
              <div className="text-center">
                 <p className="text-2xl font-black">{currentUser.reportedCount}</p>
                 <p className="text-[9px] uppercase font-bold text-white/40 tracking-tighter">Total Reports</p>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="text-center">
                 <p className="text-2xl font-black text-electric-yellow">+{120}</p>
                 <p className="text-[9px] uppercase font-bold text-white/40 tracking-tighter">To Rank Up</p>
              </div>
              <button className="bg-bright-coral text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl shadow-bright-coral/30 hover:scale-105 active:scale-95 transition-all">
                 Profile
              </button>
           </div>
        </div>
      )}
      
      {!isAuthenticated && (
        <div className="mt-12 bg-white/5 border border-white/10 p-12 rounded-[3rem] text-center">
          <p className="text-white/60 mb-6">Login to see your ranking and earn civic points!</p>
          {/* Login button can be handled globally or here */}
        </div>
      )}
    </div>
  );
}
