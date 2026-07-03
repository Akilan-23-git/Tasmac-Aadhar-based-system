import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Calendar as CalendarIcon, Lock, ChevronLeft, 
  ChevronRight, AlertTriangle, Trash2, Info, X
} from 'lucide-react';
import { Card } from '../components/Card';
import { DRY_DAYS } from '../data/mockData';
import { cn } from '../lib/utils';

export const CalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 17)); // Default to May 2026
  const [dryDays, setDryDays] = useState(DRY_DAYS);
  const [showAddModal, setShowAddModal] = useState(false);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const isDryDay = (dateStr: string) => dryDays.some(d => d.date === dateStr);
  const getDryDayReason = (dateStr: string) => dryDays.find(d => d.date === dateStr)?.reason;

  const weekHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthDays = [];
  const totalDays = daysInMonth(year, month);
  const offset = firstDayOfMonth(year, month);

  for (let i = 0; i < offset; i++) monthDays.push(null);
  for (let i = 1; i <= totalDays; i++) monthDays.push(i);

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const upcomingDryDays = dryDays
    .filter(d => new Date(d.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const isTodayDry = isDryDay(todayStr);
  const isTomorrowDry = isDryDay(tomorrowStr);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dry Day Calendar</h1>
          <p className="text-text-secondary text-sm">Monitor and manage non-dispensing days across the state</p>
        </div>
      </div>

      <AnimatePresence>
        {isTodayDry && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="bg-error text-white p-3 rounded-xl flex items-center justify-center gap-3 font-bold text-sm shadow-lg shadow-error/20"
          >
            <Lock size={18} />
            🔒 DRY DAY — All dispensing is suspended today. Terminal locked.
          </motion.div>
        )}
        {!isTodayDry && isTomorrowDry && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="bg-warning text-white p-3 rounded-xl flex items-center justify-center gap-3 font-bold text-sm shadow-lg shadow-warning/20"
          >
            <AlertTriangle size={18} />
            ⚠ Tomorrow is a Dry Day ({getDryDayReason(tomorrowStr)}). Terminal will lock at midnight.
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Calendar Left */}
        <div className="lg:col-span-7">
          <Card className="p-0 overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between bg-bg-surface-2">
              <h2 className="font-bold text-lg">{monthName} {year}</h2>
              <div className="flex gap-2">
                <button onClick={handlePrevMonth} className="p-2 hover:bg-bg-surface rounded-lg transition-all border border-border">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={handleNextMonth} className="p-2 hover:bg-bg-surface rounded-lg transition-all border border-border">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 border-b border-border bg-bg-surface-2/30">
              {weekHeaders.map(day => (
                <div key={day} className="py-3 text-center text-[10px] font-black uppercase tracking-widest text-text-muted">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {monthDays.map((day, idx) => {
                if (day === null) return <div key={`empty-${idx}`} className="h-24 border-r border-b border-border bg-bg-surface-2/10" />;
                
                const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                const dry = isDryDay(dateStr);
                const isTodayDate = dateStr === todayStr;
                const reason = getDryDayReason(dateStr);

                return (
                  <div 
                    key={dateStr}
                    className={cn(
                      "h-24 border-r border-b border-border last:border-r-0 p-2 relative flex flex-col transition-all",
                      dry ? "bg-error/5" : "bg-bg-surface hover:bg-bg-surface-2/50",
                      isTodayDate && "ring-2 ring-gold ring-inset z-10"
                    )}
                  >
                    <span className={cn(
                      "text-sm font-bold",
                      dry ? "text-error" : isTodayDate ? "text-gold" : "text-text-primary"
                    )}>
                      {day}
                    </span>
                    {dry && (
                      <div className="mt-auto">
                        <div className="bg-error text-white text-[8px] font-bold px-1 py-0.5 rounded flex items-center gap-1 uppercase tracking-tighter">
                          <Lock size={8} /> Dry Day
                        </div>
                        <div className="text-[7px] text-error font-black mt-1 leading-none uppercase">{reason}</div>
                      </div>
                    )}
                    {isTodayDate && <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-gold rounded-full" />}
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid grid-cols-3 gap-4 mt-6">
            {[
              { label: 'Dry Days This Year', value: 14, icon: Lock, color: 'text-error' },
              { label: 'Days Operated', value: 124, icon: CalendarIcon, color: 'text-success' },
              { label: 'Revenue Days Left', value: 227, icon: Info, color: 'text-info' },
            ].map(stat => (
              <div key={stat.label} className="bg-bg-surface border border-border p-4 rounded-xl space-y-1 shadow-sm">
                <div className="text-[10px] font-black uppercase text-text-muted flex items-center gap-1">
                  <stat.icon size={10} /> {stat.label}
                </div>
                <div className={cn("text-2xl font-black font-mono", stat.color)}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Management Right */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
              <Plus size={14} className="text-primary" /> Management Actions
            </h3>
            <button 
              onClick={() => setShowAddModal(true)}
              className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Add Custom Dry Day
            </button>
            <button className="w-full py-3 bg-bg-surface-2 border border-border rounded-xl font-bold text-xs text-text-secondary hover:text-text-primary transition-all">
              Broadcast State Circular
            </button>
          </Card>

          <Card className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
              <CalendarIcon size={14} className="text-gold" /> Upcoming Dry Days
            </h3>
            <div className="space-y-3">
              {upcomingDryDays.map((d, i) => {
                const dateObj = new Date(d.date);
                const isVerySoon = d.date === tomorrowStr;
                
                return (
                  <div key={i} className="group relative flex items-center justify-between bg-bg-surface-2/50 border border-border p-3 rounded-xl hover:border-gold transition-all">
                    <div className="flex gap-3 items-center">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex flex-col items-center justify-center text-[10px] font-bold border",
                        isVerySoon ? "bg-error text-white border-error shadow-lg shadow-error/10" : "bg-bg-surface text-text-primary border-border"
                      )}>
                        <span>{dateObj.toLocaleString('default', { month: 'short' })}</span>
                        <span className="text-sm font-black leading-none">{dateObj.getDate()}</span>
                      </div>
                      <div>
                        <div className="font-bold text-xs">{d.reason}</div>
                        <div className="text-[10px] text-text-muted uppercase font-black">{dateObj.toLocaleDateString(undefined, { weekday: 'long' })}</div>
                      </div>
                    </div>
                    {isVerySoon ? (
                      <div className="text-[8px] font-black bg-error text-white px-2 py-0.5 rounded-full animate-pulse">TOMORROW</div>
                    ) : (
                      <div className="text-[10px] font-bold text-text-muted">+{Math.ceil((dateObj.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))} Days</div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="p-4 bg-primary-light border border-primary/20 rounded-2xl flex gap-4 items-start">
            <Info className="text-primary shrink-0" size={20} />
            <div className="space-y-1">
              <div className="text-[10px] font-black text-primary uppercase">Regional Policy Update</div>
              <p className="text-[10px] font-medium leading-tight opacity-80">Local authorities may declare regional dry days for local festivals. Check district directives daily at 09:00 AM.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-bg-surface border border-border rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-border bg-bg-surface-2 flex items-center justify-between">
                <h2 className="font-bold">Add Custom Dry Day</h2>
                <button onClick={() => setShowAddModal(false)}><X size={20} /></button>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-text-muted">Select Date</label>
                  <input type="date" className="w-full bg-bg-surface-2 border border-border p-3 rounded-xl outline-none focus:border-primary" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-text-muted">Reason / Occasion</label>
                  <input type="text" placeholder="e.g. Local Election" className="w-full bg-bg-surface-2 border border-border p-3 rounded-xl outline-none focus:border-primary" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-text-muted">Scope of Implementation</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['This Shop', 'District', 'State-wide'].map(s => (
                      <button key={s} className="py-2 text-[10px] font-bold border border-border rounded-lg hover:bg-primary hover:text-white transition-all">{s}</button>
                    ))}
                  </div>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg"
                >
                  Confirm & Broadcast
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
