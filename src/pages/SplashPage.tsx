import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Emblem, EMBLEM_URL } from '../components/Emblem';
import { cn } from '../lib/utils';

import { safeStorage } from '../utils/safeStorage';

export const SplashPage: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState(0);
  const [direction, setDirection] = useState(0); // 1 for forward, -1 for back
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const navigate = useNavigate();

  const screens = [0, 1, 2];
  const screenCount = screens.length;

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 0.625;
        if (next >= 100) {
          return 100;
        }
        return next;
      });
    }, 25);

    return () => clearInterval(interval);
  }, [currentScreen, isPaused]);

  const handleGetStarted = React.useCallback(() => {
    safeStorage.setItem('tnpds_onboarding_seen', 'true');
    navigate('/login');
  }, [navigate]);

  const handleNext = React.useCallback(() => {
    if (currentScreen < screenCount - 1) {
      setDirection(1);
      setCurrentScreen(prev => prev + 1);
      setProgress(0);
    } else {
      handleGetStarted();
    }
  }, [currentScreen, screenCount, handleGetStarted]);

  const handleBack = React.useCallback(() => {
    if (currentScreen > 0) {
      setDirection(-1);
      setCurrentScreen(prev => prev - 1);
      setProgress(0);
    }
  }, [currentScreen]);

  useEffect(() => {
    if (progress >= 100) {
      handleNext();
    }
  }, [progress, handleNext]);

  // Swipe logic
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    setIsPaused(false);
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext();
    }
    if (isRightSwipe) {
      handleBack();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[200] overflow-hidden bg-primary"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={() => setIsPaused(true)}
      onMouseUp={() => setIsPaused(false)}
    >
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-white/15 z-[210]">
        <motion.div 
          className="h-full bg-gold"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.1, ease: "linear" }}
        />
      </div>

      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={currentScreen}
          custom={direction}
          variants={{
            enter: (direction: number) => ({
              x: direction > 0 ? '100%' : '-100%',
              opacity: 1
            }),
            center: {
              x: 0,
              opacity: 1
            },
            exit: (direction: number) => ({
              x: direction < 0 ? '100%' : '-100%',
              opacity: 1
            })
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "tween", duration: 0.35, ease: "easeInOut" },
            opacity: { duration: 0.2 }
          }}
          className="absolute inset-0 flex flex-col"
        >
          {currentScreen === 0 && <BrandScreen />}
          {currentScreen === 1 && <FeaturesScreen onNext={handleNext} />}
          {currentScreen === 2 && <GetStartedScreen onGetStarted={handleGetStarted} />}
        </motion.div>
      </AnimatePresence>

      {/* Screen Indicators */}
      {currentScreen < 2 && (
        <div className="fixed bottom-10 left-0 right-0 flex justify-center gap-2 z-[210]">
          {screens.map((s) => (
            <div 
              key={s} 
              className={cn(
                "w-1.5 h-1.5 rounded-full transition-all duration-300",
                currentScreen === s ? "bg-white w-4" : "bg-white/30"
              )} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

const BrandScreen = () => (
  <div className="flex flex-col h-full">
    <div className="h-[45%] flex flex-col items-center justify-center pt-10">
      <div className="relative">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="absolute inset-0 bg-radial-[circle_at_center,_var(--tw-gradient-stops)] from-gold/40 to-transparent blur-2xl scale-150" 
        />
        <Emblem height={130} className="filter drop-shadow-[0_4px_24px_rgba(200,169,81,0.5)] z-10" onDark />
      </div>
      <motion.div 
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="w-[80px] h-0.5 bg-gold mt-6" 
      />
      <motion.h1 
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-white text-xl font-serif-tamil mt-3"
      >
        தமிழ்நாடு அரசு
      </motion.h1>
      <motion.p 
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-white/70 text-[11px] tracking-[3px] uppercase mt-1"
      >
        Government of Tamil Nadu
      </motion.p>
    </div>

    <motion.div 
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="h-[100px] bg-gold flex items-center justify-center relative overflow-hidden"
    >
      <div className="absolute opacity-30 h-20 w-auto">
        {/* Simple TN Outline Placeholder SVG */}
        <svg viewBox="0 0 100 120" className="h-full fill-primary">
          <path d="M50 0 L90 30 L100 80 L70 120 L20 110 L0 60 L10 20 Z" />
        </svg>
      </div>
      <span className="text-primary text-3xl font-black italic tracking-tighter relative z-10 font-sans">TASMAC</span>
    </motion.div>

    <div className="h-[25%] flex flex-col items-center justify-center space-y-2 mt-auto pb-20">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="text-center"
      >
        <h2 className="text-white text-base font-bold">TNPDS Liquor Control System</h2>
        <p className="text-white/80 text-[13px] font-serif-tamil">கட்டுப்பாடான மது விற்பனை முறை</p>
        <p className="text-white/40 text-[9px] tracking-[2px] mt-4 font-mono">Demo v1.0 | Not for official use</p>
      </motion.div>
    </div>
  </div>
);

const FeaturesScreen = ({ onNext }: { onNext: () => void }) => (
  <div className="flex flex-col h-full bg-gradient-to-b from-primary to-[#1a0500] p-6 pt-10">
    <div className="flex items-center gap-3 pb-4 border-b border-gold">
      <Emblem height={44} onDark />
      <span className="text-white font-black text-sm uppercase tracking-tight">TASMAC TNPDS</span>
    </div>

    <div className="flex-1 flex flex-col justify-center gap-4 py-8">
      <FeatureCard 
        delay={0.3}
        side="left"
        icon="🪪"
        title="Aadhaar Verified Purchase"
        body="Every transaction linked to your Aadhaar. Secure, transparent and tamper-proof."
      />
      <FeatureCard 
        delay={0.5}
        side="right"
        icon="📊"
        title="Smart Quota Control"
        body="Daily and weekly limits enforced automatically across all TASMAC shops statewide."
      />
      <FeatureCard 
        delay={0.7}
        side="left"
        icon="🏥"
        title="Welfare Integration"
        body="De-addiction referrals and self-exclusion built into every citizen transaction."
      />
    </div>

    <div className="h-[20%] flex items-center justify-center">
      <button 
        onClick={onNext}
        className="px-7 py-2.5 rounded-full border border-white text-white font-bold text-sm hover:bg-white/10 transition-colors uppercase tracking-widest"
      >
        Next →
      </button>
    </div>
  </div>
);

const FeatureCard = ({ delay, side, icon, title, body }: any) => (
  <motion.div
    initial={{ x: side === 'left' ? -50 : 50, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    transition={{ delay, duration: 0.4 }}
    className="bg-black/35 border border-gold/25 rounded-2xl p-5 flex gap-4 backdrop-blur-sm"
  >
    <div className="text-3xl">{icon}</div>
    <div className="space-y-1">
      <h3 className="text-white font-bold text-sm tracking-tight">{title}</h3>
      <p className="text-white/65 text-xs leading-relaxed font-medium">{body}</p>
    </div>
  </motion.div>
);

const GetStartedScreen = ({ onGetStarted }: { onGetStarted: () => void }) => {
  const [lang, setLang] = useState('en');
  
  return (
    <div className="flex flex-col h-full bg-primary p-6 text-center">
      <div className="h-[35%] flex flex-col items-center justify-center pt-10">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 150, damping: 12, duration: 0.6 }}
          className="relative w-40 h-40 rounded-full border-[3px] border-gold flex items-center justify-center shadow-[0_0_40px_rgba(200,169,81,0.35),_inset_0_0_30px_rgba(200,169,81,0.1)]"
        >
          <Emblem height={90} onDark />
        </motion.div>
      </div>

      <div className="h-[35%] flex flex-col items-center justify-center space-y-6">
        <div className="space-y-2">
          <h2 className="text-white text-2xl font-bold font-serif-tamil drop-shadow-lg">கட்டுப்பாடான தமிழ்நாடு</h2>
          <p className="text-white/70 text-sm font-medium tracking-tight">Controlled. Accountable. Transparent.</p>
        </div>
        
        <div className="w-[60px] h-px bg-gold" />

        <div className="flex flex-wrap justify-center gap-2">
          <StatPill icon="🏪" label="38,000+ Shops" />
          <StatPill icon="👥" label="7.2Cr Citizens" />
          <StatPill icon="📋" label="100% Tracked" />
        </div>
      </div>

      <div className="h-[30%] flex flex-col items-center justify-center space-y-6">
        <div className="bg-black/30 p-1 rounded-full flex gap-1 border border-white/10">
          <button 
            onClick={() => setLang('en')}
            className={cn(
              "px-6 py-1.5 rounded-full text-xs font-bold transition-all duration-200",
              lang === 'en' ? "bg-white text-primary" : "text-white/60"
            )}
          >
            English
          </button>
          <button 
            onClick={() => setLang('ta')}
            className={cn(
              "px-6 py-1.5 rounded-full text-xs font-bold transition-all duration-200 font-serif-tamil",
              lang === 'ta' ? "bg-white text-primary" : "text-white/60"
            )}
          >
            தமிழ்
          </button>
        </div>

        <button 
          onClick={onGetStarted}
          className="w-full h-14 bg-white text-primary rounded-full shadow-2xl flex items-center justify-between px-7 group active:scale-[0.98] transition-all"
        >
          <span className="font-extrabold text-base tracking-widest uppercase">Get Started</span>
          <div className="flex gap-1">
            <ArrowDot delay={0} />
            <ArrowDot delay={0.2} />
            <ArrowDot delay={0.4} />
          </div>
        </button>

        <p className="text-white/35 text-[9px] tracking-[1px] uppercase font-bold">Demo Project — Not an official government application</p>
      </div>
    </div>
  );
};

const StatPill = ({ icon, label }: any) => (
  <div className="bg-black/35 border border-gold/40 rounded-full px-3 py-1.5 flex items-center gap-1.5">
    <span className="text-xs">{icon}</span>
    <span className="text-[10px] font-black text-gold uppercase tracking-tighter">{label}</span>
  </div>
);

const ArrowDot = ({ delay }: { delay: number }) => (
  <motion.span 
    animate={{ opacity: [0, 1, 0] }}
    transition={{ repeat: Infinity, duration: 1, delay, ease: "easeInOut" }}
    className="text-primary font-black"
  >
    {">"}
  </motion.span>
);
