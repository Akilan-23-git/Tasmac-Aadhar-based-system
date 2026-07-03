import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Filter, ChevronRight, X, User, 
  TrendingUp, TrendingDown, Clock, MapPin, 
  AlertTriangle, ShieldCheck, History, BarChart3,
  PieChart as PieIcon, Activity
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  LineChart, Line, ReferenceLine
} from 'recharts';
import { Card } from '../components/Card';
import { DataTable } from '../components/DataTable';
import { StatusChip } from '../components/StatusChip';
import { AadhaarDisplay } from '../components/AadhaarDisplay';
import { RiskGauge } from '../components/RiskGauge';
import { CITIZENS } from '../data/mockData';
import { Citizen } from '../types';
import { calculateAge, calculateRiskScore } from '../services/terminalService';
import { cn } from '../lib/utils';

// --- Profile Drawer Components ---

const ProfileDrawer = ({ citizen, onClose }: { citizen: Citizen; onClose: () => void }) => {
  const age = calculateAge(citizen.dob);
  const risk = calculateRiskScore(citizen);
  
  // Mock monthly data
  const monthlyData = [
    { name: 'Dec', value: 12 },
    { name: 'Jan', value: 18 },
    { name: 'Feb', value: 15 },
    { name: 'Mar', value: 22 },
    { name: 'Apr', value: 25 },
    { name: 'May', value: citizen.history.length },
  ];

  const categoryData = [
    { name: 'Whisky', value: 45 },
    { name: 'Brandy', value: 30 },
    { name: 'Beer', value: 20 },
    { name: 'Rum', value: 5 },
  ];
  const COLORS = ['#8B0000', '#c8a951', '#1a6b2e', '#1e40af'];

  const hourlyData = [
    { hour: '10AM', count: 2 },
    { hour: '12PM', count: 5 },
    { hour: '2PM', count: 3 },
    { hour: '4PM', count: 8 },
    { hour: '6PM', count: 15 },
    { hour: '8PM', count: 12 },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full md:max-w-md bg-bg-surface h-full shadow-2xl flex flex-col overflow-hidden border-l border-border"
      >
        <div className="p-4 md:p-5 border-b border-border flex items-center justify-between bg-bg-surface-2">
          <h2 className="font-black text-[11px] md:text-sm uppercase tracking-[2px] md:tracking-widest opacity-70">Citizen Profile Audit</h2>
          <button onClick={onClose} className="p-2 md:p-1 hover:bg-bg-base rounded-full transition-colors active:scale-95">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 md:p-8 space-y-8 pb-32">
          {/* Section 1: Bio */}
          <section className="space-y-4 md:space-y-6">
            <div className="flex items-center gap-4 md:gap-6">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl md:rounded-3xl bg-primary-light border-2 border-primary/10 flex items-center justify-center text-3xl md:text-4xl font-black text-primary shrink-0">
                {citizen.photo}
              </div>
              <div className="min-w-0">
                <h3 className="text-2xl md:text-3xl font-black tracking-tight text-text-primary leading-tight truncate">{citizen.name}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 font-bold">
                  <StatusChip status={risk.score > 60 ? 'HIGH' : risk.score > 30 ? 'MODERATE' : 'LOW'} />
                  <span className="text-[11px] md:text-xs text-text-muted">{age} Years • {citizen.district}</span>
                </div>
              </div>
            </div>
            <AadhaarDisplay aadhaar={citizen.id} />
          </section>

          {/* Section 2: Risk Profile */}
          <section className="space-y-4 pt-8 border-t border-border/60">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
              <AlertTriangle size={14} className="text-error" /> Behavioral Risk Analysis
            </h4>
            <div className="bg-bg-surface-2/60 rounded-3xl p-6 border border-border/40">
              <RiskGauge score={risk.score} size={140} />
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="bg-bg-surface p-4 rounded-2xl border border-border shadow-sm text-center">
                  <div className="text-[9px] font-black text-text-muted uppercase tracking-widest mb-1">Monthly Trend</div>
                  <div className="text-sm font-black text-error flex items-center justify-center gap-1">
                    <TrendingUp size={16} /> +12.4%
                  </div>
                </div>
                <div className="bg-bg-surface p-4 rounded-2xl border border-border shadow-sm text-center">
                  <div className="text-[9px] font-black text-text-muted uppercase tracking-widest mb-1">Shop Diversity</div>
                  <div className="text-sm font-black text-text-primary">3 Shops</div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Monthly Trends */}
          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
              <BarChart3 size={14} /> 6-Month Consumption Trend
            </h4>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--shadow-md)', backgroundColor: 'var(--bg-surface)' }}
                    itemStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                  />
                  <ReferenceLine y={24} stroke="#991b1b" strokeDasharray="3 3" label={{ value: 'LIMIT', position: 'insideRight', fontSize: 8, fill: '#991b1b' }} />
                  <Bar dataKey="value" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Section 4: Preferences & Distribution */}
          <div className="grid grid-cols-2 gap-6">
            <section className="space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-text-muted">Preferences</h4>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} innerRadius={25} outerRadius={45} paddingAngle={5} dataKey="value">
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-text-muted">Peak Hours</h4>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyData}>
                    <XAxis dataKey="hour" fontSize={8} axisLine={false} tickLine={false} />
                    <Bar dataKey="count" fill="var(--gold)" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <section className="space-y-4 pt-6 border-t border-border">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
              <History size={14} /> System Audit Trail
            </h4>
            <div className="space-y-3">
              {[
                { time: '14:32 Today', text: 'Profile viewed by Officer #1042', icon: User },
                { time: 'Yesterday', text: 'Purchase allowed: Whisky 750ml', icon: ShieldCheck },
                { time: 'May 12, 2026', text: 'Quota refill processed', icon: Activity },
              ].map((log, i) => (
                <div key={i} className="flex gap-3 text-[11px]">
                  <div className="w-6 h-6 rounded-full bg-bg-surface-2 flex items-center justify-center shrink-0">
                    <log.icon size={12} className="text-text-muted" />
                  </div>
                  <div>
                    <div className="font-bold">{log.text}</div>
                    <div className="text-text-muted">{log.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="pt-8 pb-4 space-y-3">
            <button className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-primary/20">
              Generate Detailed Audit PDF
            </button>
            <button className="w-full py-3 bg-error-bg text-error border border-error/20 rounded-2xl font-bold text-xs uppercase tracking-widest">
              Flags For Investigation
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main Page ---

export const LookupPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCitizen, setSelectedCitizen] = useState<Citizen | null>(null);

  const filteredCitizens = useMemo(() => {
    return CITIZENS.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.id.includes(searchQuery);
      const matchDistrict = districtFilter === 'All' || c.district === districtFilter;
      const matchRisk = riskFilter === 'All' || 
        (riskFilter === 'High' && c.riskScore > 60) ||
        (riskFilter === 'Moderate' && c.riskScore > 30 && c.riskScore <= 60) ||
        (riskFilter === 'Low' && c.riskScore <= 30);
      
      return matchSearch && matchDistrict && matchRisk;
    });
  }, [searchQuery, districtFilter, riskFilter]);

  const columns = [
    { 
      header: 'Citizen', 
      accessor: (c: Citizen) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-light flex items-center justify-center text-[10px] font-bold text-primary">
            {c.photo}
          </div>
          <div className="flex flex-col">
            <span className="font-bold">{c.name}</span>
            <span className="text-[10px] opacity-60"><AadhaarDisplay aadhaar={c.id} /></span>
          </div>
        </div>
      ) 
    },
    { header: 'District', accessor: 'district' as keyof Citizen, sortable: true },
    { header: 'Age', accessor: (c: Citizen) => calculateAge(c.dob), sortable: true },
    { 
      header: 'Weekly Usage', 
      accessor: (c: Citizen) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-16 bg-bg-surface-2 rounded-full overflow-hidden border border-border">
            <div 
              className={cn(
                "h-full", 
                c.history.length < 3 ? "bg-success" : c.history.length < 5 ? "bg-warning" : "bg-error"
              )} 
              style={{ width: `${(c.history.length / 6) * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-mono font-bold">{c.history.length}/6</span>
        </div>
      )
    },
    { 
      header: 'Risk', 
      accessor: (c: Citizen) => {
        const risk = c.riskScore > 60 ? 'HIGH' : c.riskScore > 30 ? 'MODERATE' : 'LOW';
        return (
          <div className="flex items-center gap-2">
            <div className={cn(
               "w-2 h-2 rounded-full",
               risk === 'HIGH' ? "bg-error" : risk === 'MODERATE' ? "bg-warning" : "bg-success"
            )} />
            <span className="text-xs font-bold">{c.riskScore}</span>
          </div>
        );
      },
      sortable: true
    },
    { 
      header: 'Status', 
      accessor: (c: Citizen) => (
        <span className={cn(
          "text-[8px] font-black uppercase px-2 py-0.5 rounded-full ring-1",
          c.riskScore > 80 ? "bg-error-bg text-error ring-error/20" : "bg-success-bg text-success ring-success/20"
        )}>
          {c.riskScore > 80 ? 'FLAGGED' : 'ACTIVE'}
        </span>
      )
    },
    { 
      header: 'Action', 
      accessor: (c: Citizen) => (
        <button 
          onClick={() => setSelectedCitizen(c)}
          className="flex items-center gap-1 text-[10px] font-bold text-primary hover:bg-primary-light px-3 py-1.5 rounded-lg transition-all"
        >
          VIEW PROFILE <ChevronRight size={14} />
        </button>
      ) 
    }
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-3xl font-black tracking-tight text-text-primary uppercase md:normal-case">Citizen Lookup</h1>
          <p className="text-text-secondary text-[11px] md:text-sm font-semibold md:font-normal">Monitor consumption patterns and behavioral risk scores</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted opacity-50" size={18} />
            <input 
              type="text" 
              placeholder="Name or Aadhaar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 h-11 md:h-12 bg-bg-surface border-2 border-border rounded-xl w-full md:w-64 focus:border-gold outline-none transition-all shadow-sm font-medium text-sm"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "h-11 md:h-12 px-3 md:px-4 rounded-xl border-2 transition-all flex items-center gap-2 text-[11px] font-black uppercase tracking-widest leading-none",
              showFilters ? "bg-primary text-white border-primary" : "bg-bg-surface border-border text-text-secondary active:scale-95"
            )}
          >
            <Filter size={18} />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <Card className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-bg-surface-2/30 border-2 border-border/50">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">District Region</label>
                <select 
                  value={districtFilter}
                  onChange={(e) => setDistrictFilter(e.target.value)}
                  className="w-full bg-bg-surface border-2 border-border p-2.5 rounded-xl text-sm font-bold outline-none focus:border-gold appearance-none"
                  style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%236B7280\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                >
                  <option>All Districts</option>
                  <option>Coimbatore</option>
                  <option>Chennai</option>
                  <option>Madurai</option>
                  <option>Trichy</option>
                  <option>Salem</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Usage Risk Category</label>
                <div className="flex gap-1.5 flex-wrap">
                  {['All', 'Low', 'Moderate', 'High'].map(r => (
                    <button 
                      key={r}
                      onClick={() => setRiskFilter(r)}
                      className={cn(
                        "px-3 py-2 rounded-lg border-2 text-[10px] font-black uppercase tracking-tighter transition-all flex-1",
                        riskFilter === r ? "bg-primary text-white border-primary" : "bg-bg-surface border-border text-text-muted hover:bg-bg-surface-2"
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Citizen Age Span</label>
                <div className="px-1 pt-2">
                  <input type="range" className="w-full h-1.5 bg-border rounded-lg appearance-none cursor-pointer accent-primary" min="21" max="80" />
                  <div className="flex justify-between mt-2 font-mono text-[10px] font-bold text-text-muted">
                    <span>21Y</span>
                    <span>50Y</span>
                    <span>80Y</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Responsive Result View */}
      <div className="md:hidden space-y-3 pb-20">
        {filteredCitizens.length === 0 ? (
           <div className="p-12 text-center text-text-muted space-y-3 opacity-50">
             <Search size={40} className="mx-auto" />
             <p className="text-sm font-bold uppercase tracking-widest">No Citizens Found</p>
           </div>
        ) : (
          filteredCitizens.map(citizen => {
            const risk = citizen.riskScore > 60 ? 'HIGH' : citizen.riskScore > 30 ? 'MODERATE' : 'LOW';
            return (
              <motion.div
                key={citizen.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedCitizen(citizen)}
              >
                <Card className="p-4 active:scale-[0.98] transition-all border-none shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-light flex items-center justify-center text-xl font-bold text-primary shrink-0">
                    {citizen.photo}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-text-primary text-sm truncate">{citizen.name}</h3>
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        risk === 'HIGH' ? "bg-error" : risk === 'MODERATE' ? "bg-warning" : "bg-success"
                      )} title={`Risk: ${citizen.riskScore}`} />
                    </div>
                    <div className="text-[10px] text-text-muted font-bold tracking-tight mt-0.5 truncate">
                       {citizen.district} • {calculateAge(citizen.dob)} Yrs • <span className="opacity-70 font-mono tracking-tighter italic">•••{citizen.id.slice(-4)}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                       <div className="h-1 w-full bg-border/20 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full",
                              citizen.history.length < 3 ? "bg-success" : citizen.history.length < 5 ? "bg-warning" : "bg-error"
                            )} 
                            style={{ width: `${(citizen.history.length / 6) * 100}%` }}
                          />
                       </div>
                       <span className="text-[9px] font-black text-text-muted shrink-0">{citizen.history.length}/6</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-text-muted opacity-30" />
                </Card>
              </motion.div>
            );
          })
        )}
      </div>

      <Card className="p-0 overflow-hidden hidden md:block">
        <DataTable data={filteredCitizens} columns={columns} />
      </Card>

      <AnimatePresence>
        {selectedCitizen && (
          <ProfileDrawer 
            citizen={selectedCitizen} 
            onClose={() => setSelectedCitizen(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};
