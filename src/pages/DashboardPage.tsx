import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell,
  LineChart, Line
} from 'recharts';
import { 
  LayoutDashboard, ShoppingCart, UserX, AlertTriangle, 
  MapPin, Clock, MoreVertical, RefreshCcw, TrendingUp, TrendingDown,
  Users, ShoppingBag, ShieldAlert, Lock, ArrowUpRight, 
  FileText, Download, Calendar, Activity
} from 'lucide-react';
import { Card } from '../components/Card';
import { CITIZENS, PRODUCTS } from '../data/mockData';
import { StatusChip } from '../components/StatusChip';
import { cn } from '../lib/utils';

// --- Components ---

const CountUp = ({ to, duration = 1.2 }: { to: number; duration?: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = to;
    if (start === end) return;

    let totalMiliseconds = duration * 1000;
    let incrementTime = (totalMiliseconds / end);

    let timer = setInterval(() => {
      start += Math.max(1, Math.floor(end / (duration * 60)));
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [to, duration]);

  return <span>{count.toLocaleString()}</span>;
};

const KPICard = ({ icon: Icon, label, value, change, color }: any) => (
  <Card className="relative overflow-hidden group hover:-translate-y-1 transition-all">
    <div className="flex justify-between items-start">
      <div className={cn("p-3 rounded-2xl bg-bg-surface-2 group-hover:bg-primary-light transition-colors", color)}>
        <Icon size={24} />
      </div>
      <div className={cn(
        "flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ring-1",
        change > 0 ? "bg-success-bg text-success ring-success/20" : "bg-error-bg text-error ring-error/20"
      )}>
        {change > 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
        {Math.abs(change)}%
      </div>
    </div>
    <div className="mt-4">
      <div className="text-4xl font-black tracking-tight font-mono">
        <CountUp to={value} />
      </div>
      <div className="text-xs font-bold text-text-secondary uppercase tracking-widest mt-1 opacity-70">
        {label}
      </div>
    </div>
  </Card>
);

// --- Page ---

export const DashboardPage: React.FC = () => {
  // Chart Data
  const dailyData = [
    { date: '05/01', allowed: 450, blocked: 85 },
    { date: '05/02', allowed: 520, blocked: 120 },
    { date: '05/03', allowed: 610, blocked: 90 },
    { date: '05/04', allowed: 480, blocked: 105 },
    { date: '05/05', allowed: 550, blocked: 130 },
    { date: '05/06', allowed: 670, blocked: 180 },
    { date: '05/07', allowed: 590, blocked: 140 },
    { date: '05/08', allowed: 620, blocked: 110 },
    { date: '05/09', allowed: 580, blocked: 95 },
    { date: '05/10', allowed: 640, blocked: 155 },
    { date: '05/11', allowed: 710, blocked: 190 },
    { date: '05/12', allowed: 847, blocked: 142 },
    { date: '05/13', allowed: 790, blocked: 160 },
    { date: '05/14', allowed: 820, blocked: 150 },
  ];

  const hourlyData = [
    { hour: '10A', value: 45 },
    { hour: '12P', value: 120 },
    { hour: '2P', value: 150 },
    { hour: '4P', value: 280 },
    { hour: '6P', value: 480 },
    { hour: '8P', value: 520 },
    { hour: '9P', value: 310 },
  ];

  const productData = [
    { name: 'Whisky', value: 1840 },
    { name: 'Brandy', value: 1250 },
    { name: 'Beer', value: 920 },
    { name: 'Rum', value: 420 },
    { name: 'Wine', value: 140 },
  ];
  const COLORS = ['#8B0000', '#c8a951', '#1a6b2e', '#1e40af', '#4d1a6b'];

  const districtData = [
    { name: 'Chennai', value: 14502 },
    { name: 'Coimbatore', value: 12291 },
    { name: 'Madurai', value: 9845 },
    { name: 'Trichy', value: 7234 },
    { name: 'Salem', value: 6122 },
  ];

  const riskDistData = [
    { range: '0-20', count: 450 },
    { range: '21-40', count: 280 },
    { range: '41-60', count: 120 },
    { range: '61-80', count: 65 },
    { range: '81-100', count: 28 },
  ];

  const highRiskCitizens = CITIZENS.filter(c => c.riskScore > 60);

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-700 pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black md:font-bold tracking-tight text-text-primary uppercase md:normal-case">Admin Dashboard</h1>
          <p className="text-text-secondary text-[11px] md:text-sm font-semibold md:font-normal">State-wide real-time liquor consumption analytics</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 h-11 md:h-12 bg-bg-surface border-2 border-border rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-bg-surface transition-all shadow-sm active:scale-95">
            <RefreshCcw size={16} className="text-primary" /> Sync
          </button>
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 h-11 md:h-12 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg active:scale-95">
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      {/* KPI GRID - 2x2 on mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <KPICard icon={ShoppingCart} label="Daily Trans" value={847} change={12} color="text-info" />
        <KPICard icon={Users} label="Citizens" value={623} change={8} color="text-success" />
        <KPICard icon={ShoppingBag} label="Weekly Vol" value={4291} change={3} color="text-gold" />
        <KPICard icon={UserX} label="Blocked Today" value={142} change={-5} color="text-error" />
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-6">
        <KPICard icon={ShieldAlert} label="High Risk Total" value={38} change={2} color="text-error" />
        <KPICard icon={Lock} label="Exclusions" value={17} change={0} color="text-warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        {/* Main Charts */}
        <div className="lg:col-span-9 space-y-6 md:space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <Card className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted">14-Day Transaction Trend</h3>
                <Activity size={16} className="text-primary opacity-50" />
              </div>
              <div className="h-[220px] md:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyData}>
                    <defs>
                      <linearGradient id="colorAllowed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--success)" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="var(--success)" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--error)" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="var(--error)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.3} />
                    <XAxis 
                      dataKey="date" 
                      fontSize={9} 
                      axisLine={false} 
                      tickLine={false} 
                      dy={10} 
                      tick={{ fill: 'var(--text-muted)', fontWeight: 600 }}
                    />
                    <YAxis 
                      fontSize={9} 
                      axisLine={false} 
                      tickLine={false} 
                      dx={-5} 
                      tick={{ fill: 'var(--text-muted)', fontWeight: 600 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: '1px solid var(--border)', 
                        boxShadow: 'var(--shadow-md)', 
                        backgroundColor: 'var(--bg-surface)',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase'
                      }} 
                    />
                    <Area type="monotone" dataKey="allowed" stroke="var(--success)" fillOpacity={1} fill="url(#colorAllowed)" strokeWidth={2} />
                    <Area type="monotone" dataKey="blocked" stroke="var(--error)" fillOpacity={1} fill="url(#colorBlocked)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted">Hourly Peak Analysis</h3>
                <Clock size={16} className="text-gold opacity-50" />
              </div>
              <div className="h-[220px] md:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.3} />
                    <XAxis 
                      dataKey="hour" 
                      fontSize={9} 
                      axisLine={false} 
                      tickLine={false} 
                      dy={10} 
                      tick={{ fill: 'var(--text-muted)', fontWeight: 600 }}
                    />
                    <YAxis 
                      fontSize={9} 
                      axisLine={false} 
                      tickLine={false} 
                      dx={-5} 
                      tick={{ fill: 'var(--text-muted)', fontWeight: 600 }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'var(--bg-surface-2)', opacity: 0.4 }} 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: '1px solid var(--border)', 
                        boxShadow: 'var(--shadow-md)', 
                        backgroundColor: 'var(--bg-surface)',
                        fontSize: '10px',
                        fontWeight: 'bold'
                      }} 
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {hourlyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.value > 400 ? 'var(--error)' : 'var(--info)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-2 bg-error-bg p-3 rounded-xl border border-error/10">
                <AlertTriangle size={14} className="text-error" />
                <span className="text-[9px] font-black text-error uppercase tracking-tighter">Critical Load Peak at 7PM-8PM State-wide</span>
              </div>
            </Card>

            <Card className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted">Product Popularity</h3>
                <ShoppingBag size={16} className="text-info opacity-50" />
              </div>
              <div className="h-[220px] md:h-64 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={productData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {productData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black">{Math.floor(productData.reduce((a, b) => a + b.value, 0) / 1000)}k</span>
                  <span className="text-[8px] font-black uppercase text-text-muted opacity-60">Bottles</span>
                </div>
              </div>
            </Card>

            <Card className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted">District Ranking</h3>
                <MapPin size={16} className="text-success opacity-50" />
              </div>
              <div className="h-[220px] md:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={districtData} layout="vertical" margin={{ left: -20 }}>
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      fontSize={10} 
                      axisLine={false} 
                      tickLine={false} 
                      width={80} 
                      tick={{ fill: 'var(--text-primary)', fontWeight: 800 }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'var(--bg-surface-2)', opacity: 0.4 }} 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: '1px solid var(--border)', 
                        backgroundColor: 'var(--bg-surface)',
                        fontSize: '10px'
                      }} 
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {districtData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.name === 'Coimbatore' ? 'var(--gold)' : 'var(--primary)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* High Risk View - Table on Desktop, Cards on Mobile */}
          <section className="space-y-4">
             <div className="flex items-center gap-2 uppercase tracking-widest font-black text-[10px] text-error px-1">
                <AlertTriangle size={16} /> High Risk Citizens (Immediate Attention)
             </div>
             
             {/* Mobile Card List */}
             <div className="md:hidden space-y-3">
               {highRiskCitizens.map(c => (
                 <Card key={c.id} className={cn("p-4 border-none shadow-sm flex items-center gap-4 transition-all", c.riskScore > 85 ? "bg-error-bg/30 ring-1 ring-error/10" : "bg-bg-surface")}>
                   <div className="w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center text-error font-black text-sm">
                     {c.riskScore}
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="font-black text-[13px] text-text-primary uppercase tracking-tight truncate">{c.name}</div>
                      <div className="text-[10px] font-bold text-text-muted opacity-60 truncate">{c.district} • Last: {c.history[0]?.date || 'N/A'}</div>
                   </div>
                   <div className="flex gap-1">
                      <button className="p-2 bg-primary/5 text-primary rounded-lg active:scale-95"><ArrowUpRight size={18} /></button>
                      <button className="p-2 bg-error text-white rounded-lg active:scale-95"><ShieldAlert size={18} /></button>
                   </div>
                 </Card>
               ))}
             </div>

             {/* Desktop Table */}
             <Card className="p-0 overflow-hidden border-error/20 hidden md:block">
               <div className="overflow-x-auto">
                 <table className="w-full text-sm">
                   <thead>
                     <tr className="border-b border-border bg-bg-surface-2/30">
                       <th className="px-4 py-3 text-left font-black text-[10px] uppercase tracking-widest text-text-muted">Citizen</th>
                       <th className="px-4 py-3 text-left font-black text-[10px] uppercase tracking-widest text-text-muted">District</th>
                       <th className="px-4 py-3 text-left font-black text-[10px] uppercase tracking-widest text-text-muted">Risk Score</th>
                       <th className="px-4 py-3 text-left font-black text-[10px] uppercase tracking-widest text-text-muted">Last Purchase</th>
                       <th className="px-4 py-3 text-right font-black text-[10px] uppercase tracking-widest text-text-muted">Action</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-border">
                     {highRiskCitizens.map((c) => (
                       <tr key={c.id} className={cn("transition-colors hover:bg-bg-surface-2/20", c.riskScore > 85 && "bg-error-bg/20")}>
                         <td className="px-4 py-3">
                           <div className="font-bold">{c.name}</div>
                           <div className="text-[10px] font-mono opacity-50">{c.id}</div>
                         </td>
                         <td className="px-4 py-3 text-[11px] font-bold">{c.district}</td>
                         <td className="px-4 py-3">
                           <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-error" />
                              <span className="font-bold text-error">{c.riskScore}</span>
                           </div>
                         </td>
                         <td className="px-4 py-3 text-[10px] font-medium">{c.history[0]?.date || 'N/A'}</td>
                         <td className="px-4 py-3 text-right">
                           <div className="flex justify-end gap-2">
                             <button className="p-1 text-primary hover:bg-primary-light rounded transition-all"><ArrowUpRight size={16} /></button>
                             <button className="px-3 py-1 bg-error text-white text-[10px] font-bold rounded-lg hover:bg-error/90 transition-all shadow-md shadow-error/10">REFER</button>
                           </div>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </Card>
          </section>
        </div>

        {/* Sidebar - Quick Actions */}
        <div className="lg:col-span-3 space-y-4 md:space-y-6">
          <Card className="bg-primary text-white space-y-4 p-5 md:p-6">
            <h3 className="text-[10px] font-black uppercase tracking-[2px] opacity-60">Admin HQ Console</h3>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {[
                { label: 'Daily Report', icon: FileText },
                { label: 'Bulk Export', icon: Download },
                { label: 'Pending Audit', icon: Users },
                { label: 'Map View', icon: Calendar },
              ].map((action, i) => (
                <button key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all text-[11px] font-black uppercase tracking-tight ring-1 ring-white/10 group">
                  <div className="flex items-center gap-2">
                    <action.icon size={16} className="opacity-70 group-hover:opacity-100" />
                    {action.label}
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card className="space-y-6 p-5 md:p-6 border-2 border-border/40">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
              <RefreshCcw size={12} /> State Connectivity
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Central DB Sync', status: 'Optimal', active: true },
                { label: 'Terminal Gateway', status: 'Stable', active: true },
                { label: 'Risk AI Service', status: 'Active', active: true },
              ].map((sys, i) => (
                <div key={i} className="flex items-center justify-between border-b border-border/30 pb-3 last:border-0 last:pb-0">
                  <span className="text-[11px] font-bold text-text-primary opacity-80 uppercase tracking-tighter">{sys.label}</span>
                  <div className="flex items-center gap-2">
                    <span className={cn("text-[9px] font-black px-1.5 py-0.5 rounded uppercase", sys.active ? "text-success bg-success-bg" : "text-error bg-error-bg")}>
                      {sys.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="rounded-3xl border-2 border-dashed border-error/30 p-6 flex flex-col items-center text-center space-y-3 opacity-60 grayscale hover:opacity-100 hover:grayscale-0 transition-all cursor-help group bg-error-bg/10">
             <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-error shadow-xl ring-4 ring-error/10">
                <AlertTriangle size={24} />
             </div>
             <div className="text-[11px] font-black uppercase tracking-[2px] text-error">Emergency Halt</div>
             <p className="text-[9px] font-bold text-error/60 leading-tight">State-wide terminal lockout system (Requires Secretary Auth)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Missing Icons ---
const ChevronRight = ({ size, className }: any) => (
  <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
);
