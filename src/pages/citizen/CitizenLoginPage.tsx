import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { UserRole } from '../../types';
import { cn } from '../../lib/utils';
import { ChevronRight, Phone, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';

import { EMBLEM_URL } from '../../components/Emblem';

const DEMO_CITIZENS = [
  { name: 'Murugan', aadhaar: '9876 1234 5678', status: 'Eligible' },
  { name: 'Selvapandi', aadhaar: '1122 3344 5566', status: 'Maxed' },
  { name: 'Priya', aadhaar: '9988 7766 5544', status: 'Moderate' },
];

// Splash Image URLs from user attachments
const BANNER_IMAGE = "/input_file_0.png";
const SECOND_IMAGE = "/input_file_1.png";

type SplashStage = 'LOADING_BANNER' | 'LOADING_OFFICIAL' | 'LOGIN_PORTAL';

interface CitizenLoginPageProps {
  forceSplash?: boolean;
}

export const CitizenLoginPage: React.FC<CitizenLoginPageProps> = ({ forceSplash = true }) => {
  const [stage, setStage] = useState<SplashStage>(forceSplash ? 'LOADING_BANNER' : 'LOGIN_PORTAL');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [step, setStep] = useState(1);
  const [aadhaar, setAadhaar] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const { login } = useAppContext();
  const navigate = useNavigate();
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  // Splash sequence timers
  useEffect(() => {
    // Stage 1: 8 seconds
    const stage1Duration = 8000;
    const stage1Timer = setTimeout(() => {
      setStage('LOADING_OFFICIAL');
      setLoadingProgress(0);
    }, stage1Duration);

    // Progress bar for stage 1
    const intervalTime = stage1Duration / 100;
    progressInterval.current = setInterval(() => {
      setLoadingProgress(prev => (prev < 100 ? prev + 1 : 100));
    }, intervalTime);

    // Stage 2: 5 seconds after stage 1
    const stage2Timer = setTimeout(() => {
      setStage('LOGIN_PORTAL');
      if (progressInterval.current) clearInterval(progressInterval.current);
    }, stage1Duration + 5000);

    return () => {
      clearTimeout(stage1Timer);
      clearTimeout(stage2Timer);
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, []);

  useEffect(() => {
    let interval: any;
    if (stage === 'LOGIN_PORTAL' && step === 2 && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer, stage]);

  const formatAadhaar = (val: string) => {
    const digits = val.replace(/\D/g, '').substring(0, 12);
    let formatted = '';
    for (let i = 0; i < digits.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += ' ';
        formatted += digits[i];
    }
    return formatted;
  };

  const handleAadhaarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatAadhaar(e.target.value);
    setAadhaar(formatted);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value[0];
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleLogin = async () => {
    const selectedDemo = DEMO_CITIZENS.find(c => c.aadhaar.replace(/\s/g, '') === aadhaar.replace(/\s/g, '')) || DEMO_CITIZENS[0];
    await login(selectedDemo.name, UserRole.CITIZEN, selectedDemo.aadhaar);
    navigate('/citizen/home');
  };

  if (stage === 'LOADING_BANNER') {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-white">
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl px-6"
        >
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100">
                <img 
                    src={BANNER_IMAGE} 
                    alt="TN Govt Banner" 
                    className="w-full h-auto object-contain" 
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://tn.gov.in/sites/default/files/banner_image.jpg'; // Example fallback
                    }}
                />
            </div>
        </motion.div>
        
        <div className="w-full max-w-sm px-8 mt-12 space-y-6">
            <div className="relative h-2 w-full bg-blue-50 rounded-full overflow-hidden border border-blue-100">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${loadingProgress}%` }}
                    className="h-full bg-gradient-to-r from-[#0055A4] to-[#0081C4] shadow-[0_0_10px_rgba(0,85,164,0.3)]" 
                />
            </div>
            <div className="flex flex-col items-center gap-3">
                <div className="flex items-center gap-3 text-[#0055A4]">
                    <Loader2 size={24} className="animate-spin" />
                    <span className="text-xs font-black uppercase tracking-[4px]">Initializing</span>
                </div>
                <div className="text-[12px] font-black text-gray-400 font-serif-tamil text-center leading-relaxed">
                    தமிழ்நாடு அரசு - மின்-அளுமைத் துறை<br/>
                    <span className="text-[10px] opacity-60 tracking-widest uppercase">Safe & Secure Portal</span>
                </div>
            </div>
        </div>
      </div>
    );
  }

  if (stage === 'LOADING_OFFICIAL') {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#F8FAFC] p-6 text-center">
        <motion.div 
            initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative"
        >
            <div className="absolute inset-0 bg-[#0055A4]/10 rounded-full blur-3xl animate-pulse" />
            <img 
                src={SECOND_IMAGE} 
                alt="Official Photo" 
                className="relative w-64 h-64 md:w-80 md:h-80 object-cover rounded-full border-8 border-white shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)]" 
            />
        </motion.div>
        
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-10 max-w-md"
        >
             <h2 className="text-3xl font-black text-[#0055A4] font-serif-tamil leading-tight mb-2">
                வெற்றிப் பேரணியில் தமிழ்நாடு
             </h2>
             <div className="h-0.5 w-24 bg-gold mx-auto mb-4" />
             <p className="text-sm font-black text-gray-500 uppercase tracking-[0.2em] px-4">
                Tamil Nadu on the road to success
             </p>
        </motion.div>

        <div className="fixed bottom-12 left-0 right-0 flex justify-center">
            <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                    <motion.div 
                        key={i}
                        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }}
                        transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
                        className="w-2.5 h-2.5 rounded-full bg-[#0055A4]"
                    />
                ))}
            </div>
        </div>
      </div>
    );
  }

  const progressDots = Array.from({ length: 12 }).map((_, i) => (
    <div 
        key={i} 
        className={cn(
            "w-2 h-2 rounded-full transition-all duration-300",
            aadhaar.replace(/\s/g, '').length > i ? "bg-gold scale-110 shadow-[0_0_8px_rgba(200,169,81,0.5)]" : "bg-border"
        )} 
    />
  ));

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-[#0055A4] to-[#003B75]">
      {/* Top Section */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-8 text-white">
        <motion.img 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          src={EMBLEM_URL} 
          alt="TN Logo" 
          className="h-28 w-28 mb-6 drop-shadow-2xl" 
        />
        <motion.h1 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-4xl font-black font-serif-tamil tracking-tight mb-2"
        >
          வணக்கம்!
        </motion.h1>
        <motion.p 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-white/80 text-base font-bold"
        >
          தமிழ்நாடு அரசு - TASMAC<br />
          <span className="text-[11px] uppercase tracking-[4px] font-black opacity-60">Government of Tamil Nadu</span>
        </motion.p>
      </div>

      {/* Bottom Card */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 100 }}
        className="bg-white rounded-t-[40px] p-8 pb-12 shadow-[0_-24px_48px_rgba(0,0,0,0.15)] ring-1 ring-black/5"
      >
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div 
               key="step1"
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="space-y-8"
            >
              <div className="space-y-1">
                <label className="block text-[#0055A4] font-black font-serif-tamil text-xl leading-tight uppercase">
                    உங்கள் ஆதார் எண்
                </label>
                <label className="block text-text-muted text-[11px] font-black uppercase tracking-widest opacity-60">
                    Aadhaar Number (12 Digits)
                </label>
              </div>

              <div className="space-y-6">
                <div className="relative">
                    <input 
                        type="text"
                        inputMode="numeric"
                        placeholder="XXXX XXXX XXXX"
                        value={aadhaar}
                        onChange={handleAadhaarChange}
                        className="w-full h-18 bg-gray-50 border-2 border-gray-200 rounded-2xl text-2xl font-mono text-center font-black focus:border-[#0055A4] focus:ring-8 focus:ring-[#0055A4]/5 outline-none transition-all tracking-widest placeholder:opacity-20 text-gray-800"
                    />
                    <div className="flex justify-center gap-1.5 mt-4">
                        {progressDots}
                    </div>
                </div>

                <button 
                  disabled={aadhaar.replace(/\s/g, '').length !== 12}
                  onClick={() => setStep(2)}
                  className="w-full h-16 bg-[#16a34a] text-white rounded-2xl font-black text-base uppercase tracking-widest disabled:bg-gray-200 disabled:text-gray-400 shadow-xl shadow-green-600/20 active:scale-95 transition-all flex items-center justify-center gap-3 group"
                >
                  தொடர்க / Continue <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <div className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4 text-center">தேர்வு செய்க / Demo Citizens:</div>
                <div className="flex flex-wrap justify-center gap-2">
                    {DEMO_CITIZENS.map(c => (
                        <button 
                            key={c.aadhaar}
                            onClick={() => setAadhaar(c.aadhaar)}
                            className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[10px] font-black uppercase tracking-tight hover:border-[#0055A4] hover:text-[#0055A4] transition-all active:scale-95 text-gray-600"
                        >
                            {c.name}
                        </button>
                    ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
               key="step2"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: 20 }}
               className="space-y-8"
            >
              <button 
                onClick={() => setStep(1)}
                className="flex items-center gap-2 text-[#0055A4] font-black text-[11px] uppercase tracking-widest hover:translate-x-[-4px] transition-transform"
              >
                <ArrowLeft size={16} /> மாற்று / Change
              </button>

              <div className="space-y-2">
                <h3 className="text-2xl font-black font-serif-tamil text-gray-800 uppercase">OTP சரிபார்க்கவும்</h3>
                <div className="flex items-center justify-between bg-blue-50 border border-blue-100 p-4 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#0055A4]/10 flex items-center justify-center text-[#0055A4]">
                            <Phone size={24} />
                        </div>
                        <div className="space-y-0.5">
                            <div className="text-[11px] font-black text-blue-600 uppercase tracking-widest">Aadhaar Linked Phone</div>
                            <div className="text-sm font-mono font-bold text-gray-800">**** 6789</div>
                        </div>
                    </div>
                    <div className="bg-[#16a34a] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase">Sent ✓</div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex justify-between gap-2 px-1">
                    {otp.map((digit, i) => (
                        <input 
                            key={i}
                            id={`otp-${i}`}
                            type="text"
                            inputMode="numeric"
                            value={digit}
                            onChange={(e) => handleOtpChange(i, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(i, e)}
                            className="w-full h-16 bg-gray-50 border-2 border-gray-200 rounded-xl text-3xl font-mono text-center font-black focus:border-[#0055A4] focus:bg-blue-50/50 outline-none transition-all text-gray-800"
                        />
                    ))}
                </div>
                <div className="text-center">
                    <span className="text-[11px] font-black text-gold italic uppercase tracking-tighter">Demo: Any 6 digits will work</span>
                </div>

                <button 
                  disabled={otp.some(d => !d)}
                  onClick={handleLogin}
                  className="w-full h-16 bg-[#16a34a] text-white rounded-2xl font-black text-base uppercase tracking-widest disabled:bg-gray-200 disabled:text-gray-400 shadow-xl shadow-green-600/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  உள்நுழை / Login <CheckCircle2 size={22} />
                </button>

                <div className="text-center space-y-2">
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        OTP வரவில்லையா? / No OTP?
                    </div>
                    {timer > 0 ? (
                        <div className="text-xs font-bold text-gray-600">
                            Resend in <span className="text-[#0055A4] font-mono">{timer}s</span>
                        </div>
                    ) : (
                        <button className="text-xs font-black text-blue-600 underline underline-offset-4 decoration-2">Resend OTP Now</button>
                    )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
