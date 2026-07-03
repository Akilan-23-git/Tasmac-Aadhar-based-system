import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone, 
  ChevronDown, 
  HelpCircle, 
  MapPin, 
  ExternalLink,
  MessageSquare,
  Droplets,
  Heart,
  Calendar,
  Info
} from 'lucide-react';
import { cn } from '../../lib/utils';

const FAQ_ITEMS = [
  { 
    q: "என் மீதமுள்ள பாட்டில் எத்தனை?", 
    en: "How many bottles remaining?",
    a: "முகப்பு பக்கத்தில் பெரிய வட்டத்தில் காணலாம். அது உங்கள் வாராந்திர வரம்பைக் குறிக்கும்.",
    ae: "See the large circle on the home page. It represents your weekly limit."
  },
  { 
    q: "வரம்பு எப்போது மீட்டமைக்கப்படும்?", 
    en: "When does limit reset?",
    a: "ஒவ்வொரு திங்கட்கிழமை காலை 12:00 மணிக்கு உங்கள் வாராந்திர வரம்பு தானாகவே மீட்டமைக்கப்படும்.",
    ae: "Every Monday at 12:00 AM your weekly limit resets automatically."
  },
  { 
    q: "வரலாற்றை எப்படி பதிவிறக்குவது?", 
    en: "How to download history?",
    a: "வரலாறு பக்கத்தில் உள்ள 'பதிவிறக்கு' பொத்தானை அழுத்தினால் உங்கள் அனைத்து வாங்குதல்களும் CSV கோப்பாக வரும்.",
    ae: "Pressing the 'Download' button on the History page exports all purchases as a CSV file."
  },
];

export const CitizenHelpPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="p-5 space-y-8">
      {/* Hero Banner */}
      <div className="bg-primary rounded-[24px] p-6 text-white overflow-hidden relative shadow-2xl">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl opacity-50" />
        <div className="relative z-10 space-y-6">
            <div className="space-y-1">
                <h2 className="text-2xl font-black font-serif-tamil leading-tight">உதவி தேவையா?</h2>
                <div className="text-[10px] font-black uppercase tracking-[3px] opacity-70">Support & Welfare</div>
            </div>
            
            <div className="bg-white/10 border border-white/20 p-4 rounded-2xl space-y-3">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gold text-primary flex items-center justify-center">
                        <Phone size={18} />
                    </div>
                    <div>
                        <div className="text-[9px] font-black uppercase tracking-widest text-white/70">TASMAC Helpline</div>
                        <div className="text-lg font-black font-mono">1800-425-1042</div>
                    </div>
                </div>
                <button 
                  onClick={() => window.location.href = 'tel:18004251042'}
                  className="w-full py-3 bg-white text-primary rounded-xl text-[11px] font-black uppercase tracking-widest active:scale-95 transition-all"
                >
                    அழைக்கவும் / Call Now
                </button>
            </div>
            
            <div className="text-[9px] font-bold text-white/60 leading-tight">
                இலவசம் | 24/7 | தமிழ் மற்றும் ஆங்கிலத்தில்<br />
                Free | 24/7 | Available in Tamil & English
            </div>
        </div>
      </div>

      {/* FAQ Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
            <HelpCircle size={20} className="text-primary" />
            <h3 className="text-[13px] font-black text-text-primary uppercase tracking-[2px]">பொதுவான கேள்விகள் / FAQ</h3>
        </div>
        <div className="space-y-3">
            {FAQ_ITEMS.map((item, i) => (
                <div key={i} className="bg-bg-surface border-2 border-border shadow-sm rounded-2xl overflow-hidden">
                    <button 
                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full p-4 flex justify-between items-center text-left"
                    >
                        <div className="space-y-1">
                            <div className="text-[13px] font-black text-text-primary font-serif-tamil">{item.q}</div>
                            <div className="text-[9px] font-bold text-text-muted uppercase tracking-tight">{item.en}</div>
                        </div>
                        <motion.div 
                            animate={{ rotate: openFaq === i ? 180 : 0 }}
                            className="bg-bg-surface-2 p-1 rounded-full text-text-muted"
                        >
                            <ChevronDown size={18} />
                        </motion.div>
                    </button>
                    <AnimatePresence>
                        {openFaq === i && (
                            <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="p-4 pt-0 border-t border-border/50 bg-bg-surface-2/30 space-y-3">
                                    <p className="text-xs font-bold text-text-secondary leading-relaxed font-serif-tamil">{item.a}</p>
                                    <p className="text-[10px] font-medium text-text-muted italic">{item.ae}</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            ))}
        </div>
      </section>

      {/* Center Cards */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
            <MapPin size={20} className="text-primary" />
            <h3 className="text-[13px] font-black text-text-primary uppercase tracking-[2px]">உதவி மையங்கள் / Centers</h3>
        </div>
        <div className="space-y-4">
            <div className="bg-bg-surface border-2 border-border rounded-[24px] p-5 space-y-4 shadow-sm">
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <h4 className="text-sm font-black text-text-primary uppercase leading-tight font-serif-tamil">கோவை மது போதை மீட்பு மையம்</h4>
                        <div className="text-[10px] font-bold text-text-muted uppercase">Coimbatore De-addiction Center</div>
                    </div>
                    <div className="bg-success-bg text-success text-[8px] font-black px-2 py-1 rounded uppercase">OPEN NOW</div>
                </div>
                <div className="space-y-2">
                    <div className="flex gap-2 text-xs font-bold text-text-secondary">
                        <MapPin size={14} className="shrink-0 text-primary" /> 
                        42, Avinashi Road, Coimbatore
                    </div>
                    <div className="flex gap-2 text-xs font-bold text-text-secondary">
                        <Calendar size={14} className="shrink-0 text-primary" /> 
                        Mon – Sat: 9 AM – 5 PM
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <button className="h-12 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                        <Phone size={14} /> CALL
                    </button>
                    <button className="h-12 border-2 border-border rounded-xl text-[10px] font-black text-text-primary uppercase tracking-widest flex items-center justify-center gap-2">
                        <ExternalLink size={14} /> MAPS
                    </button>
                </div>
            </div>
        </div>
      </section>

      {/* Tips */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
            <Heart size={20} className="text-primary" />
            <h3 className="text-[13px] font-black text-text-primary uppercase tracking-[2px]">நல வாழ்வு குறிப்பு / Tips</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
            {[
                { icon: Droplets, t: 'தண்ணீர் குடிக்கவும்', e: 'Drink Water', bg: 'bg-info/5', c: 'text-info' },
                { icon: Heart, t: 'நடைபயிற்சி செய்க', e: 'Daily Walk', bg: 'bg-primary/5', c: 'text-primary' },
                { icon: MessageSquare, t: 'உறவினரிடம் பேசுக', e: 'Talk to family', bg: 'bg-success/5', c: 'text-success' },
                { icon: Info, t: 'ஓய்வு எடுங்கள்', e: 'Rest well', bg: 'bg-warning/5', c: 'text-warning' },
            ].map((tip, i) => (
                <div key={i} className={cn("p-4 rounded-[20px] border-2 border-transparent space-y-3", tip.bg)}>
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", tip.bg.replace('/5', '/10'), tip.c)}>
                        <tip.icon size={22} />
                    </div>
                    <div className="space-y-0.5">
                        <div className="text-[11px] font-black text-text-primary font-serif-tamil leading-tight">{tip.t}</div>
                        <div className="text-[8px] font-bold text-text-muted uppercase tracking-tight">{tip.e}</div>
                    </div>
                </div>
            ))}
        </div>
      </section>

      {/* Footer info */}
      <div className="bg-bg-surface-2 p-6 rounded-3xl space-y-4 text-center">
         <div className="text-[11px] font-black text-text-muted uppercase tracking-widest">TNPDS Welfare Project</div>
         <p className="text-[10px] font-bold text-text-muted/60 leading-relaxed italic">
            "இந்த மொபைல் செயலி உங்கள் நல்வாழ்விற்காக உருவாக்கப்பட்டது. மது அருந்துவது ஆரோக்கியத்திற்கு தீங்கு விளைவிக்கும்."
         </p>
      </div>
      <div className="h-4" />
    </div>
  );
};
