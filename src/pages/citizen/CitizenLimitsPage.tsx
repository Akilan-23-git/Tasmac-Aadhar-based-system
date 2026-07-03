import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  Info, 
  Save, 
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppContext } from '../../context/AppContext';

export const CitizenLimitsPage: React.FC = () => {
  const [weeklyLimit, setWeeklyLimit] = useState(4);
  const [usePersonalLimit, setUsePersonalLimit] = useState(true);
  const { addToast } = useAppContext();

  const handleSave = () => {
    addToast('success', 'வரம்பு சேமிக்கப்பட்டது / Limit Saved');
  };

  return (
    <div className="p-5 space-y-6">
      <div className="flex flex-col gap-1 px-1">
        <h2 className="text-xl font-black font-serif-tamil text-text-primary uppercase">உங்கள் வரம்பு</h2>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Self-Imposed Limits</p>
      </div>

      {/* Gov Limits Card */}
      <div className="bg-gold/5 border-2 border-gold/20 rounded-3xl p-5 flex gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gold/10 text-gold flex items-center justify-center shrink-0">
            <Shield size={24} />
        </div>
        <div>
            <h4 className="text-[11px] font-black text-gold uppercase tracking-widest mb-2">அரசு நிர்ணயித்த வரம்பு / Govt Rules</h4>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                    <div className="text-[10px] font-bold text-text-secondary">Daily (தினசரி)</div>
                    <div className="text-sm font-black text-text-primary">1 Bottle</div>
                </div>
                <div className="space-y-0.5">
                    <div className="text-[10px] font-bold text-text-secondary">Weekly (வாராந்திர)</div>
                    <div className="text-sm font-black text-text-primary">6 Bottles</div>
                </div>
            </div>
        </div>
      </div>

      {/* Personal Limits Engine */}
      <div className="bg-bg-surface border-2 border-border shadow-sm rounded-3xl overflow-hidden">
        <div className="p-5 border-b border-border bg-bg-surface-2/30 flex items-center justify-between">
            <h3 className="text-[11px] font-black text-text-primary uppercase tracking-widest">என் சொந்த வரம்பு / Personal</h3>
            <button 
                onClick={() => setUsePersonalLimit(!usePersonalLimit)}
                className={cn(
                    "w-12 h-6 rounded-full relative transition-colors duration-300",
                    usePersonalLimit ? "bg-success" : "bg-border"
                )}
            >
                <motion.div 
                    animate={{ x: usePersonalLimit ? 24 : 4 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm" 
                />
            </button>
        </div>

        <div className={cn("p-6 space-y-8 transition-all duration-300", !usePersonalLimit && "opacity-40 grayscale pointer-events-none")}>
            {/* Daily Limit */}
            <div className="space-y-4">
                <div className="flex justify-between items-end">
                    <label className="text-[11px] font-black text-text-muted uppercase tracking-widest">Daily Limit (தினசரி)</label>
                    <span className="text-primary font-black text-lg">1 bottle</span>
                </div>
                <div className="flex gap-2">
                    <button className="flex-1 h-12 bg-primary text-white rounded-xl border-2 border-primary font-black text-xs uppercase tracking-widest">
                        1 Bottle
                    </button>
                </div>
                <p className="text-[9px] font-bold text-text-muted italic leading-tight">
                   * Note: Government minimum is 1 bottle per day. Use self-exclusion to set to zero.
                </p>
            </div>

            {/* Weekly Limit */}
            <div className="space-y-6">
                <div className="flex justify-between items-end">
                    <label className="text-[11px] font-black text-text-muted uppercase tracking-widest">Weekly Max (வாராந்திர)</label>
                    <span className="text-primary font-black text-lg">{weeklyLimit} Bottles</span>
                </div>
                
                <div className="flex justify-between items-end px-2">
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                        <button 
                            key={num}
                            onClick={() => setWeeklyLimit(num)}
                            className="flex flex-col items-center gap-2 group"
                        >
                            <div className={cn(
                                "text-2xl transition-all duration-300 group-active:scale-125",
                                num <= weeklyLimit ? "opacity-100 scale-110 drop-shadow-md" : "opacity-20 scale-90 grayscale"
                            )}>
                                🍶
                            </div>
                            <div className={cn(
                                "w-1.5 h-1.5 rounded-full transition-all",
                                num === weeklyLimit ? "bg-primary scale-150" : "bg-border"
                            )} />
                        </button>
                    ))}
                </div>

                {weeklyLimit < 6 && (
                    <div className="bg-success/5 border border-success/10 p-4 rounded-2xl flex gap-3 text-success">
                        <TrendingDown size={20} className="shrink-0 mt-0.5" />
                        <p className="text-[10px] font-bold leading-relaxed">
                            நீங்கள் அரசு வரம்பை விட <strong>{6 - weeklyLimit}</strong> பாட்டில் குறைவாக வைத்துள்ளீர்கள். இது ஆரோக்கியத்திற்கு நல்லது!
                        </p>
                    </div>
                )}
            </div>
        </div>
      </div>

      <div className="bg-bg-surface-2 p-5 rounded-3xl border-2 border-border/40 text-center space-y-4">
        <Info size={24} className="text-info mx-auto" />
        <p className="text-[10px] font-bold text-text-secondary leading-relaxed px-4">
            TASMAC கடைகளில் உங்கள் ஆதார் மூலம் வாங்கும் போது இந்த வரம்புகள் தானாகவே பின்பற்றப்படும்.
        </p>
        <button 
            onClick={handleSave}
            className="w-full h-14 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-[3px] shadow-xl shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
            <Save size={20} /> விதியைச் சேமி / Save Rule
        </button>
      </div>

      <div className="pb-8 text-center">
        <p className="text-[9px] font-black text-text-muted uppercase tracking-[2px] opacity-40">
            TNPDS Authority Terminal — Privacy Protected
        </p>
      </div>
    </div>
  );
};
