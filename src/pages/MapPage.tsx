import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, Users, ShoppingCart, UserX, 
  TrendingUp, ArrowRight, Activity, Clock,
  Maximize2, RotateCcw, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Card } from '../components/Card';
import { cn } from '../lib/utils';

// --- District Data ---

const DISTRICTS = [
  { id: 'chennai', name: 'Chennai', x: 200, y: 30, w: 50, h: 40, volume: 4500 },
  { id: 'coimbatore', name: 'Coimbatore', x: 30, y: 150, w: 70, h: 80, volume: 3200 },
  { id: 'madurai', name: 'Madurai', x: 120, y: 220, w: 60, h: 50, volume: 2800 },
  { id: 'trichy', name: 'Trichy', x: 140, y: 140, w: 50, h: 60, volume: 2100 },
  { id: 'salem', name: 'Salem', x: 100, y: 80, w: 60, h: 40, volume: 1800 },
  { id: 'tirunelveli', name: 'Tirunelveli', x: 100, y: 300, w: 50, h: 70, volume: 1500 },
  { id: 'vellore', name: 'Vellore', x: 140, y: 40, w: 50, h: 35, volume: 1200 },
  { id: 'erode', name: 'Erode', x: 50, y: 100, w: 40, h: 40, volume: 900 },
  { id: 'thanjavur', name: 'Thanjavur', x: 190, y: 180, w: 45, h: 35, volume: 750 },
  { id: 'dindigul', name: 'Dindigul', x: 80, y: 200, w: 35, h: 45, volume: 600 },
];

const getHeatColor = (volume: number) => {
  if (volume > 3000) return 'var(--error)';
  if (volume > 2000) return '#dc2626';
  if (volume > 1000) return '#f87171';
  if (volume > 500) return '#fca5a5';
  return '#fee2e2';
};

const getHeatColorDark = (volume: number) => {
  if (volume > 3000) return '#450a0a';
  if (volume > 2000) return '#7f1d1d';
  if (volume > 1000) return '#991b1b';
  if (volume > 500) return '#4a1515';
  return '#2d1515';
};

// --- Page ---

export const MapPage: React.FC = () => {
  const [selectedDistrict, setSelectedDistrict] = useState(DISTRICTS[1]); // Default Coimbatore
  const [hoveredDistrict, setHoveredDistrict] = useState<any | null>(null);
  const [timePeriod, setTimePeriod] = useState('This Week');
  const [metric, setMetric] = useState('Bottles Sold');

  const trendData = [
    { name: 'Mon', value: 450 },
    { name: 'Tue', value: 520 },
    { name: 'Wed', value: 380 },
    { name: 'Thu', value: 490 },
    { name: 'Fri', value: 650 },
    { name: 'Sat', value: 890 },
    { name: 'Sun', value: 720 },
  ];

  const shops = [
    { id: '1042', name: 'Gandhipuram Shop', transactions: 452, status: 'online' },
    { id: '1089', name: 'RS Puram Branch', transactions: 389, status: 'online' },
    { id: '1105', name: 'Town Hall Main', transactions: 215, status: 'online' },
    { id: '1192', name: 'Peelamedu Outlet', transactions: 512, status: 'offline' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">District Heat Map</h1>
          <p className="text-text-secondary text-sm">Real-time geographic distribution of consumption and risk</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-bg-surface border border-border rounded-xl p-1 flex gap-1">
            {['Today', 'This Week', 'This Month'].map(p => (
              <button 
                key={p}
                onClick={() => setTimePeriod(p)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                  timePeriod === p ? "bg-primary text-white" : "text-text-muted hover:bg-bg-surface-2"
                )}
              >
                {p}
              </button>
            ))}
          </div>
          <select 
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
            className="bg-bg-surface border border-border px-3 py-2 rounded-xl text-xs font-bold outline-none focus:border-primary"
          >
            <option>Bottles Sold</option>
            <option>Transactions</option>
            <option>Blocked Attempts</option>
            <option>Risk Citizens</option>
          </select>
          <button 
            onClick={() => setSelectedDistrict(DISTRICTS[1])}
            className="p-2 border border-border rounded-xl bg-bg-surface hover:bg-bg-surface-2 transition-all shadow-sm"
          >
            <RotateCcw size={18} className="text-primary" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Map Panel */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-0 overflow-hidden bg-bg-base relative min-h-[500px]">
             {/* Map SVG Container */}
             <div className="w-full h-full flex items-center justify-center p-8 bg-bg-surface-2/30 backdrop-blur-3xl">
                <svg 
                  viewBox="0 0 300 400" 
                  className="w-full max-w-sm h-auto drop-shadow-xl"
                  style={{ filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.1))' }}
                >
                  {/* Simplified District Shapes */}
                  {DISTRICTS.map(district => (
                    <g 
                      key={district.id}
                      onClick={() => setSelectedDistrict(district)}
                      onMouseEnter={() => setHoveredDistrict(district)}
                      onMouseLeave={() => setHoveredDistrict(null)}
                      className="cursor-pointer"
                    >
                      <motion.rect
                        x={district.x}
                        y={district.y}
                        width={district.w}
                        height={district.h}
                        rx={8}
                        animate={{ 
                          scale: hoveredDistrict?.id === district.id ? 1.05 : 1,
                          stroke: selectedDistrict.id === district.id ? 'var(--gold)' : 'rgba(255,255,255,0.1)',
                          strokeWidth: selectedDistrict.id === district.id ? 3 : 1
                        }}
                        fill={getHeatColor(district.volume)}
                        className="transition-colors dark:hidden"
                      />
                      <motion.rect
                        x={district.x}
                        y={district.y}
                        width={district.w}
                        height={district.h}
                        rx={8}
                        animate={{ 
                          scale: hoveredDistrict?.id === district.id ? 1.05 : 1,
                          stroke: selectedDistrict.id === district.id ? 'var(--gold)' : 'rgba(255,255,255,0.1)',
                          strokeWidth: selectedDistrict.id === district.id ? 3 : 1
                        }}
                        fill={getHeatColorDark(district.volume)}
                        className="transition-colors hidden dark:block"
                      />
                      <text 
                        x={district.x + district.w / 2} 
                        y={district.y + district.h / 2} 
                        textAnchor="middle" 
                        fontSize="6" 
                        fontWeight="bold"
                        className="fill-white pointer-events-none drop-shadow-sm font-sans"
                      >
                        {district.name}
                      </text>
                      <text 
                        x={district.x + district.w / 2} 
                        y={district.y + district.h / 2 + 8} 
                        textAnchor="middle" 
                        fontSize="4" 
                        fontWeight="black"
                        className="fill-white/80 pointer-events-none font-mono"
                      >
                        {district.volume}
                      </text>
                    </g>
                  ))}
                </svg>

                {/* Legend */}
                <div className="absolute bottom-6 left-6 space-y-2">
                  <div className="text-[9px] font-black uppercase tracking-widest text-text-muted">Heat Scale (Volume)</div>
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-24 rounded-full bg-gradient-to-r from-[#fee2e2] to-[#7f1d1d]" />
                    <span className="text-[8px] text-text-muted font-bold">500 - 5000+</span>
                  </div>
                </div>

                <div className="absolute top-6 right-6">
                   <div className="text-[10px] font-bold text-success flex items-center gap-1 bg-success-bg px-2 py-1 rounded-full border border-success/20">
                      <Clock size={10} /> Live Data Updates: 15m
                   </div>
                </div>
             </div>

             {/* Hover Tooltip Overlay */}
             <AnimatePresence>
                {hoveredDistrict && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute z-10 pointer-events-none"
                    style={{ left: hoveredDistrict.x + hoveredDistrict.w + 10, top: hoveredDistrict.y }}
                  >
                    <Card className="bg-bg-surface shadow-2xl p-3 border-primary/20 min-w-[140px]">
                      <div className="text-[10px] font-black text-primary uppercase">{hoveredDistrict.name}</div>
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between text-[9px]"><span>Volume:</span><b>{hoveredDistrict.volume}</b></div>
                        <div className="flex justify-between text-[9px]"><span>Shops:</span><b>12</b></div>
                        <div className="flex justify-between text-[9px]"><span>Risk Alert:</span><b className="text-error">High</b></div>
                      </div>
                    </Card>
                  </motion.div>
                )}
             </AnimatePresence>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="flex items-center gap-4 bg-bg-surface-2/50 border-dashed">
               <div className="p-3 bg-primary text-white rounded-xl">
                  <Activity size={20} />
               </div>
               <div>
                  <div className="text-xs font-bold opacity-60 uppercase">Peak Consumption Area</div>
                  <div className="text-lg font-black">{DISTRICTS[0].name} Metropolitan</div>
               </div>
            </Card>
            <Card className="flex items-center gap-4 bg-bg-surface-2/50 border-dashed">
               <div className="p-3 bg-gold text-primary rounded-xl">
                  <Maximize2 size={20} />
               </div>
               <div>
                  <div className="text-xs font-bold opacity-60 uppercase">System Focus</div>
                  <div className="text-lg font-black">Coimbatore Cluster</div>
               </div>
            </Card>
          </div>
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-gold border-2 overflow-hidden shadow-gold/10">
            <div className="p-6 bg-gold-light/20 border-b border-gold/10 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black tracking-tighter text-text-primary">{selectedDistrict.name}</h2>
                <div className="text-[10px] font-bold text-text-secondary uppercase">Regional Analysis Detail</div>
              </div>
              <div className="text-right">
                <div className="text-[8px] font-black text-text-muted uppercase">Selected Metric</div>
                <div className="text-xs font-bold text-primary">{metric}</div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Active Shops', value: '24', icon: MapPin },
                  { label: 'Today Sales', value: '1,240', icon: ShoppingCart },
                  { label: 'Bottles Week', value: selectedDistrict.volume.toLocaleString(), icon: Activity },
                  { label: 'Blocked Cases', value: '42', icon: UserX, color: 'text-error' },
                ].map((stat, i) => (
                  <div key={i} className="bg-bg-surface-2 p-3 rounded-xl space-y-1">
                    <div className="flex items-center gap-1 text-[8px] font-black text-text-muted uppercase tracking-tighter leading-none">
                      <stat.icon size={10} /> {stat.label}
                    </div>
                    <div className={cn("text-lg font-black font-mono leading-none", stat.color)}>{stat.value}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
                  <TrendingUp size={12} /> Consumption Trend (Last 7 Days)
                </h3>
                <div className="h-32 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="name" hide />
                      <Tooltip contentStyle={{ borderRadius: '12px' }} />
                      <Line type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={3} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted">Top Performing Shops in {selectedDistrict.name}</h3>
                  <button className="text-[9px] font-black text-primary hover:underline">VIEW ALL 18</button>
                </div>
                <div className="space-y-2">
                  {shops.map(shop => (
                    <div key={shop.id} className="flex items-center justify-between bg-bg-surface p-3 rounded-xl border border-border hover:bg-primary-light/10 transition-all group">
                       <div className="flex items-center gap-3">
                         <div className={cn(
                           "w-1.5 h-1.5 rounded-full",
                           shop.status === 'online' ? "bg-success" : "bg-error"
                         )} />
                         <div>
                           <div className="text-xs font-bold group-hover:text-primary transition-colors">{shop.name}</div>
                           <div className="text-[10px] font-mono text-text-muted">ID: TN-{selectedDistrict.id.substring(0, 2).toUpperCase()}-{shop.id}</div>
                         </div>
                       </div>
                       <div className="text-right">
                         <div className="text-[10px] font-black">{shop.transactions}</div>
                         <div className="text-[8px] font-bold text-text-muted uppercase">Today</div>
                       </div>
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-primary/20 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all">
                Download District Logistics Plan <ArrowRight size={16} />
              </button>
            </div>
          </Card>

          <div className="p-4 bg-error-bg border border-error/20 rounded-2xl flex gap-4 items-start">
             <AlertTriangle className="text-error shrink-0" size={20} />
             <div className="space-y-1">
               <div className="text-[10px] font-black text-error uppercase">Active Supply Alert</div>
               <p className="text-[10px] font-medium leading-tight opacity-80">Supply demand for {selectedDistrict.name} has exceeded threshold by 14% this week. Audit trigger pending for regional warehouse.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
