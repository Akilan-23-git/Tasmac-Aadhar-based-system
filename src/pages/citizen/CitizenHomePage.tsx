import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ShieldCheck, 
  Calendar, 
  ChevronRight, 
  History, 
  Lock, 
  QrCode, 
  PhoneCall, 
  Info,
  Clock,
  Bell
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

export const CitizenHomePage: React.FC = () => {
  const { user, triggerCitizenAutoNotifications } = useAppContext();
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  // Mock status data - in a real app this would come from the context/API
  const status: string = 'ELIGIBLE'; // ELIGIBLE, MAXED, EXCLUDED
  const weeklyUsed = 5; // Simulating a high usage to trigger Quota warning nicely!
  const weeklyLimit = 6;
  const riskScore = 75; // Simulating a higher risk score to show high-risk support cards and notices!

  useEffect(() => {
    setMounted(true);
    // Handle anchor scrolling
    if (window.location.hash === '#alerts') {
      const el = document.getElementById('alerts');
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    }

    if (triggerCitizenAutoNotifications) {
      triggerCitizenAutoNotifications(weeklyUsed, 0, riskScore);
    }
  }, [window.location.hash]);

  const getStatusConfig = () => {
    switch (status) {
      case 'ELIGIBLE':
        return {
          label: '✓ வாங்கலாம்',
          en: '✓ Can Purchase',
          color: 'text-success',
          bg: 'bg-success/5',
          border: 'border-success',
          shadow: 'shadow-success/20',
          chip: 'bg-success text-white'
        };
      case 'MAXED':
        return {
          label: '✗ வரம்பு முடிந்தது',
          en: '✗ Limit Reached',
          color: 'text-error',
          bg: 'bg-error/5',
          border: 'border-error',
          shadow: 'shadow-error/20',
          chip: 'bg-error text-white'
        };
      default:
        return {
          label: '🔒 தடை பதிவு',
          en: '🔒 Self-Excluded',
          color: 'text-text-muted',
          bg: 'bg-text-muted/5',
          border: 'border-text-muted',
          shadow: 'shadow-text-muted/20',
          chip: 'bg-text-muted text-white'
        };
    }
  };

  const config = getStatusConfig();
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (weeklyUsed / weeklyLimit) * circumference;

  return (
    <div className="p-5 space-y-5">
      {/* Welcome Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary to-primary-hover rounded-[20px] p-5 shadow-xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
        <div className="relative z-10 flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-white font-black font-serif-tamil text-lg leading-tight">வணக்கம், {user?.username || 'குடிமகன்'}!</h2>
            <div className="flex items-center gap-2">
                <span className="text-white/60 font-mono text-[10px]">9876 XXXX XX98</span>
                <div className="px-1.5 py-0.5 bg-gold/20 border border-gold/30 rounded text-gold text-[8px] font-black uppercase">✓ Verified</div>
            </div>
            <div className="text-white/50 text-[10px] font-bold uppercase tracking-widest pt-1 flex items-center gap-1.5">
                <Calendar size={10} /> 18 May 2026 | திங்கள்
            </div>
          </div>
          <div className="w-14 h-14 rounded-full border-4 border-gold/40 bg-white/10 flex items-center justify-center text-white text-xl font-black">
            {user?.username?.[0] || 'T'}
          </div>
        </div>
      </motion.div>

      {/* TODAY'S STATUS CARD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className={cn(
          "bg-bg-surface rounded-[24px] p-6 border-2 shadow-2xl relative overflow-hidden",
          config.border, config.shadow
        )}
      >
        <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", config.color.replace('text', 'bg'))} />
                <span className="text-[12px] font-black text-text-muted uppercase tracking-widest">இன்றைய நிலை / Today</span>
            </div>
            <div className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight", config.chip)}>
                {config.label}
            </div>
        </div>

        <div className="flex flex-col items-center justify-center py-4 relative">
            <svg className="w-48 h-48 -rotate-90">
                <circle
                    cx="96"
                    cy="96"
                    r={radius}
                    className="stroke-border fill-transparent"
                    strokeWidth="12"
                />
                <motion.circle
                    cx="96"
                    cy="96"
                    r={radius}
                    className={cn("fill-transparent", config.color.replace('text', 'stroke'))}
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="flex items-baseline gap-1">
                    <span className={cn("text-5xl font-black", config.color)}>{weeklyUsed}</span>
                    <span className="text-2xl text-text-muted font-bold">/</span>
                    <span className="text-2xl text-text-muted font-black">{weeklyLimit}</span>
                </div>
                <div className="text-center -mt-1">
                    <div className="text-[11px] font-black text-text-muted font-serif-tamil">இந்த வாரம்</div>
                    <div className="text-[10px] font-bold text-text-muted/60 uppercase tracking-widest">This Week</div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-6">
            <div className={cn("p-4 rounded-3xl", config.bg)}>
                <div className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">இன்று / Today</div>
                <div className={cn("text-xl font-black", config.color)}>0 / 1</div>
            </div>
            <div className="p-4 bg-bg-surface-2 rounded-3xl border border-border">
                <div className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">மீதம் / Left</div>
                <div className={cn("text-xl font-black", weeklyUsed < weeklyLimit ? "text-success" : "text-error")}>
                    {weeklyLimit - weeklyUsed} பாட்டில்
                </div>
            </div>
        </div>

        <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-center gap-2">
            {status === 'ELIGIBLE' ? (
                <>
                    <CheckCircle2 size={16} className="text-success" />
                    <span className="text-xs font-bold text-text-primary">இன்று வாங்க அனுமதி உண்டு / Eligible </span>
                </>
            ) : (
                <>
                    <Calendar size={16} className="text-error" />
                    <span className="text-xs font-bold text-text-primary">அடுத்து 21 மே முதல் வாங்கலாம்</span>
                </>
            )}
        </div>
      </motion.div>

      {/* RISK AWARENESS CARD */}
      {riskScore > 30 && (
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "p-5 rounded-3xl border-2 flex gap-4",
            riskScore > 70 ? "bg-error/5 border-error/20" : "bg-warning/5 border-warning/20"
          )}
        >
          <div className={cn(
            "w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center",
            riskScore > 70 ? "bg-error/10 text-error" : "bg-warning/10 text-warning"
          )}>
            {riskScore > 70 ? <AlertTriangle size={24} /> : <Info size={24} />}
          </div>
          <div className="space-y-2 flex-1">
            <div className="space-y-0.5">
                <h4 className="text-[13px] font-black text-text-primary uppercase tracking-tight">உங்கள் வாங்கும் முறை பற்றி</h4>
                <p className="text-[11px] font-bold text-text-secondary leading-tight">
                    {riskScore > 70 
                        ? "உங்கள் வாங்கும் அளவு அதிகமாக உள்ளது. உதவி தேவையா?"
                        : "நீங்கள் அடிக்கடி வாங்குகிறீர்கள். கொஞ்சம் குறைத்துக்கொள்ளுங்கள்."}
                </p>
            </div>
            {riskScore > 70 && (
                <button 
                  onClick={() => navigate('/citizen/help')}
                  className="w-full py-2 bg-error text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-error/20 active:scale-95 transition-all"
                >
                    உதவி பெறுங்கள் / Get Help
                </button>
            )}
          </div>
        </motion.div>
      )}

      {/* WEEKLY VISUAL */}
      <div className="bg-bg-surface border-2 border-border shadow-sm rounded-3xl p-5 space-y-4">
        <div className="flex justify-between items-center">
            <h3 className="text-sm font-black text-text-primary uppercase tracking-widest">இந்த வாரம் / Visuals</h3>
            <span className="text-[10px] font-black text-text-muted">7 DAYS</span>
        </div>
        
        <div className="flex justify-between items-end h-24 px-1 gap-2">
            {[
                { day: 'M', full: true },
                { day: 'T', full: true },
                { day: 'W', full: true },
                { day: 'T', full: false, today: true },
                { day: 'F', full: false },
                { day: 'S', full: false },
                { day: 'S', full: false },
            ].map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <div className={cn(
                        "w-full rounded-lg transition-all duration-700",
                        d.full ? "h-20 bg-gold" : "h-2 border-2 border-dashed border-border bg-transparent",
                        d.today && "ring-4 ring-primary/20 border-primary/40"
                    )} />
                    <div className="flex flex-col items-center">
                        <div className={cn("w-1.5 h-1.5 rounded-full mb-1", d.full ? "bg-gold" : "bg-border")} />
                        <span className={cn("text-[10px] font-black", d.today ? "text-primary" : "text-text-muted")}>{d.day}</span>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 snap-x px-1">
        {[
          { icon: History, label: 'வரலாறு', sub: 'History', path: '/citizen/history', color: 'text-primary' },
          { icon: Lock, label: 'பாதுகாப்பு', sub: 'Limits', path: '/citizen/limits', color: 'text-info' },
          { icon: QrCode, label: 'சரிபார்', sub: 'Verify', path: '/citizen/verify/demo', color: 'text-gold' },
          { icon: PhoneCall, label: 'உதவி', sub: 'Help', path: '/citizen/help', color: 'text-success' },
          { icon: ShieldCheck, label: 'தடை', sub: 'Exclusion', path: '/citizen/exclusion', color: 'text-warning' },
        ].map((action, i) => (
          <button 
            key={i}
            onClick={() => navigate(action.path)}
            className="flex-shrink-0 w-[90px] h-[90px] bg-bg-surface border-2 border-border/60 rounded-2xl flex flex-col items-center justify-center gap-1.5 snap-start active:scale-95 active:bg-bg-surface-2 transition-all shadow-sm"
          >
            <div className={cn("p-2 rounded-xl bg-bg-surface-2", action.color)}>
                <action.icon size={22} />
            </div>
            <div className="flex flex-col items-center -space-y-0.5">
                <span className="text-[10px] font-black text-text-primary tracking-tighter uppercase">{action.label}</span>
                <span className="text-[7px] font-bold text-text-muted tracking-widest uppercase">{action.sub}</span>
            </div>
          </button>
        ))}
      </div>

      {/* RECENT ACTIVITY */}
      <div className="bg-bg-surface border-2 border-border shadow-sm rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-border flex justify-between items-center bg-bg-surface-2/30">
            <h3 className="text-[11px] font-black text-text-primary uppercase tracking-widest flex items-center gap-2">
                <Clock size={14} className="text-primary" /> சமீபத்திய செயல் / Recent
            </h3>
            <button onClick={() => navigate('/citizen/history')} className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-1">
                View All <ChevronRight size={12} />
            </button>
        </div>
        <div className="divide-y divide-border/60">
            {[
                { name: 'Brandy 750ml', shop: 'Gandhipuram Shop #1042', time: '18:32', date: '17 May' },
                { name: 'Whisky 180ml', shop: 'Cross Cut Road TASMAC', time: '14:20', date: '15 May' },
                { name: 'Beer 650ml', shop: 'Gandhipuram Shop #1042', time: '19:10', date: '12 May' },
            ].map((item, i) => (
                <div key={i} className="p-4 flex items-center justify-between hover:bg-bg-surface-2/50 transition-all cursor-pointer">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-bg-base border border-border flex items-center justify-center text-xl">
                            {item.name.includes('Beer') ? '🍺' : '🥃'}
                        </div>
                        <div>
                            <div className="text-xs font-black text-text-primary leading-none uppercase">{item.name}</div>
                            <div className="text-[9px] font-bold text-text-muted mt-1 underline decoration-gold/30">{item.shop}</div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-[10px] font-black text-text-primary">{item.time}</div>
                        <div className="text-[9px] font-bold text-text-muted uppercase">{item.date}</div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* NOTIFICATION / ALERTS SECTION */}
      <div id="alerts" className="bg-bg-surface border-2 border-border shadow-sm rounded-3xl p-5 space-y-4">
        <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
                <Bell size={18} className="text-primary" />
                <h3 className="text-sm font-black text-text-primary uppercase tracking-widest">அறிவிப்புகள் / Alerts</h3>
            </div>
            <span className="bg-success/10 text-success text-[7px] font-black px-2 py-0.5 rounded uppercase">2 NEW</span>
        </div>

        <div className="space-y-3">
            <div className="bg-warning/5 border-2 border-warning/10 p-4 rounded-2xl flex gap-3">
                <div className="w-10 h-10 bg-warning/10 text-warning rounded-xl flex items-center justify-center shrink-0">
                    <Lock size={20} />
                </div>
                <div>
                    <h4 className="text-[11px] font-black text-text-primary uppercase">நாளை மது விடுமுறை நாள்</h4>
                    <p className="text-[10px] font-bold text-text-muted uppercase mt-0.5">Tomorrow is a Dry Day (Gandhi Jayanti)</p>
                </div>
            </div>

            <div className="bg-primary/5 border-2 border-primary/10 p-4 rounded-2xl flex gap-3">
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                    <AlertTriangle size={20} />
                </div>
                <div>
                    <h4 className="text-[11px] font-black text-text-primary uppercase">வாராந்திர வரம்பு எச்சரிக்கை</h4>
                    <p className="text-[10px] font-bold text-text-muted uppercase mt-0.5">Only 1 bottle left this week</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
