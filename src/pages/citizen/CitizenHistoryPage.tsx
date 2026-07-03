import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  Calendar, 
  FileDown, 
  Search, 
  Filter,
  CheckCircle2,
  XCircle,
  QrCode
} from 'lucide-react';
import { cn } from '../../lib/utils';

export const CitizenHistoryPage: React.FC = () => {
  const [filter, setFilter] = useState('All');
  
  const history = [
    { id: '1', name: 'Brandy 750ml', shop: 'Gandhipuram Shop #1042', time: '18:32', date: '17 May 2026', emoji: '🥃', status: 'DISPENSED', txn: 'TN-XXXX001' },
    { id: '2', name: 'Whisky 180ml', shop: 'Cross Cut Road TASMAC', time: '14:20', date: '15 May 2026', emoji: '🥃', status: 'DISPENSED', txn: 'TN-XXXX002' },
    { id: '3', name: 'Beer 650ml', shop: 'Gandhipuram Shop #1042', time: '19:10', date: '12 May 2026', emoji: '🍺', status: 'DISPENSED', txn: 'TN-XXXX003' },
    { id: '4', name: 'Rum 750ml', shop: 'Ukkadam Junction TASMAC', time: '20:05', date: '08 May 2026', emoji: '🥃', status: 'DISPENSED', txn: 'TN-XXXX004' },
  ];

  return (
    <div className="p-5 space-y-6">
      <div className="flex flex-col gap-1 px-1">
        <h2 className="text-xl font-black font-serif-tamil text-text-primary uppercase">வாங்கிய வரலாறு</h2>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Purchase History</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar snap-x px-1">
        {['All', 'Weekly', 'Monthly', 'Yearly'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all snap-start whitespace-nowrap",
              filter === f ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-bg-surface border-2 border-border text-text-muted active:scale-95"
            )}
          >
            {f === 'All' ? 'அனைத்தும்' : f}
          </button>
        ))}
      </div>

      {/* Summary */}
      <div className="flex gap-2 px-1">
        <div className="bg-bg-surface-2 border border-border px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-tight flex items-center gap-1.5">
            <CheckCircle2 size={12} className="text-success" /> 4 Total
        </div>
        <div className="bg-bg-surface-2 border border-border px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-tight flex items-center gap-1.5">
            <Calendar size={12} className="text-primary" /> 6 Days Avg
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-6 relative before:absolute before:left-8 before:top-2 before:bottom-2 before:w-0.5 before:bg-border/60">
        {history.map((item, i) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative pl-16"
          >
            <div className="absolute left-6 top-3 w-4 h-4 rounded-full bg-bg-surface border-4 border-primary z-10" />
            
            <div className="bg-bg-surface border-2 border-border shadow-sm rounded-3xl p-5 active:scale-[0.98] transition-all relative overflow-hidden group">
                <div className="flex justify-between items-start mb-3">
                    <div className="space-y-0.5">
                        <div className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-none mb-1">{item.date}</div>
                        <h4 className="text-sm font-black text-text-primary uppercase tracking-tight">{item.name}</h4>
                    </div>
                    <div className="bg-success/10 text-success text-[7px] font-black px-2 py-0.5 rounded-full uppercase border border-success/20">
                        {item.status}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-bg-base border border-border flex items-center justify-center text-3xl">
                        {item.emoji}
                    </div>
                    <div className="flex-1 space-y-1">
                        <div className="text-[11px] font-bold text-text-secondary leading-tight">{item.shop}</div>
                        <div className="text-[9px] font-mono font-bold text-text-muted">TXN: {item.txn}</div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs font-black text-text-primary">{item.time}</div>
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border/50 flex justify-between items-center">
                    <button className="flex items-center gap-1.5 text-[9px] font-black text-primary uppercase tracking-widest">
                        <QrCode size={14} /> View Receipt
                    </button>
                    <ChevronRight size={16} className="text-text-muted group-hover:translate-x-1 transition-transform" />
                </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="pt-8 pb-4">
        <button className="w-full h-14 bg-bg-surface border-2 border-primary text-primary rounded-2xl font-black text-[11px] uppercase tracking-[3px] shadow-xl shadow-primary/5 active:scale-95 transition-all flex items-center justify-center gap-2">
           <FileDown size={18} /> வரலாறை பதிவிறக்கு / Download
        </button>
      </div>
    </div>
  );
};
