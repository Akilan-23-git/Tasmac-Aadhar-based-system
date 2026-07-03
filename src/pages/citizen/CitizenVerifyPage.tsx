import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  ShieldCheck, 
  ChevronRight, 
  XCircle, 
  Loader2,
  Calendar,
  Clock,
  Store
} from 'lucide-react';
import { cn } from '../../lib/utils';

import { EMBLEM_URL } from '../../components/Emblem';

export const CitizenVerifyPage: React.FC = () => {
  const { txnId } = useParams();
  const [loading, setLoading] = useState(true);
  const [valid, setValid] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate verification delay
    const timer = setTimeout(() => {
      setLoading(false);
      // In demo, treat 'invalid' txnId as invalid
      if (txnId === 'invalid') setValid(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [txnId]);

  return (
    <div className="h-full flex flex-col bg-bg-base p-6">
      <div className="flex flex-col items-center pt-8 mb-8">
        <img 
            src={EMBLEM_URL} 
            alt="TN Logo" 
            className="h-20 w-20 mb-3 drop-shadow-lg" 
        />
        <h1 className="text-sm font-black text-primary tracking-[3px] uppercase">TASMAC TNPDS</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center -mt-12">
        {loading ? (
          <div className="flex flex-col items-center gap-6">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="text-primary"
            >
              <Loader2 size={64} strokeWidth={3} />
            </motion.div>
            <div className="text-center space-y-2">
                <h2 className="text-xl font-black font-serif-tamil text-text-primary uppercase tracking-tight">சரிபார்க்கிறோம்...</h2>
                <div className="text-[10px] font-black text-text-muted uppercase tracking-[3px]">Verifying Transaction</div>
                <div className="flex justify-center gap-1 mt-2">
                   {[0, 1, 2].map(i => (
                     <motion.div 
                        key={i}
                        animate={{ opacity: [0.2, 1, 0.2] }}
                        transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                        className="w-1.5 h-1.5 bg-primary rounded-full" 
                     />
                   ))}
                </div>
            </div>
          </div>
        ) : valid ? (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full space-y-8"
          >
            <div className="flex flex-col items-center text-center space-y-4">
                <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.2 }}
                    className="w-24 h-24 bg-success text-white rounded-full flex items-center justify-center shadow-xl shadow-success/20"
                >
                    <CheckCircle2 size={56} strokeWidth={2.5} />
                </motion.div>
                <div className="space-y-1">
                    <h2 className="text-2xl font-black font-serif-tamil text-success uppercase">நிஜமான பரிவர்த்தனை</h2>
                    <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Authentic Transaction ✓</p>
                </div>
            </div>

            <div className="bg-bg-surface border-2 border-border/60 rounded-3xl p-6 shadow-sm space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3">
                   <div className="bg-success/10 text-success text-[7px] font-black px-2 py-0.5 rounded-full uppercase border border-success/20">VALID</div>
                </div>
                
                <div className="space-y-4">
                    <div className="space-y-1">
                        <div className="text-[9px] font-black text-text-muted uppercase tracking-widest leading-none">Transaction ID</div>
                        <div className="text-xs font-mono font-black text-text-primary uppercase tracking-tight">{txnId === 'demo' ? 'TN-CB-1042-9981' : txnId}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 pt-2">
                        <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-[9px] font-black text-text-muted uppercase">
                                <Calendar size={10} /> Date
                            </div>
                            <div className="text-xs font-black text-text-primary">18 May 2026</div>
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-[9px] font-black text-text-muted uppercase">
                                <Clock size={10} /> Time
                            </div>
                            <div className="text-xs font-black text-text-primary">14:32:01</div>
                        </div>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-border/40">
                         <div className="flex items-center gap-1.5 text-[9px] font-black text-text-muted uppercase">
                            <Store size={10} /> Outlet
                        </div>
                        <div className="text-xs font-black text-text-primary uppercase">Gandhipuram Shop #1042</div>
                    </div>
                </div>

                <div className="bg-bg-surface-2 p-4 rounded-2xl flex gap-3 text-success">
                    <ShieldCheck size={20} className="shrink-0" />
                    <p className="text-[10px] font-bold leading-relaxed">
                        TNPDS பதிவேட்டில் பதிவு செய்யப்பட்டது. மாற்ற முடியாது.<br />
                        <span className="opacity-60 text-[9px]">Recorded in TNPDS Ledger. Immutable.</span>
                    </p>
                </div>
            </div>

            <button 
                onClick={() => navigate('/citizen/login')}
                className="w-full h-14 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2 group"
            >
                உங்கள் கணக்கை பாருங்கள் / View Acc <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center text-center space-y-6"
          >
            <div className="w-24 h-24 bg-error text-white rounded-full flex items-center justify-center shadow-xl shadow-error/20">
                <XCircle size={56} strokeWidth={2.5} />
            </div>
            <div className="space-y-2">
                <h2 className="text-2xl font-black font-serif-tamil text-error uppercase">செல்லுபடியாகாது</h2>
                <p className="text-sm font-bold text-text-secondary leading-relaxed">
                    இந்த QR குறியீடு கண்டுபிடிக்கவில்லை. இது போலியாக இருக்கலாம்.<br />
                    <span className="text-text-muted italic text-xs uppercase tracking-tighter">This QR code was not found in our records.</span>
                </p>
            </div>
            <button 
                onClick={() => navigate('/citizen/login')}
                className="w-full h-14 border-2 border-border text-text-primary rounded-2xl font-black text-sm uppercase tracking-widest active:scale-95 transition-all"
            >
                முகப்பு பக்கம் / Go Back Home
            </button>
          </motion.div>
        )}
      </div>

      <div className="py-6 text-center opacity-40">
        <p className="text-[10px] font-black text-text-muted uppercase tracking-[3px]">Authority Verification engine v1.2</p>
      </div>
    </div>
  );
};
