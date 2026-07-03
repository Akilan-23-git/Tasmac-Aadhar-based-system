import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, AlertTriangle, Info, CheckCircle2, ShieldAlert, 
  Trash2, Check, Sparkles, PlusCircle, ArrowRight, X, Clock, Terminal, Shield, Eye
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { cn } from '../lib/utils';
import { AppNotification } from '../types';
import { useNavigate } from 'react-router-dom';

interface NotificationDropdownProps {
  onClose: () => void;
}

const formatRelativeTime = (dateInput: Date | string) => {
  const d = new Date(dateInput);
  const diffMs = Date.now() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 10) return "Just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const TEMPLATES: Array<{ title: string; titleTa: string; description: string; descriptionTa: string; type: AppNotification['type']; priority: AppNotification['priority']; icon: string; color: string; source: string; aiSuggestion?: string }> = [
  { 
    title: "Dry Day Tomorrow — Election Day", 
    titleTa: "நாளை மது விடுமுறை நாள் — தேர்தல் நாள்",
    description: "All TASMAC retail outlets will be closed. Auto-lock will activate at midnight.", 
    descriptionTa: "அனைத்து TASMAC சில்லறை விற்பனை நிலையங்களும் மூடப்படும். நள்ளிரவில் பூட்டுதல் செயல்படுத்தப்படும்.",
    type: "DRY_DAY", 
    priority: "CRITICAL",
    icon: "🔒",
    color: "#ef4444",
    source: "GOVERNMENT_OFFICE",
    aiSuggestion: "Lock terminals by 11:45 PM. Distribute pamphlets to citizens today."
  },
  { 
    title: "Weekly Quota Expired", 
    titleTa: "வாராந்திர ஒதுக்கீடு முடிந்தது",
    description: "System processed full utilization checks across Coimbatore sub-districts.", 
    descriptionTa: "கோயம்புத்தூர் துணை மாவட்டங்களில் முழு பயன்பாட்டு சோதனைகளை சிஸ்டம் இயக்கியது.",
    type: "QUOTA_LIMIT", 
    priority: "HIGH",
    icon: "🚫",
    color: "#f59e0b",
    source: "QUOTA_ENGINE"
  },
  { 
    title: "System Update Complete", 
    titleTa: "கணினி புதுப்பிப்பு முடிந்தது",
    description: "TNPDS core framework successfully patched to version 2.4.1.", 
    descriptionTa: "TNPDS கோர் கட்டமைப்பு பதிப்பு 2.4.1 க்கு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.",
    type: "SYSTEM", 
    priority: "LOW",
    icon: "⚙️",
    color: "#3b82f6",
    source: "KODAMBAKKAM_NOC"
  },
  { 
    title: "Voluntary Family Exclusion Proposed", 
    titleTa: "குடும்ப விலக்கு பரிந்துரைக்கப்பட்டது",
    description: "Spouse filed online voluntary exclusion petition for high-volume consumer.", 
    descriptionTa: "அதிகமாக பயன்படுத்துபவருக்கு மனைவி ஆன்லைனில் தன்னார்வ விலக்கு மனு தாக்கல் செய்துள்ளார்.",
    type: "FAMILY_EXCLUSION", 
    priority: "HIGH",
    icon: "🛡️",
    color: "#8b5cf6",
    source: "WELFARE_PORTAL",
    aiSuggestion: "Initiate local counselor touchpoint. Standard 14-day hold applied to permit review."
  }
];

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onClose }) => {
  const { 
    notifications, 
    addNotification, 
    markRead, 
    markAllRead, 
    dismissNotification, 
    clearAll,
    language,
    quietHoursActive,
    addToast
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'simulate'>('all');
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Custom simulator state
  const [simTitle, setSimTitle] = useState('');
  const [simDesc, setSimDesc] = useState('');
  const [simType, setSimType] = useState<AppNotification['type']>('SYSTEM');
  const [simPriority, setSimPriority] = useState<AppNotification['priority']>('NORMAL');

  // Filter out dismissed notifications
  const activeNotifs = notifications.filter(n => !n.dismissed);

  const filteredNotifs = activeNotifs.filter(n => {
    if (activeTab === 'unread') return !n.read;
    return true;
  });

  const handleSimulateRandom = () => {
    const randomTemplate = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
    addNotification(randomTemplate);
  };

  const handleSimulateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simTitle.trim()) return;
    
    addNotification({
      title: simTitle, 
      titleTa: simTitle,
      description: simDesc.trim() || 'Custom simulation triggered via Developer Panel.', 
      descriptionTa: simDesc.trim() || 'சிமுலேட்டர் மூலம் இயக்கப்பட்ட அறிவிப்பு.',
      type: simType,
      priority: simPriority,
      source: "DEV_SIMULATOR",
      icon: simPriority === 'CRITICAL' ? "🚨" : simPriority === 'HIGH' ? "⚠️" : "ℹ️",
      color: simPriority === 'CRITICAL' ? "#ef4444" : simPriority === 'HIGH' ? "#f59e0b" : "#3b82f6"
    });
    
    // Reset
    setSimTitle('');
    setSimDesc('');
  };

  const getPriorityStyle = (priority: AppNotification['priority']) => {
    switch (priority) {
      case 'CRITICAL':
        return {
          bg: 'bg-error/10 text-error border-error/20',
          dot: 'bg-error',
          badge: 'bg-error text-white font-black text-[9px]'
        };
      case 'HIGH':
        return {
          bg: 'bg-warning/15 text-warning border-warning/20',
          dot: 'bg-warning',
          badge: 'bg-warning text-primary font-black text-[9px]'
        };
      case 'NORMAL':
        return {
          bg: 'bg-success/15 text-success border-success/20',
          dot: 'bg-success',
          badge: 'bg-success text-white font-black text-[9px]'
        };
      default:
        return {
          bg: 'bg-blue-500/15 text-blue-500 border-blue-500/20',
          dot: 'bg-blue-400',
          badge: 'bg-blue-500 text-white text-[9px]'
        };
    }
  };

  return (
    <motion.div
      initial={isMobile ? { y: "100%", opacity: 1 } : { opacity: 0, y: 15, scale: 0.95 }}
      animate={isMobile ? { y: 0, opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      exit={isMobile ? { y: "100%", opacity: 1 } : { opacity: 0, y: 15, scale: 0.95 }}
      transition={{ type: "spring", damping: 25, stiffness: 220 }}
      className={cn(
        "bg-bg-surface overflow-hidden flex flex-col shadow-2xl transition-all",
        isMobile 
          ? "fixed bottom-0 left-0 right-0 z-[100] rounded-t-3xl border-t border-border max-h-[85vh] w-full"
          : "absolute right-0 mt-2 w-[390px] max-w-[calc(100vw-1rem)] rounded-3xl border border-gold/25 z-[100] max-h-[85vh]"
      )}
      id="notification-dropdown-container"
    >
      {isMobile && (
        <div className="w-12 h-1.5 bg-border rounded-full mx-auto my-2.5 shrink-0" />
      )}
      {/* Header */}
      <div className="p-4 border-b border-border/60 flex items-center justify-between bg-bg-surface-2/40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary relative">
            <Bell size={15} />
            {activeNotifs.some(n => !n.read) && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gold rounded-full ring-2 ring-white" />
            )}
          </div>
          <div>
            <h3 className="text-xs font-black text-text-primary tracking-wide uppercase">
              {language === 'ta' ? 'அறிவிப்புகள்' : 'Alert Engine'}
            </h3>
            <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider opacity-75">
              {activeNotifs.filter(n => !n.read).length} Unread System Reports
            </p>
          </div>
        </div>
        
        {quietHoursActive && (
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-full text-[9px] font-bold border border-indigo-500/20 uppercase">
            <Clock size={10} /> Quiet Hours Active
          </div>
        )}
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-border/50 p-1.5 gap-1 bg-bg-surface-2/20">
        <button
          onClick={() => setActiveTab('all')}
          className={cn(
            "flex-1 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all",
            activeTab === 'all' ? "bg-primary text-white shadow-sm" : "text-text-secondary hover:bg-border/30"
          )}
        >
          All ({activeNotifs.length})
        </button>
        <button
          onClick={() => setActiveTab('unread')}
          className={cn(
            "flex-1 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all",
            activeTab === 'unread' ? "bg-primary text-white shadow-sm" : "text-text-secondary hover:bg-border/30"
          )}
        >
          Unread ({activeNotifs.filter(n => !n.read).length})
        </button>
        <button
          onClick={() => setActiveTab('simulate')}
          className={cn(
            "flex-1 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1",
            activeTab === 'simulate' ? "bg-gold text-primary font-black" : "text-gold hover:bg-gold/10"
          )}
        >
          <Sparkles size={11} /> DEV PANEL
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto min-h-0 divide-y divide-border/50">
        <AnimatePresence mode="popLayout">
          {activeTab === 'simulate' ? (
            <div className="p-4 space-y-4 bg-bg-surface-2/40">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                  <Terminal size={12} /> System Alerts Simulator
                </span>
                <p className="text-[11px] text-text-secondary">Generate realistic Tamil Nadu Liquor Control exception triggers to test real-time toast and badge feedback.</p>
              </div>

              {/* Presets */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase text-text-muted block">Direct Simulation presets</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    type="button"
                    onClick={handleSimulateRandom}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-dashed border-primary/20 hover:border-primary bg-primary/5 hover:bg-primary-light/5 text-[10px] font-bold uppercase transition-all"
                  >
                    <span>🎰 Random Event</span>
                    <ArrowRight size={12} />
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      addNotification({
                        type: "UNDERAGE_ATTEMPT",
                        priority: "CRITICAL",
                        title: "BLOCK: Underage Aadhaar Scan Attempted",
                        titleTa: "தடுப்பு: வயது குறைந்த ஆதார் ஸ்கேன் செய்ய முயன்றது",
                        description: "Citizen aged 19 scanned at Gandhipuram Terminal #2. Minimum legal purchasing age is 21. Flagged logged.",
                        descriptionTa: "காந்திபுரம் டெர்மினல் 2ல் 19 வயதான குடிமகன் ஸ்கேன் செய்ய முயன்றார். குறைந்தபட்ச வயது 21.",
                        icon: "🚫",
                        color: "#ef4444",
                        source: "TERMINAL_PROX_SCAN"
                      });
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-dashed border-error/20 hover:border-error bg-error/5 hover:bg-error-bg text-[10px] font-bold text-error uppercase transition-all"
                  >
                    <span>🔞 Underage Attempt</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              <div className="h-px bg-border/50" />

              {/* Custom Form */}
              <form onSubmit={handleSimulateCustom} className="space-y-3.5">
                <label className="text-[9px] font-black uppercase text-text-muted block">Build Personal Custom Trigger</label>
                
                <div className="space-y-2.5">
                  <input 
                    type="text" 
                    value={simTitle}
                    onChange={(e) => setSimTitle(e.target.value)}
                    placeholder="Event Title..."
                    className="w-full h-9 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none focus:border-primary transition-all text-text-primary"
                    required
                  />

                  <textarea 
                    value={simDesc}
                    onChange={(e) => setSimDesc(e.target.value)}
                    placeholder="Event detailed description..."
                    rows={2}
                    className="w-full bg-bg-surface border-2 border-border rounded-xl p-2.5 text-xs font-bold outline-none focus:border-primary transition-all resize-none text-text-primary"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[8px] font-black uppercase text-text-muted mb-1 block">Type</span>
                      <select 
                        value={simType} 
                        onChange={(e) => setSimType(e.target.value as any)}
                        className="w-full h-8 bg-bg-surface border-2 border-border rounded-lg text-[10px] font-bold px-2 outline-none text-text-primary"
                      >
                        <option value="SYSTEM">SYSTEM</option>
                        <option value="DRY_DAY">DRY DAY</option>
                        <option value="HIGH_RISK">HIGH RISK</option>
                        <option value="UNDERAGE_ATTEMPT">UNDERAGE</option>
                        <option value="QUOTA_LIMIT">QUOTA LIMIT</option>
                        <option value="REFERRAL">REFERRAL</option>
                        <option value="SHIFT">SHIFT</option>
                      </select>
                    </div>

                    <div>
                      <span className="text-[8px] font-black uppercase text-text-muted mb-1 block">Priority</span>
                      <select 
                        value={simPriority} 
                        onChange={(e) => setSimPriority(e.target.value as any)}
                        className="w-full h-8 bg-bg-surface border-2 border-border rounded-lg text-[10px] font-bold px-2 outline-none text-text-primary"
                      >
                        <option value="CRITICAL">CRITICAL</option>
                        <option value="HIGH">HIGH</option>
                        <option value="NORMAL">NORMAL</option>
                        <option value="LOW">LOW</option>
                      </select>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full h-9 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <PlusCircle size={13} /> Push Custom Event
                </button>
              </form>
            </div>
          ) : filteredNotifs.length > 0 ? (
            filteredNotifs.map((n) => {
              const priorityStyle = getPriorityStyle(n.priority);
              
              // Select title / design according to selected language
              const displayTitle = language === 'ta' && n.titleTa ? n.titleTa : n.title;
              const displayDesc = language === 'ta' && n.descriptionTa ? n.descriptionTa : n.description;

              return (
                <motion.div
                  key={n.id}
                  layoutId={n.id}
                  className={cn(
                    "p-3.5 flex gap-3 relative transition-colors hover:bg-bg-surface-2 group border-l-2 border-transparent",
                    !n.read ? "bg-primary/[0.02]/30 border-l-primary" : "border-l-transparent"
                  )}
                >
                  {/* Icon Frame */}
                  <div 
                    onClick={() => markRead(n.id)}
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg select-none shrink-0 self-start mt-0.5 shadow-sm border border-border cursor-pointer bg-bg-surface"
                  >
                    {n.icon || "🔔"}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex justify-between items-start gap-1">
                      <span 
                        onClick={() => markRead(n.id)}
                        className={cn(
                          "text-xs font-bold leading-snug cursor-pointer transition-colors hover:text-primary min-w-0 truncate pr-1 text-text-primary",
                          !n.read && "font-black"
                        )}
                      >
                        {displayTitle}
                      </span>
                      <span className="text-[8px] font-bold text-text-muted uppercase shrink-0 font-mono mt-0.5 flex items-center gap-1">
                        <Clock size={8} /> {formatRelativeTime(n.timestamp)}
                      </span>
                    </div>

                    <p 
                      onClick={() => markRead(n.id)}
                      className="text-[11px] text-text-secondary leading-relaxed mt-1 text-text-muted cursor-pointer"
                    >
                      {displayDesc}
                    </p>

                    {/* Metadata tags */}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="px-1.5 py-0.5 bg-border/40 text-text-secondary rounded-md text-[8px] font-black uppercase font-mono">
                        {n.type}
                      </span>
                      {n.source && (
                        <span className="px-1.5 py-0.5 bg-border/30 text-text-muted rounded-md text-[8px] font-bold uppercase truncate max-w-[100px] font-mono">
                          {n.source}
                        </span>
                      )}
                      <span className={cn("px-1.5 py-0.5 rounded-md text-[8px] font-black uppercase font-mono border", priorityStyle.bg)}>
                        {n.priority}
                      </span>
                    </div>

                    {/* Actions and AI hints container */}
                    {n.actions && n.actions.length > 0 && (
                      <div className="flex gap-2 mt-2 w-full">
                        {n.actions.map((act, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              markRead(n.id);
                              if (act.type === 'navigate') {
                                navigate(act.target);
                                onClose();
                              } else {
                                addToast('info', `Executed ${act.label}`);
                              }
                            }}
                            className={cn(
                              "px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase transition-all tracking-tight active:scale-95",
                              act.style === 'danger' 
                                ? "bg-error/15 text-error border border-error/20 hover:bg-error/25" 
                                : act.style === 'primary'
                                ? "bg-primary text-white hover:bg-primary-hover shadow-sm"
                                : "bg-bg-surface-2 text-text-primary border border-border hover:bg-border/20"
                            )}
                          >
                            {language === 'ta' && act.labelTa ? act.labelTa : act.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {n.aiSuggestion && (
                      <div className="mt-2 p-2 bg-purple-500/[0.04] border border-purple-500/10 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/[0.03] rounded-full blur" />
                        <span className="text-[8px] font-black text-purple-600 uppercase tracking-widest flex items-center gap-1">
                          <Sparkles size={9} /> Suggested Action
                        </span>
                        <p className="text-[10px] text-purple-700 font-bold mt-0.5 leading-normal">
                          {n.aiSuggestion}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions & Read/Dismiss Panel on Hover */}
                  <div className="flex flex-col gap-1 shrink-0 self-center">
                    {!n.read && (
                      <button
                        onClick={() => markRead(n.id)}
                        className="p-1 text-primary hover:bg-primary/10 rounded ml-auto"
                        title="Mark Read"
                      >
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      onClick={() => dismissNotification(n.id)}
                      className="p-1 text-text-secondary hover:bg-error-bg hover:text-error rounded ml-auto"
                      title="Dismiss"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="p-12 text-center flex flex-col items-center gap-3 opacity-60">
              <div className="w-10 h-10 rounded-full bg-border/20 flex items-center justify-center text-text-muted">
                <CheckCircle2 size={20} className="text-success" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-text-primary block">Inbox Zero</span>
                <span className="text-[10px] text-text-secondary font-bold">No unread alerts found.</span>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-3 bg-bg-surface-2 border-t border-border/60 flex items-center justify-between gap-2">
        <button
          onClick={() => {
            markAllRead();
            onClose();
          }}
          disabled={activeNotifs.every(n => n.read)}
          className="flex-1 py-1.5 text-[9px] font-black uppercase tracking-widest border border-border bg-bg-surface hover:bg-border/20 text-text-primary rounded-xl transition-all disabled:opacity-40"
        >
          Mark all read
        </button>
        <button
          onClick={() => {
            clearAll();
          }}
          className="flex-1 py-1.5 text-[9px] font-black uppercase tracking-widest border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-500 rounded-xl transition-all"
        >
          Clear all
        </button>
      </div>
    </motion.div>
  );
};
