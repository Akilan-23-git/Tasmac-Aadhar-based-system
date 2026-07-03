import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldOff, 
  Info, 
  Lock, 
  ChevronRight, 
  Users,
  AlertCircle,
  X,
  CheckCircle2
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppContext } from '../../context/AppContext';

export const CitizenExclusionPage: React.FC = () => {
  const [isExcluded, setIsExcluded] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(30);
  const [showConfirm, setShowConfirm] = useState(false);
  const { addToast } = useAppContext();

  const handleRegister = () => {
    setIsExcluded(true);
    setShowConfirm(false);
    addToast('warning', 'தடை பதிவு செய்யப்பட்டது / Self-Exclusion Active');
  };

  return (
    <div className="p-5 space-y-6">
      <div className="flex flex-col gap-1 px-1">
        <h2 className="text-xl font-black font-serif-tamil text-text-primary uppercase">தடை பதிவு</h2>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Self-Exclusion Registry</p>
      </div>

      {isExcluded ? (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-error/5 border-4 border-error/20 rounded-[32px] p-8 text-center space-y-6 shadow-2xl shadow-error/10"
        >
            <div className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto ring-8 ring-error/5">
                <Lock size={40} />
            </div>
            <div className="space-y-2">
                <h3 className="text-xl font-black font-serif-tamil text-error uppercase">தடை செயல்பாட்டில் உள்ளது</h3>
                <p className="text-xs font-bold text-text-secondary leading-relaxed">
                    நீங்கள் தற்போது TASMAC கடைகளில் மது வாங்க முடியாது. உங்கள் முடிவு மதிக்கப்படுகிறது.
                </p>
            </div>
            <div className="bg-white/50 border border-error/10 p-5 rounded-2xl space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-error">
                    <span>மீதமுள்ள நாட்கள்</span>
                    <span>28 DAYS LEFT</span>
                </div>
                <div className="h-3 bg-error/10 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '85%' }}
                        className="h-full bg-error" 
                    />
                </div>
                <div className="text-[9px] font-bold text-text-muted uppercase">Ends: 15 June 2026</div>
            </div>
            <button 
                onClick={() => setIsExcluded(false)}
                className="text-[11px] font-black text-error/60 uppercase tracking-widest underline underline-offset-4"
            >
                தடையை ரத்து செய்க / Cancel Exclusion
            </button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Explanation Card */}
          <div className="bg-warning/5 border-2 border-warning/20 rounded-3xl p-5 flex gap-4">
            <div className="w-12 h-12 rounded-2xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
                <Info size={24} />
            </div>
            <div>
                <h4 className="text-[11px] font-black text-warning uppercase tracking-widest mb-1">நிச்சயமாக முடிவு செய்யுங்கள்</h4>
                <p className="text-[10px] font-bold text-text-secondary leading-relaxed">
                    இதை தேர்வு செய்தால், நீங்கள் TASMAC கடைகளில் வாங்க முடியாது. இது உங்கள் குடும்பத்திற்காக இருக்கலாம்.
                </p>
            </div>
          </div>

          {/* Duration Selector */}
          <div className="space-y-4">
            <h3 className="text-[12px] font-black text-text-primary uppercase tracking-widest px-1">தடை காலத்தை தேர்வு செய்க / Duration</h3>
            <div className="grid grid-cols-3 gap-3">
                {[30, 60, 90].map((d) => (
                    <button 
                        key={d}
                        onClick={() => setSelectedDuration(d)}
                        className={cn(
                            "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all active:scale-95",
                            selectedDuration === d 
                                ? "bg-primary border-primary text-white shadow-xl shadow-primary/20" 
                                : "bg-bg-surface border-border text-text-muted hover:border-gold/30"
                        )}
                    >
                        <span className="text-xl font-black">{d}</span>
                        <span className="text-[8px] font-black uppercase tracking-tighter">நாட்கள்</span>
                        <span className="text-[7px] font-bold uppercase tracking-widest opacity-60">Days</span>
                    </button>
                ))}
            </div>
          </div>

          <button 
            onClick={() => setShowConfirm(true)}
            className="w-full h-14 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-[3px] shadow-xl shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <ShieldOff size={20} /> பதிவு செய்க / Register
          </button>

          {/* Family Section */}
          <div className="pt-4 space-y-4">
            <div className="flex items-center gap-2 px-1">
                <div className="h-px bg-border flex-1" />
                <div className="text-[10px] font-black text-text-muted uppercase tracking-[4px]">OR / அல்லது</div>
                <div className="h-px bg-border flex-1" />
            </div>

            <div className="bg-bg-surface border-2 border-border/60 rounded-3xl p-6 space-y-4 text-center">
                <div className="w-16 h-16 bg-bg-surface-2 rounded-full flex items-center justify-center mx-auto text-primary/40">
                    <Users size={32} />
                </div>
                <div className="space-y-1">
                    <h4 className="text-[13px] font-black text-text-primary uppercase">குடும்பத்தினர் தடை</h4>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-tight">Family Member Exclusion</p>
                </div>
                <button className="w-full h-12 border-2 border-dashed border-border rounded-xl text-[10px] font-black text-text-muted uppercase tracking-widest hover:border-primary/40 hover:text-primary transition-all">
                    விண்ணப்பிக்கவும் / Apply Now
                </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Bottom Sheet */}
      <AnimatePresence>
        {showConfirm && (
          <>
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowConfirm(false)}
               className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm" 
            />
            <motion.div 
               initial={{ y: '100%' }}
               animate={{ y: 0 }}
               exit={{ y: '100%' }}
               transition={{ type: 'spring', damping: 25, stiffness: 100 }}
               className="fixed bottom-0 left-0 right-0 lg:left-1/2 lg:right-auto lg:w-[390px] lg:-translate-x-1/2 bg-bg-surface z-[101] rounded-t-[32px] p-8 pb-12 shadow-[0_-20px_40px_rgba(0,0,0,0.3)] space-y-8"
            >
                <div className="w-12 h-1.5 bg-border rounded-full mx-auto" />
                <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto">
                        <AlertCircle size={40} />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-black font-serif-tamil text-text-primary uppercase">நிச்சயமாக?</h2>
                        <p className="text-sm font-bold text-text-secondary leading-relaxed">
                            <span className="text-primary">{selectedDuration} நாட்களுக்கு</span> TASMAC வாங்குதல் நிறுத்தப்படும். இதை செயல்தவிர்க்க கடினமாக இருக்கும்.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <button 
                        onClick={handleRegister}
                        className="w-full h-14 bg-error text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-error/20 active:scale-95 transition-all"
                    >
                        ஆமாம், பதிவு செய்க / Yes, Register
                    </button>
                    <button 
                        onClick={() => setShowConfirm(false)}
                        className="w-full h-14 bg-bg-surface-2 text-text-primary rounded-2xl font-black text-sm uppercase tracking-widest active:scale-95 transition-all"
                    >
                        இல்லை, திரும்பு / Go Back
                    </button>
                </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
