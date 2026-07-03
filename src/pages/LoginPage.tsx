import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../types';
import { useAppContext } from '../context/AppContext';
import { Card } from '../components/Card';
import { Lock, User, Check, ArrowRight, Info } from 'lucide-react';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { cn } from '../lib/utils';

export const LoginPage: React.FC = () => {
  const [isOfficialStage, setIsOfficialStage] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.SHOP_STAFF);
  const [username, setUsername] = useState('OFF-CB-1042-A');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { login, addToast } = useAppContext();
  const navigate = useNavigate();

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    switch (role) {
      case UserRole.SHOP_STAFF: setUsername('OFF-CB-1042-A'); break;
      case UserRole.SHOP_SUPERVISOR: setUsername('SUP-CB-1042-B'); break;
      case UserRole.DISTRICT_OFFICER: setUsername('DIST-CB-001'); break;
      case UserRole.STATE_ADMIN: setUsername('ADMIN-TN-001'); break;
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate verification delay
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
      
      setTimeout(() => {
        login(username, selectedRole);
        addToast('success', `Access granted for ${selectedRole}`);
        navigate('/');
      }, 600);
    }, 1500);
  };

  const roles = [
    { 
      id: UserRole.SHOP_STAFF, 
      label: "Shop Staff", 
      desc: "Terminal access only", 
      emoji: "🏪", 
      accent: "#3b82f6",
      level: "Level 1",
      features: ["Citizen Verification", "Daily Transactions", "Print Receipts"]
    },
    { 
      id: UserRole.SHOP_SUPERVISOR, 
      label: "Shop Supervisor", 
      desc: "Terminal + shop logs", 
      emoji: "👔", 
      accent: "#0d9488",
      level: "Level 2",
      features: ["Staff Management", "Inventory Logs", "End-of-Day Audit"]
    },
    { 
      id: UserRole.DISTRICT_OFFICER, 
      label: "District Officer", 
      desc: "District analytics", 
      emoji: "🏛️", 
      accent: "#d97706",
      level: "Level 3",
      features: ["Multi-Shop Oversight", "District Statistics", "Issue Overrides"]
    },
    { 
      id: UserRole.STATE_ADMIN, 
      label: "State Admin", 
      desc: "Full system access", 
      emoji: "⚙️", 
      accent: "#dc2626",
      level: "Level 4",
      features: ["Statewide Configuration", "Global Audit Log", "User Management"]
    },
  ];

  const selectedRoleData = roles.find(r => r.id === selectedRole);

  const SelectionStage = () => (
    <div className="p-6 md:p-10 space-y-8">
      <div className="text-center space-y-2">
        <h3 className="text-xl font-black text-text-primary uppercase tracking-tight font-sans">Select Portal Path</h3>
        <p className="text-[10px] font-bold text-text-muted uppercase tracking-[3px]">Choose your destination</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Citizen Portal Link */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/citizen/splash')}
          className="group relative bg-white border-2 border-primary/10 hover:border-primary p-6 rounded-[24px] text-left transition-all hover:shadow-2xl hover:shadow-primary/10"
        >
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-primary/5 group-hover:bg-primary group-hover:text-white flex items-center justify-center text-primary transition-colors">
              <User size={32} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-black text-text-primary group-hover:text-primary transition-colors font-serif-tamil">குடிமக்கள் தளம்</h3>
              <p className="text-[11px] font-black text-text-muted uppercase tracking-widest mt-1">Citizen Portal (Aadhaar Only)</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-border/20 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
              <ArrowRight size={16} />
            </div>
          </div>
        </motion.button>

        {/* Official Portal Selection */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsOfficialStage(true)}
          className="group relative bg-white border-2 border-info/10 hover:border-info p-6 rounded-[24px] text-left transition-all hover:shadow-2xl hover:shadow-info/10"
        >
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-info/5 group-hover:bg-info group-hover:text-white flex items-center justify-center text-info transition-colors">
              <Lock size={32} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-black text-text-primary group-hover:text-info transition-colors font-serif-tamil">அதிகாரப்பூர்வ தளம்</h3>
              <p className="text-[11px] font-black text-text-muted uppercase tracking-widest mt-1">Official Portal (Staff Only)</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-border/20 flex items-center justify-center group-hover:bg-info group-hover:text-white transition-colors">
              <ArrowRight size={16} />
            </div>
          </div>
        </motion.button>
      </div>

      <div className="pt-6 text-center border-t border-border/60">
        <div className="flex items-center justify-center gap-4 text-text-muted text-[10px] font-bold uppercase tracking-widest">
          <span>UIDAI SECURED</span>
          <span className="w-1 h-1 bg-border rounded-full" />
          <span>TN GOVT</span>
        </div>
      </div>
    </div>
  );

  const OfficialStage = () => (
    <div className="p-6 md:p-10 space-y-8">
      <button 
        onClick={() => setIsOfficialStage(false)}
        className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest mb-4 hover:translate-x-[-4px] transition-transform"
      >
        <ArrowRight size={14} className="rotate-180" /> Back to choices
      </button>

      {/* Role selection */}
      <div>
        <label className="text-[10px] font-black uppercase tracking-[2px] text-text-secondary mb-4 block">Select Official Role</label>
        <div className="grid grid-cols-2 gap-3">
          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => handleRoleSelect(role.id)}
              className={cn(
                "flex flex-col items-center text-center p-3 rounded-2xl border-2 transition-all duration-200 relative group",
                selectedRole === role.id 
                  ? "bg-bg-surface border-transparent" 
                  : "bg-bg-surface-2 border-transparent hover:border-border"
              )}
              style={{ 
                borderColor: selectedRole === role.id ? role.accent : undefined,
                boxShadow: selectedRole === role.id ? `0 8px 24px ${role.accent}30` : undefined,
                backgroundColor: selectedRole === role.id ? `${role.accent}08` : undefined
              }}
            >
              <span className="text-2xl mb-1 transition-transform group-hover:scale-110">{role.emoji}</span>
              <span className="text-[12px] font-bold text-text-primary block leading-tight">{role.label}</span>
              <span className={cn(
                "text-[8px] mt-1.5 px-2 py-0.5 rounded-full font-black uppercase tracking-tighter",
                selectedRole === role.id ? "text-white" : "text-text-muted bg-border/40"
              )}
              style={{ backgroundColor: selectedRole === role.id ? role.accent : undefined }}>
                {role.level}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-border/50" />

      {/* Login form */}
      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="text-[10px] font-black uppercase tracking-[2px] text-text-secondary mb-3 block">Officer Credentials</label>
          <div className="space-y-4">
            <div className="relative group">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-gold" />
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Officer ID"
                className="w-full h-14 bg-bg-base border-2 border-border rounded-xl pl-12 pr-4 font-mono text-sm font-bold text-text-primary outline-none focus:border-gold focus:ring-4 ring-gold/10 transition-all"
                required
              />
            </div>
            <div className="relative group">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-gold" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password"
                className="w-full h-14 bg-bg-base border-2 border-border rounded-xl pl-12 pr-4 text-sm font-bold text-text-primary outline-none focus:border-gold focus:ring-4 ring-gold/10 transition-all"
                required
              />
            </div>
          </div>
        </div>

        <button 
          type="submit"
          disabled={isLoading || isSuccess}
          className={cn(
            "w-full h-14 rounded-xl font-black text-sm uppercase tracking-[2px] flex items-center justify-between px-8 border-none transition-all duration-300 relative overflow-hidden",
            isSuccess ? "bg-success" : "bg-primary hover:bg-primary-hover shadow-[0_8px_24px_rgba(139,0,0,0.35)]"
          )}
        >
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            </div>
          ) : isSuccess ? (
            <span className="font-bold text-white mx-auto flex items-center gap-2"><Check size={20} /> GRANTED</span>
          ) : (
            <>
              <Lock size={18} className="text-white/40" />
              <span className="text-white">Sign In</span>
              <ArrowRight size={18} className="text-white/40" />
            </>
          )}
        </button>
      </form>
    </div>
  );

  const BrandingPanel = () => (
    <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 h-full">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <Emblem height={100} className="md:h-[120px] mb-6 filter drop-shadow-[0_4px_24px_rgba(200,169,81,0.5)]" onDark />
      </motion.div>
      
      <div className="space-y-4 max-w-sm">
        <div>
          <h1 className="text-white font-serif-tamil text-2xl md:text-3xl font-bold">தமிழ்நாடு அரசு</h1>
          <p className="text-white/60 font-sans text-[11px] md:text-[13px] tracking-[4px] uppercase mt-1">Government of Tamil Nadu</p>
        </div>
        
        <div className="w-12 h-0.5 bg-gold mx-auto" />
        
        <div>
          <h2 className="text-white font-sans text-3xl md:text-4xl font-extrabold tracking-tighter italic">TASMAC</h2>
          <p className="text-gold/80 font-sans text-[12px] md:text-[14px] font-black uppercase tracking-[2px] mt-1">TNPDS Liquor Control System</p>
        </div>

        <div className="w-12 h-px bg-gold mx-auto opacity-30" />
        
        <div className="space-y-2 pt-4 hidden md:block">
          {["Aadhaar Verified Transactions", "Real-time Quota Enforcement", "Statewide Audit Trail"].map(f => (
            <div key={f} className="flex items-center gap-2 justify-center text-white/70 text-sm">
              <Check size={14} className="text-gold" />
              <span>{f}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-auto pt-10 text-white/30 text-[10px] font-bold tracking-widest uppercase">
        Version 1.0.42 — Demo Build
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-primary relative overflow-hidden flex flex-col md:flex-row">
      {/* Background Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 40px, white 40px, white 41px)`
        }}
      />
      <div className="absolute inset-0 bg-radial-[ellipse_at_50%_30%,_rgba(200,169,81,0.15)_0%,_transparent_70%] pointer-events-none" />

      {/* Desktop Left Branding */}
      <div className="hidden md:flex md:w-[45%] h-screen overflow-hidden">
        <BrandingPanel />
      </div>

      {/* Mobile Header Branding */}
      <div className="md:hidden pt-12 pb-16 flex flex-col items-center">
        <Emblem height={80} className="mb-4 filter drop-shadow-[0_4px_20px_rgba(200,169,81,0.4)]" onDark />
        <h1 className="text-white font-serif-tamil text-xl font-bold">தமிழ்நாடு அரசு</h1>
        <div className="w-10 h-0.5 bg-gold my-3" />
        <h2 className="text-white font-sans text-lg font-black tracking-widest uppercase">TASMAC TNPDS</h2>
      </div>

      {/* Right / Bottom Card Section */}
      <div className="flex-1 flex flex-col justify-center items-center p-0 md:p-6 lg:p-12 relative z-10">
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="w-full max-w-[480px] bg-bg-surface md:rounded-[32px] md:shadow-2xl overflow-hidden flex flex-col min-h-[62vh] md:min-h-0 rounded-t-[32px]"
        >
          <AnimatePresence mode="wait">
            {!isOfficialStage ? (
              <motion.div
                key="selection"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <SelectionStage />
              </motion.div>
            ) : (
              <motion.div
                key="official"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <OfficialStage />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};
