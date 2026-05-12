import React from 'react';
import { useStore } from '../lib/store';
import { 
  BarChart3, 
  Users, 
  Map as MapIcon, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  Leaf, 
  Search,
  Filter,
  MoreVertical,
  Activity,
  History,
  TrendingDown,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  PieChart as PieChartIcon
} from 'lucide-react';
import { cn, formatDate } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

export default function AdminDashboard() {
  const { complaints, alerts, updateComplaintStatus, currentUser } = useStore();
  const [selectedTab, setSelectedTab] = React.useState<'overview' | 'queue' | 'predictions'>('overview');
  const [statusFilter, setStatusFilter] = React.useState('All');
  const [severityFilter, setSeverityFilter] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [expandedRowId, setExpandedRowId] = React.useState<string | null>(null);
  const [sortField, setSortField] = React.useState<'status' | 'severity' | 'createdAt'>('createdAt');
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('desc');
  
  const handleSort = (field: 'status' | 'severity' | 'createdAt') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const getFilteredAndSortedComplaints = () => {
    let filtered = [...complaints];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.id.toLowerCase().includes(query) || 
        c.description.toLowerCase().includes(query) ||
        c.type.toLowerCase().includes(query)
      );
    }
    
    // Status filter
    if (statusFilter !== 'All') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Severity filter
    if (severityFilter !== 'All') {
      filtered = filtered.filter(c => c.severity === severityFilter);
    }
    
    const severityMap = { 'Low': 1, 'Medium': 2, 'High': 3 };
    const statusMap = { 'Pending': 1, 'Verified': 2, 'Assigned': 3, 'In-progress': 4, 'Completed': 5 };

    return filtered.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'severity') {
        comparison = severityMap[a.severity] - severityMap[b.severity];
      } else if (sortField === 'status') {
        comparison = statusMap[a.status] - statusMap[b.status];
      } else {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  };

  const filteredAndSortedComplaints = getFilteredAndSortedComplaints();

  // Data for Charts
  const typeData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    complaints.forEach(c => {
      counts[c.type] = (counts[c.type] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [complaints]);

  const severityData = React.useMemo(() => {
    const counts = { Low: 0, Medium: 0, High: 0 };
    complaints.forEach(c => {
      counts[c.severity]++;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [complaints]);

  const COLORS = ['#0F3B5F', '#FF6B6B', '#10B981', '#F59E0B', '#6366F1', '#8B5CF6'];

  const stats = [
    { label: 'Total Pending', value: complaints.filter(c => c.status === 'Pending').length, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Field Crews Active', value: 12, icon: Users, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { label: 'Avg Resolution Time', value: '4.2h', icon: Activity, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { label: 'Public Satisfaction', value: '94%', icon: TrendingDown, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  ];

  const carbonCredits = complaints.filter(c => c.type === 'Overflowing Dustbin' && c.status === 'Completed').length * 2.5;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 pb-32 sm:pb-8">
      {/* Admin Header */}
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white">Municipal Command Center</h2>
          <p className="text-slate-500 font-medium italic opacity-70">Strategic infrastructure oversight & real-time monitoring</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <History size={18} />
            History
          </button>
          <button className="flex items-center gap-2 bg-civic-blue text-white px-4 py-2 rounded-xl text-sm font-bold shadow-glow hover:scale-105 transition-transform">
            <ArrowUpRight size={18} />
            Generate Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ y: -5 }}
            className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group border-slate-200 dark:border-slate-800"
          >
            <div className={cn("absolute -right-4 -top-4 w-24 h-24 blur-3xl rounded-full opacity-0 group-hover:opacity-20 transition-opacity", stat.bg)} />
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner", stat.bg)}>
              <stat.icon className={stat.color} size={28} />
            </div>
            <p className="text-4xl font-display font-bold leading-none mb-2 text-slate-900 dark:text-white">{stat.value}</p>
            <p className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-500 opacity-60">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Alerts & Carbon */}
        <div className="lg:col-span-1 space-y-6">
          {/* Carbon Dashboard */}
          <div className="bg-civic-navy dark:bg-[#020617] text-white rounded-[2.5rem] p-8 shadow-premium relative overflow-hidden border border-white/5">
            <Leaf className="absolute -bottom-10 -right-10 w-48 h-48 text-emerald-400/5 rotate-12" />
            <h3 className="font-bold mb-6 flex items-center gap-2 text-emerald-400">
               <Leaf size={18} />
               Carbon Credit Dashboard
            </h3>
            <div className="flex items-baseline gap-2 mb-2">
               <span className="text-5xl font-display font-bold">{carbonCredits.toFixed(1)}</span>
               <span className="text-xl font-bold opacity-60">tons CO2e</span>
            </div>
            <p className="text-xs text-slate-400 mb-6 font-medium">Emissions saved via optimized waste collection and reduced stagnation.</p>
            <div className="bg-white/5 p-5 rounded-3xl border border-white/5 backdrop-blur-md">
                <div className="flex justify-between items-center mb-2">
                   <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Pilot Goal</span>
                   <span className="text-[10px] font-black text-white/50">42% achieved</span>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: '42%' }} />
                </div>
            </div>
          </div>

          {/* Predictive Alerts */}
          <div className="glass-card rounded-[2.5rem] p-8 space-y-6">
             <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-bold flex items-center gap-2 text-lg">
                   <AlertTriangle className="text-orange-400" size={20} />
                   Network Anomalies
                </h3>
             </div>
             <div className="space-y-4">
                {alerts.map(a => (
                  <div key={a.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-white/5 border-l-4 border-orange-400 hover:scale-[1.02] transition-transform">
                     <p className="text-sm font-bold mb-2">{a.message}</p>
                     <div className="flex items-center justify-between mt-3">
                        <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">ETA: {a.eta}</span>
                        <button className="text-[10px] font-black text-civic-blue uppercase tracking-widest hover:underline">Dispatch</button>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Right Column: Workflow Table & Charts */}
        <div className="lg:col-span-2 space-y-8">
           <div className="glass-card rounded-[2.5rem] overflow-hidden border border-slate-200 dark:border-white/5">
              <div className="p-8 border-b border-slate-100 dark:border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                 <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-xl">
                    {['Overview', 'Queue', 'Predictions'].map(tab => (
                      <button 
                        key={tab}
                        onClick={() => setSelectedTab(tab.toLowerCase() as any)}
                        className={cn(
                          "px-6 py-2 rounded-lg text-xs font-bold transition-all",
                          selectedTab === tab.toLowerCase() ? "bg-white dark:bg-slate-900 text-civic-blue shadow-md" : "text-slate-500 opacity-60"
                        )}
                      >
                        {tab}
                      </button>
                    ))}
                 </div>
                 
                 {selectedTab === 'queue' && (
                   <div className="flex items-center gap-3 w-full md:w-auto">
                      <div className="relative flex-1 md:flex-none">
                         <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                         <input 
                           className="bg-slate-100 dark:bg-white/10 border border-transparent rounded-2xl pl-10 pr-4 py-2.5 text-xs w-full focus:ring-1 focus:ring-civic-blue transition-all" 
                           placeholder="Search..." 
                           value={searchQuery}
                           onChange={(e) => setSearchQuery(e.target.value)}
                         />
                      </div>
                      <select 
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-slate-100 dark:bg-white/10 border-transparent rounded-2xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer"
                      >
                        <option value="All">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Verified">Verified</option>
                        <option value="Assigned">Assigned</option>
                        <option value="In-progress">Working</option>
                        <option value="Completed">Completed</option>
                      </select>
                   </div>
                 )}
              </div>

              <div className="p-0">
                <AnimatePresence mode="wait">
                  {selectedTab === 'overview' && (
                    <motion.div 
                      key="overview"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-8 grid md:grid-cols-2 gap-8"
                    >
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                          <PieChartIcon size={14} /> Critical Issue Distribution
                        </h4>
                        <div className="h-[240px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={typeData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                {typeData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip 
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {typeData.map((item, idx) => (
                            <div key={item.name} className="flex items-center gap-2 text-[10px] font-bold">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                              <span className="text-slate-500 uppercase tracking-tighter truncate">{item.name}</span>
                              <span className="ml-auto text-slate-900 dark:text-white">{item.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                          <BarChart3 size={14} /> Severity Analysis
                        </h4>
                        <div className="h-[240px] w-full pt-4">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={severityData}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                              <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontSize: 10, fontWeight: 700 }}
                              />
                              <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontSize: 10, fontWeight: 700 }}
                              />
                              <Tooltip 
                                cursor={{ fill: '#F1F5F9' }}
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                              />
                              <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                                {severityData.map((entry, index) => (
                                  <Cell 
                                    key={`cell-${index}`} 
                                    fill={entry.name === 'High' ? '#F43F5E' : entry.name === 'Medium' ? '#F59E0B' : '#10B981'} 
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5">
                           <p className="text-[10px] font-bold text-slate-500 leading-relaxed">
                             <span className="text-rose-500">Notice:</span> High severity reports are clustered in the Eastern Corridor. Deployment of Field Crew 4 is recommended for immediate patching.
                           </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {selectedTab === 'queue' && (
                    <motion.div 
                      key="queue"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="overflow-x-auto"
                    >
                      <table className="w-full text-left">
                 <thead>
                    <tr className="border-b border-slate-50 dark:border-white/5 text-[10px] uppercase font-bold text-slate-400 tracking-widest bg-slate-50/50 dark:bg-white/[0.02]">
                       <th className="px-6 py-4 font-black">Complaint ID</th>
                       <th className="px-6 py-4 font-black">Type</th>
                       <th 
                         className={cn(
                           "px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5 transition-all group border-x border-transparent",
                           sortField === 'severity' && "bg-slate-100/50 dark:bg-white/5 text-civic-blue border-slate-100 dark:border-white/5"
                         )} 
                         onClick={() => handleSort('severity')}
                       >
                          <div className="flex items-center justify-between gap-2">
                             <span className="font-black">Severity</span>
                             {sortField === 'severity' ? (
                                sortOrder === 'asc' ? <ChevronUp size={14} className="text-civic-blue" /> : <ChevronDown size={14} className="text-civic-blue" />
                             ) : <ArrowUpDown size={14} className="opacity-0 group-hover:opacity-40 transition-opacity" />}
                          </div>
                       </th>
                       <th 
                         className={cn(
                           "px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5 transition-all group border-x border-transparent",
                           sortField === 'status' && "bg-slate-100/50 dark:bg-white/5 text-civic-blue border-slate-100 dark:border-white/5"
                         )} 
                         onClick={() => handleSort('status')}
                       >
                          <div className="flex items-center justify-between gap-2">
                             <span className="font-black">Status</span>
                             {sortField === 'status' ? (
                                sortOrder === 'asc' ? <ChevronUp size={14} className="text-civic-blue" /> : <ChevronDown size={14} className="text-civic-blue" />
                             ) : <ArrowUpDown size={14} className="opacity-0 group-hover:opacity-40 transition-opacity" />}
                          </div>
                       </th>
                       <th 
                         className={cn(
                           "px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5 transition-all group border-x border-transparent",
                           sortField === 'createdAt' && "bg-slate-100/50 dark:bg-white/5 text-civic-blue border-slate-100 dark:border-white/5"
                         )} 
                         onClick={() => handleSort('createdAt')}
                       >
                          <div className="flex items-center justify-between gap-2">
                             <span className="font-black">Submitted</span>
                             {sortField === 'createdAt' ? (
                                sortOrder === 'asc' ? <ChevronUp size={14} className="text-civic-blue" /> : <ChevronDown size={14} className="text-civic-blue" />
                             ) : <ArrowUpDown size={14} className="opacity-0 group-hover:opacity-40 transition-opacity" />}
                          </div>
                       </th>
                       <th className="px-6 py-4 font-black">Lifecycle</th>
                       <th className="px-6 py-4 text-right font-black">Action</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {filteredAndSortedComplaints.length > 0 ? filteredAndSortedComplaints.map(c => (
                      <React.Fragment key={c.id}>
                        <tr 
                          className={cn(
                            "hover:bg-slate-50 dark:hover:bg-slate-800/10 transition-colors cursor-pointer",
                            expandedRowId === c.id && "bg-slate-50 dark:bg-slate-800/20"
                          )}
                          onClick={() => setExpandedRowId(expandedRowId === c.id ? null : c.id)}
                        >
                           <td className="px-6 py-4 font-mono font-bold text-xs text-slate-400">#{c.id}</td>
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <img src={c.imageUrl} className="w-8 h-8 rounded bg-slate-100 object-cover border border-slate-200 dark:border-white/10" referrerPolicy="no-referrer" />
                                 <div>
                                    <p className="text-sm font-bold">{c.type}</p>
                                    <p className="text-[10px] text-slate-500 truncate max-w-[150px]">{c.location.address}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-4">
                              <span className={cn(
                                 "text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider",
                                 c.severity === 'High' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' : 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
                              )}>{c.severity}</span>
                           </td>
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                                 <div className={cn(
                                   "w-2 h-2 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.2)]",
                                   c.status === 'Completed' ? 'bg-emerald-500 shadow-emerald-500/40' : 
                                   c.status === 'Pending' ? 'bg-orange-500 shadow-orange-500/40' : 
                                   'bg-indigo-500 shadow-indigo-500/40'
                                 )} />
                                 {c.status}
                              </div>
                           </td>
                           <td className="px-6 py-4 text-xs font-medium text-slate-500">
                              {formatDate(c.createdAt)}
                           </td>
                           <td className="px-6 py-4 min-w-[120px]">
                              <div className="space-y-1.5">
                                 <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-slate-400">
                                    <span>Progress</span>
                                    <span className={cn(
                                       c.status === 'Completed' ? 'text-emerald-500' : 
                                       c.status === 'Pending' ? 'text-orange-500' : 
                                       c.status === 'In-progress' ? 'text-purple-500' :
                                       'text-blue-500'
                                    )}>{
                                       c.status === 'Pending' ? '20%' : 
                                       c.status === 'Verified' ? '40%' : 
                                       c.status === 'Assigned' ? '60%' : 
                                       c.status === 'In-progress' ? '80%' : '100%'
                                    }</span>
                                 </div>
                                 <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                    <motion.div 
                                       initial={{ width: 0 }}
                                       animate={{ 
                                          width: c.status === 'Pending' ? '20%' : 
                                                 c.status === 'Verified' ? '40%' : 
                                                 c.status === 'Assigned' ? '60%' : 
                                                 c.status === 'In-progress' ? '80%' : '100%' 
                                       }}
                                       className={cn(
                                          "h-full rounded-full transition-all duration-1000 bg-gradient-to-r shadow-[0_0_10px_rgba(0,0,0,0.1)]",
                                          c.status === 'Pending' && "from-orange-400 to-orange-500 shadow-orange-500/20",
                                          c.status === 'Verified' && "from-blue-400 to-blue-500 shadow-blue-500/20",
                                          c.status === 'Assigned' && "from-indigo-400 to-indigo-500 shadow-indigo-500/20",
                                          c.status === 'In-progress' && "from-purple-400 to-purple-500 shadow-purple-500/20",
                                          c.status === 'Completed' && "from-emerald-400 to-emerald-500 shadow-emerald-500/20"
                                       )}
                                    />
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center gap-2">
                                 {c.status === 'Pending' && (
                                   <button 
                                     onClick={() => updateComplaintStatus(c.id, 'Verified', 'AI Verification matched citizen report')}
                                     className="text-[10px] font-black uppercase tracking-widest bg-civic-blue text-white px-4 py-1.5 rounded-lg shadow-glow hover:scale-105 transition-transform"
                                   >
                                     Verify
                                   </button>
                                 )}
                                 {c.status === 'Verified' && (
                                   <button 
                                     onClick={() => updateComplaintStatus(c.id, 'Assigned', 'Tasked to Division 4 Field Crew')}
                                     className="text-[10px] font-black uppercase tracking-widest bg-indigo-500 text-white px-4 py-1.5 rounded-lg shadow-indigo-500/20 hover:scale-105 transition-transform"
                                   >
                                     Assign
                                   </button>
                                 )}
                                 {c.status === 'Assigned' && (
                                   <button 
                                     onClick={() => updateComplaintStatus(c.id, 'In-progress')}
                                     className="text-[10px] font-black uppercase tracking-widest bg-purple-500 text-white px-4 py-1.5 rounded-lg shadow-purple-500/20 hover:scale-105 transition-transform"
                                   >
                                     Deploy
                                   </button>
                                 )}
                                 {c.status === 'In-progress' && (
                                   <button 
                                     onClick={() => updateComplaintStatus(c.id, 'Completed', 'Maintenance performed and field photo uploaded.')}
                                     className="text-[10px] font-black uppercase tracking-widest bg-emerald-500 text-white px-4 py-1.5 rounded-lg shadow-emerald-500/20 hover:scale-105 transition-transform"
                                   >
                                     Complete
                                   </button>
                                 )}
                                 <button className="p-1 text-slate-400 hover:text-slate-600"><MoreVertical size={16} /></button>
                              </div>
                           </td>
                        </tr>
                        <AnimatePresence>
                          {expandedRowId === c.id && (
                            <motion.tr
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="bg-slate-50/50 dark:bg-slate-800/30"
                            >
                              <td colSpan={7} className="px-6 py-6 border-b border-slate-100 dark:border-slate-800">
                                <div className="grid md:grid-cols-2 gap-8">
                                  <div className="space-y-4">
                                    <div>
                                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Subject Description</h4>
                                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                        {c.description || "No description provided."}
                                      </p>
                                    </div>
                                    <div className="flex flex-wrap gap-4 pt-2">
                                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-3 rounded-2xl flex-1 min-w-[140px]">
                                        <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Coordinates</p>
                                        <p className="text-xs font-mono font-bold tracking-tight">{c.location.lat.toFixed(4)}, {c.location.lng.toFixed(4)}</p>
                                      </div>
                                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-3 rounded-2xl flex-1 min-w-[140px]">
                                        <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Timestamp</p>
                                        <p className="text-xs font-bold tracking-tight">{new Date(c.createdAt).toLocaleString()}</p>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-3xl p-6 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-3">
                                      <Activity size={40} className="text-civic-blue opacity-5" />
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-civic-blue mb-4">Neural Analysis Logs</h4>
                                    
                                    <div className="space-y-3">
                                      <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Classification</span>
                                        <span className="font-bold text-civic-blue bg-civic-blue/10 px-2 py-0.5 rounded-full">{c.aiMetadata?.type || c.type}</span>
                                      </div>
                                      <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Confidence</span>
                                        <span className="font-bold text-emerald-500">{(c.aiMetadata?.confidence * 100).toFixed(1)}%</span>
                                      </div>
                                      <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Severity Score</span>
                                        <span className={cn(
                                          "font-bold px-2 py-0.5 rounded-full",
                                          c.severity === 'High' ? 'text-red-500 bg-red-500/10' : 'text-orange-500 bg-orange-500/10'
                                        )}>{c.severity}</span>
                                      </div>
                                      {c.aiMetadata?.classifiedCategory && (
                                        <div className="flex justify-between items-center text-xs">
                                          <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">AI Category</span>
                                          <span className="font-bold text-slate-900 dark:text-white px-2 py-0.5 border border-slate-200 dark:border-white/10 rounded-full">{c.aiMetadata.classifiedCategory}</span>
                                        </div>
                                      )}
                                    </div>
                                    
                                    <div className="mt-6 pt-6 border-t border-slate-100 dark:border-white/5">
                                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-3">Detection Hash</p>
                                      <div className="bg-slate-50 dark:bg-black/40 p-2.5 rounded-xl font-mono text-[9px] break-all opacity-60">
                                        0x7d2a9f...e4b1c8d9e0f1a2b3c4d5e6f7a8b9c0d1
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </motion.tr>
                          )}
                        </AnimatePresence>
                      </React.Fragment>
                    )) : (
                      <tr>
                        <td colSpan={7} className="px-6 py-20 text-center text-slate-400 font-bold">No active complaints in queue</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </motion.div>
            )}

          {selectedTab === 'predictions' && (
                    <motion.div 
                      key="predictions"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-12 text-center"
                    >
                      <div className="w-20 h-20 bg-civic-blue/10 text-civic-blue rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                        <Activity className="animate-pulse" size={40} />
                      </div>
                      <h3 className="text-2xl font-display font-bold mb-2">Predictive Diagnostics</h3>
                      <p className="text-sm text-slate-500 max-w-sm mx-auto mb-8 font-medium">
                        The neural engine is triangulating future infrastructure failures based on historical patterns and current sensor data.
                      </p>
                      
                      <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                        <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-[2rem] border border-slate-100 dark:border-white/5">
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Likely Pothole Formation</p>
                          <p className="text-2xl font-black text-rose-500">84%</p>
                          <p className="text-[9px] font-bold text-slate-500 mt-1 uppercase">Eastern District</p>
                        </div>
                        <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-[2rem] border border-slate-100 dark:border-white/5">
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Drainage Overload Risk</p>
                          <p className="text-2xl font-black text-orange-500">62%</p>
                          <p className="text-[9px] font-bold text-slate-500 mt-1 uppercase">Central Station</p>
                        </div>
                      </div>

                      <button className="mt-10 px-8 py-3 bg-civic-navy text-white rounded-2xl font-bold text-sm shadow-xl hover:scale-105 transition-transform">
                        Run Global Simulation
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
