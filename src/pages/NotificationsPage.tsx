import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, AlertTriangle, Info, CheckCircle2, CheckSquare, Trash2, X, ChevronRight,
  ShieldAlert, Clock, PlusCircle, Sparkles, AlertOctagon, User, Store, Calendar, Filter, Archive
} from 'lucide-react';
import { Card } from '../components/Card';
import { useAppContext } from '../context/AppContext';
import { cn } from '../lib/utils';
import { Notification } from '../types';

export const NotificationsPage: React.FC = () => {
  const { 
    notifications, 
    addNotification, 
    markRead, 
    markAllRead, 
    dismissNotification, 
    deleteNotification, 
    clearAll,
    language 
  } = useAppContext();

  const [activeFilter, setActiveFilter] = useState<'ALL' | 'CRITICAL_HIGH' | 'OPS' | 'SECURITY' | 'UNREAD'>('ALL');
  const [showSimulator, setShowSimulator] = useState(false);
  const [groupingMode, setGroupingMode] = useState<'DATE' | 'PRIORITY'>('DATE');

  // Custom simulator form state
  const [simTitle, setSimTitle] = useState('');
  const [simTitleTa, setSimTitleTa] = useState('');
  const [simDesc, setSimDesc] = useState('');
  const [simDescTa, setSimDescTa] = useState('');
  const [simType, setSimType] = useState<Notification['type']>('SYSTEM');
  const [simPriority, setSimPriority] = useState<Notification['priority']>('NORMAL');
  const [simCitizenName, setSimCitizenName] = useState('');
  const [simShopId, setSimShopId] = useState('');
  const [simSource, setSimSource] = useState('ADMIN_HQ');

  const activeNotifs = notifications.filter(n => !n.dismissed);

  // Filters mapping
  const filteredNotifs = activeNotifs.filter(n => {
    switch (activeFilter) {
      case 'UNREAD':
        return !n.read;
      case 'CRITICAL_HIGH':
        return n.priority === 'CRITICAL' || n.priority === 'HIGH';
      case 'OPS':
        return ['QUOTA_LIMIT', 'SHOP_VOLUME', 'SHIFT', 'QUOTA_RESET', 'REPORT'].includes(n.type);
      case 'SECURITY':
        return ['UNDERAGE_ATTEMPT', 'SUSPICIOUS', 'FAMILY_EXCLUSION', 'SELF_EXCLUSION', 'HIGH_RISK', 'OVERRIDE'].includes(n.type);
      case 'ALL':
      default:
        return true;
    }
  });

  const handleSimulateRandom = () => {
    const randomPresets: Array<Partial<Notification>> = [
      {
        type: "DRY_DAY",
        priority: "CRITICAL",
        title: "CRITICAL: Prohibition Order Outlets Shut",
        titleTa: "அபாயம்: மதுவிலக்கு ஆணை சில்லறை விற்பனை மூடல்",
        description: "Pursuant to Govt Decree #102, Gandhipuram shops are ordered closed tomorrow.",
        descriptionTa: "அரசு ஆணை எண் 102ன்படி, காந்திபுரம் கடைகள் நாளை மூட உத்தரவிடப்பட்டுள்ளது.",
        source: "EXCISE_COMMISSIONER",
        aiSuggestion: "Set POS lock schedule, clear terminal cash receipts, issue alerts to staff."
      },
      {
        type: "FAMILY_EXCLUSION",
        priority: "HIGH",
        title: "Domestic Complaint: Voluntary Exclusion Request",
        titleTa: "குடும்ப புகார்: தன்னார்வ விலக்கு கோரிக்கை",
        description: "Registered family exclusion petition received for citizen Aadhaar ****5241.",
        descriptionTa: "ஆதார் ****5241 உடைய குடிமகனுக்கு தன்னார்வ விலக்கு கோரப்பட்டது.",
        source: "DISTRICT_REVENUE_OFFICE",
        aiSuggestion: "Verify legal relationship document, enable local security restriction tags."
      },
      {
        type: "SUSPICIOUS",
        priority: "NORMAL",
        title: "Multi-shop Volume Scan Alert",
        titleTa: "பல கடைகளில் கொள்முதல் ஸ்கேன் எச்சரிக்கை",
        description: "Citizen Aadhaar ****9582 completed 3 purchases across discrete shops in 2 hours.",
        descriptionTa: "குடிமகன் ஆதார் ****9582 2 மணிநேரத்தில் 3 வெவ்வேறு கடைகளில் கொள்முதல் செய்துள்ளார்.",
        source: "QUOTA_ENGINE",
        aiSuggestion: "Verify purchase purpose on next scan, query citizen destination intent."
      }
    ];

    const item = randomPresets[Math.floor(Math.random() * randomPresets.length)];
    addNotification({
      title: item.title || "Simulation",
      titleTa: item.titleTa || "சிமுலேஷன்",
      description: item.description || "Simulated alert detail",
      descriptionTa: item.descriptionTa || "சிமுலேஷன் விவரம்",
      type: item.type as any,
      priority: item.priority as any,
      source: item.source || "HQ_SIMULATOR",
      aiSuggestion: item.aiSuggestion
    });
  };

  const handleSimulateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simTitle.trim()) return;

    addNotification({
      title: simTitle.trim(),
      titleTa: simTitleTa.trim() || simTitle.trim(),
      description: simDesc.trim() || 'Custom simulator test parameters successfully built.',
      descriptionTa: simDescTa.trim() || 'சிமுலேட்டர் மூலம் இயக்கப்பட்ட அறிவிப்பு.',
      type: simType,
      priority: simPriority,
      source: simSource || "DEV_CONSOLE",
      citizenName: simCitizenName.trim() || undefined,
      shopId: simShopId.trim() || undefined,
      aiSuggestion: simPriority === 'CRITICAL' || simPriority === 'HIGH' ? "Immediate dispatch of district controller protocols requested." : undefined
    });

    // Reset input states
    setSimTitle('');
    setSimTitleTa('');
    setSimDesc('');
    setSimDescTa('');
    setSimCitizenName('');
    setSimShopId('');
  };

  // Grouping logic helper
  const getGroupedNotifications = () => {
    if (groupingMode === 'PRIORITY') {
      const groups: Record<Notification['priority'], Notification[]> = {
        CRITICAL: [],
        HIGH: [],
        NORMAL: [],
        LOW: []
      };
      filteredNotifs.forEach(n => {
        groups[n.priority].push(n);
      });
      return Object.entries(groups) as Array<[string, Notification[]]>;
    } else {
      // Group by Date: "Today", "Yesterday", "Earlier"
      const today: Notification[] = [];
      const yesterday: Notification[] = [];
      const older: Notification[] = [];

      const todayStart = new Date();
      todayStart.setHours(0,0,0,0);

      const yesterdayStart = new Date(todayStart);
      yesterdayStart.setDate(yesterdayStart.getDate() - 1);

      filteredNotifs.forEach(n => {
        const d = new Date(n.timestamp);
        if (d >= todayStart) {
          today.push(n);
        } else if (d >= yesterdayStart) {
          yesterday.push(n);
        } else {
          older.push(n);
        }
      });

      const list: Array<[string, Notification[]]> = [];
      if (today.length > 0) list.push([language === 'ta' ? 'இன்று' : 'Today', today]);
      if (yesterday.length > 0) list.push([language === 'ta' ? 'நேற்று' : 'Yesterday', yesterday]);
      if (older.length > 0) list.push([language === 'ta' ? 'முந்தைய தகவல்கள்' : 'Earlier Reports', older]);

      return list;
    }
  };

  const formattedGrouped = getGroupedNotifications();

  // Styles helpers
  const getPriorityStyle = (priority: Notification['priority']) => {
    switch (priority) {
      case 'CRITICAL':
        return {
          icon: AlertOctagon,
          bg: 'bg-error-bg border-error/20 text-error',
          badge: 'bg-error text-white font-black text-[9px] uppercase tracking-wider animate-pulse ring-2 ring-error/10',
          indicator: 'bg-error'
        };
      case 'HIGH':
        return {
          icon: AlertTriangle,
          bg: 'bg-warning-bg border-warning/20 text-warning',
          badge: 'bg-warning text-primary font-black text-[9px] uppercase tracking-wider',
          indicator: 'bg-warning'
        };
      case 'NORMAL':
        return {
          icon: CheckCircle2,
          bg: 'bg-success-bg border-success/20 text-success',
          badge: 'bg-success text-white text-[9px] font-black uppercase tracking-wider',
          indicator: 'bg-success'
        };
      default:
        return {
          icon: Info,
          bg: 'bg-info-bg border-info/20 text-info',
          badge: 'bg-info text-white text-[9px] font-bold uppercase tracking-wider',
          indicator: 'bg-blue-400'
        };
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 md:space-y-8 pb-24 md:pb-12 animate-in fade-in duration-500 font-sans">
      
      {/* Title zone */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-text-primary uppercase md:normal-case">
              {language === 'ta' ? 'அறிவிப்பு மையம்' : 'Alert Control Centre'}
            </h1>
            <span className="bg-primary text-white text-[10px] px-2.5 py-0.5 rounded-full font-black animate-pulse">
              {activeNotifs.filter(n => !n.read).length} ACTIVE
            </span>
          </div>
          <p className="text-text-secondary text-[11px] md:text-sm font-semibold md:font-normal mt-1">
            Real-time prohibition security alerts, underage verification anomalies, and regional lock files
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button 
            onClick={() => setShowSimulator(!showSimulator)} 
            className="flex-1 md:flex-none flex items-center justify-center gap-2 h-11 px-4 bg-gold text-primary border-2 border-gold rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gold/80 transition-all active:scale-95 shadow-sm"
          >
            <Sparkles size={16} /> {showSimulator ? 'Close Dev Sandbox' : 'Alert Simulator'}
          </button>
          <button 
            onClick={markAllRead} 
            className="flex-1 md:flex-none flex items-center justify-center gap-2 h-11 px-4 bg-bg-surface border-2 border-border rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-bg-surface-2 transition-all active:scale-95 shadow-sm"
          >
            <CheckSquare size={16} className="text-success" /> Mark All Read
          </button>
          <button 
            onClick={clearAll} 
            className="flex-1 md:flex-none flex items-center justify-center gap-2 h-11 px-4 bg-error-bg text-error border-2 border-error/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-error/10 transition-all active:scale-95"
          >
            <Trash2 size={16} /> Delete All
          </button>
        </div>
      </div>

      {/* Interactive Simulator Card */}
      <AnimatePresence>
        {showSimulator && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-5 md:p-6 border-2 border-dashed border-gold pb-6 rounded-[28px] bg-gold/[0.01]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-gold" size={18} />
                  <span className="font-sans text-[11px] font-black uppercase tracking-widest text-text-primary">
                    State Auditor Event Simulation Console
                  </span>
                </div>
                <button 
                  type="button"
                  onClick={handleSimulateRandom}
                  className="px-3.5 h-8 bg-primary text-white text-[9px] font-black uppercase tracking-wider rounded-lg transition-all active:scale-95 shadow-sm"
                >
                  🎰 Push Random Preserved Incident
                </button>
              </div>

              <form onSubmit={handleSimulateCustom} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Title English */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">English Title</label>
                    <input 
                      type="text" 
                      value={simTitle} 
                      onChange={(e) => setSimTitle(e.target.value)}
                      placeholder="e.g. Underage Scan Attempt"
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none focus:border-gold"
                      required
                    />
                  </div>

                  {/* Title Tamil */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">Tamil Title (Optional)</label>
                    <input 
                      type="text" 
                      value={simTitleTa} 
                      onChange={(e) => setSimTitleTa(e.target.value)}
                      placeholder="எ.கா. வயது குறைந்தவர் முயற்சி"
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none focus:border-gold"
                    />
                  </div>

                  {/* Description English */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">English Description</label>
                    <input 
                      type="text" 
                      value={simDesc} 
                      onChange={(e) => setSimDesc(e.target.value)}
                      placeholder="Details of verification bypass..."
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none focus:border-gold"
                      required
                    />
                  </div>

                  {/* Description Tamil */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">Tamil Description (Optional)</label>
                    <input 
                      type="text" 
                      value={simDescTa} 
                      onChange={(e) => setSimDescTa(e.target.value)}
                      placeholder="விளக்கம் விவரம்..."
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {/* Type */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">Event Type</label>
                    <select
                      value={simType}
                      onChange={(e) => setSimType(e.target.value as any)}
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none"
                    >
                      <option value="SYSTEM">SYSTEM / இயக்கங்கள்</option>
                      <option value="DRY_DAY">DRY DAY / மது விடுமுறை</option>
                      <option value="HIGH_RISK">HIGH RISK / அதிக அபாயம்</option>
                      <option value="UNDERAGE_ATTEMPT">UNDERAGE / குறைந்த வயது</option>
                      <option value="QUOTA_LIMIT">QUOTA LIMIT / ஒதுக்கீடு அளவு</option>
                      <option value="FAMILY_EXCLUSION">FAMILY EXCLUSION / குடும்ப விலக்கு</option>
                      <option value="SELF_EXCLUSION">SELF EXCLUSION / சுய விலக்கு</option>
                      <option value="OVERRIDE">OVERRIDE / மேலாதிக்க அனுமதி</option>
                    </select>
                  </div>

                  {/* Priority */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">Severity Priority</label>
                    <select
                      value={simPriority}
                      onChange={(e) => setSimPriority(e.target.value as any)}
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none"
                    >
                      <option value="CRITICAL">CRITICAL / அவசரம்</option>
                      <option value="HIGH">HIGH / முக்கியமானது</option>
                      <option value="NORMAL">NORMAL / சாதாரணம்</option>
                      <option value="LOW">LOW / குறைந்தது</option>
                    </select>
                  </div>

                  {/* Citizen Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">Citizen Name (Optional)</label>
                    <input 
                      type="text" 
                      value={simCitizenName} 
                      onChange={(e) => setSimCitizenName(e.target.value)}
                      placeholder="e.g. Kumarasamy"
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none focus:border-gold"
                    />
                  </div>

                  {/* Shop ID */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">Shop ID (Optional)</label>
                    <input 
                      type="text" 
                      value={simShopId} 
                      onChange={(e) => setSimShopId(e.target.value)}
                      placeholder="e.g. TN-CB-1042"
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none focus:border-gold"
                    />
                  </div>

                  {/* Source */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase text-text-muted">Source node</label>
                    <input 
                      type="text" 
                      value={simSource} 
                      onChange={(e) => setSimSource(e.target.value)}
                      placeholder="e.g. COIMBATORE_HQ_OFFICE"
                      className="w-full h-10 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="h-10 px-6 bg-primary text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:bg-primary-hover active:scale-95 transition-all w-full md:w-auto"
                  >
                    <PlusCircle size={15} /> Inject Custom Security Event
                  </button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Stream Area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8 items-start">
        
        {/* Filters Sidebar layout */}
        <div className="space-y-5">
          <Card className="p-4 border-2 border-border/40 space-y-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
              <Filter size={12} /> Filter Channel
            </span>
            
            <div className="flex flex-col gap-1.5">
              {[
                { id: 'ALL', label: 'All Alerts', labelTa: 'அனைத்து எச்சரிக்கைகள்', count: activeNotifs.length },
                { id: 'UNREAD', label: 'Unread Only', labelTa: 'படிக்காதவை', count: activeNotifs.filter(n => !n.read).length },
                { id: 'CRITICAL_HIGH', label: 'Critical & High', labelTa: 'அதி முக்கிய அபாயங்கள்', count: activeNotifs.filter(n => n.priority === 'CRITICAL' || n.priority === 'HIGH').length },
                { id: 'OPS', label: 'Shop Operations', labelTa: 'கடை செயல்பாடுகள்', count: activeNotifs.filter(n => ['QUOTA_LIMIT', 'SHOP_VOLUME', 'SHIFT', 'QUOTA_RESET', 'REPORT'].includes(n.type)).length },
                { id: 'SECURITY', label: 'Security & Shields', labelTa: 'பாதுகாப்பு & விதிவிலக்கு', count: activeNotifs.filter(n => ['UNDERAGE_ATTEMPT', 'SUSPICIOUS', 'FAMILY_EXCLUSION', 'SELF_EXCLUSION', 'HIGH_RISK', 'OVERRIDE'].includes(n.type)).length }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id as any)}
                  className={cn(
                    "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-all text-xs font-black uppercase tracking-wide",
                    activeFilter === tab.id 
                      ? "bg-primary text-white shadow-md shadow-primary/10" 
                      : "text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary"
                  )}
                >
                  <span>{language === 'ta' ? tab.labelTa : tab.label}</span>
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full font-mono",
                    activeFilter === tab.id ? "bg-white/20 text-white" : "bg-border text-text-muted"
                  )}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          {/* Grouping modes and system logs status */}
          <Card className="p-4 border-2 border-border/40 space-y-3.5">
            <span className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
              <Calendar size={12} /> Stream Grouping
            </span>
            <div className="grid grid-cols-2 bg-bg-surface-2 p-1 rounded-xl border border-border/40 h-10">
              <button 
                onClick={() => setGroupingMode('DATE')}
                className={cn(
                  "rounded-lg text-[9px] font-black uppercase tracking-wider transition-all",
                  groupingMode === 'DATE' ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-primary"
                )}
              >
                Date Grouped
              </button>
              <button 
                onClick={() => setGroupingMode('PRIORITY')}
                className={cn(
                  "rounded-lg text-[9px] font-black uppercase tracking-wider transition-all",
                  groupingMode === 'PRIORITY' ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-primary"
                )}
              >
                Severity Category
              </button>
            </div>
          </Card>
        </div>

        {/* Notifications list feed */}
        <div className="lg:col-span-3 space-y-6">
          <AnimatePresence mode="popLayout">
            {formattedGrouped.length > 0 ? (
              formattedGrouped.map(([groupName, groupItems]) => {
                if (groupItems.length === 0) return null;
                return (
                  <div key={groupName} className="space-y-3">
                    <div className="bg-bg-surface px-4 py-2 rounded-xl inline-flex items-center gap-2 border border-border/50 shadow-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">
                        {groupName} ({groupItems.length})
                      </span>
                    </div>

                    <div className="divide-y divide-border/60 bg-bg-surface rounded-2xl border-2 border-border/40 overflow-hidden shadow-sm">
                      {groupItems.map((n) => {
                        const styleInfo = getPriorityStyle(n.priority);
                        const PriorityIcon = styleInfo.icon;
                        
                        const displayTitle = language === 'ta' && n.titleTa ? n.titleTa : n.title;
                        const displayDesc = language === 'ta' && n.descriptionTa ? n.descriptionTa : n.description;

                        return (
                          <motion.div
                            key={n.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className={cn(
                              "p-5 md:p-6 flex gap-4 md:gap-5 relative transition-all hover:bg-bg-surface-2 group border-l-4",
                              !n.read ? "bg-primary/[0.01]/30 border-l-primary" : "border-l-transparent"
                            )}
                          >
                            {/* Color Tag Bar for unread status */}
                            {!n.read && (
                              <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r" />
                            )}

                            {/* Center Status Icon */}
                            <div 
                              onClick={() => markRead(n.id)}
                              className={cn(
                                "w-11 h-11 md:w-12 md:h-12 rounded-2xl flex items-center justify-center text-lg shadow-sm border shrink-0 bg-bg-surface cursor-pointer select-none self-start mt-0.5",
                                styleInfo.bg
                              )}
                            >
                              {n.icon || "🔔"}
                            </div>

                            {/* Detailed Info Frame */}
                            <div className="flex-1 min-w-0 pr-8">
                              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                                <h3 
                                  onClick={() => markRead(n.id)}
                                  className={cn(
                                    "text-sm md:text-base font-bold tracking-tight text-text-primary cursor-pointer hover:text-primary transition-colors pr-3",
                                    !n.read ? "font-black" : "font-bold text-text-secondary"
                                  )}
                                >
                                  {displayTitle}
                                </h3>
                                
                                <span className="text-[9px] font-bold text-text-muted uppercase shrink-0 font-mono flex items-center gap-1.5 md:self-start md:mt-1">
                                  <Clock size={10} /> {new Date(n.timestamp).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                                </span>
                              </div>

                              <p 
                                onClick={() => markRead(n.id)}
                                className="text-xs md:text-sm text-text-secondary leading-relaxed mt-2 cursor-pointer font-sans"
                              >
                                {displayDesc}
                              </p>

                              {/* Details Bento Grid for Citizen & Shop */}
                              {(n.citizenName || n.shopId || n.source) && (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-3 bg-bg-surface-2/40 p-2.5 rounded-xl border border-border/40 font-mono">
                                  {n.citizenName && (
                                    <div className="flex items-center gap-1.5 text-[10px] text-text-secondary">
                                      <User size={12} className="text-primary opacity-65" />
                                      <span className="font-bold">CITIZEN:</span>
                                      <p className="truncate truncate-w-24 text-text-primary uppercase font-bold">{n.citizenName}</p>
                                    </div>
                                  )}
                                  {n.shopId && (
                                    <div className="flex items-center gap-1.5 text-[10px] text-text-secondary">
                                      <Store size={12} className="text-primary opacity-65" />
                                      <span className="font-bold">SHOP OUTLET:</span>
                                      <p className="font-bold text-text-primary uppercase">{n.shopId}</p>
                                    </div>
                                  )}
                                  {n.source && (
                                    <div className="flex items-center gap-1.5 text-[10px] text-text-secondary col-span-1">
                                      <Clock size={12} className="text-primary opacity-65" />
                                      <span className="font-bold">ORIGIN:</span>
                                      <p className="font-bold text-text-primary uppercase truncate block">{n.source}</p>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Meta Indicators */}
                              <div className="flex flex-wrap items-center gap-2 mt-3 text-text-muted">
                                <span className="px-2 py-0.5 bg-border/40 text-text-secondary rounded-md text-[8px] font-black uppercase font-mono">
                                  TYPE: {n.type}
                                </span>
                                <span className={cn("px-2 py-0.5 rounded-md text-[8px] font-black uppercase font-mono border", styleInfo.bg)}>
                                  SEVERITY: {n.priority}
                                </span>
                                {n.read ? (
                                  <span className="text-[10px] font-mono font-bold text-success/90 flex items-center gap-1 bg-success-bg/15 border border-success/15 px-1.5 py-0.5 rounded">
                                    <CheckCircle2 size={10} /> READ ACKNOWLEDGED
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-mono font-black text-primary flex items-center gap-1 py-0.5 px-1.5 bg-primary/5 rounded border border-primary/10 animate-pulse tracking-wide">
                                    PENDING ACTION
                                  </span>
                                )}
                              </div>

                              {/* AI assistant suggest helper collapsible */}
                              {n.aiSuggestion && (
                                <motion.div 
                                  initial={{ scale: 0.98, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="mt-3.5 p-3.5 bg-purple-500/[0.04] border-2 border-purple-500/10 rounded-2xl relative overflow-hidden"
                                >
                                  <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/[0.03] rounded-full blur-xs" />
                                  <div className="flex items-center gap-1.5 text-[10px] font-black text-purple-600 uppercase tracking-widest mb-1.5">
                                    <Sparkles size={11} className="animate-bounce" /> Copilot Operational Suggestion
                                  </div>
                                  <p className="text-xs text-purple-800 font-bold leading-relaxed font-sans">
                                    {n.aiSuggestion}
                                  </p>
                                </motion.div>
                              )}
                            </div>

                            {/* Trigger actions & read dismiss controls */}
                            <div className="absolute right-4 top-4 md:right-5 md:top-1/2 md:-translate-y-1/2 flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => dismissNotification(n.id)}
                                className="p-2 text-text-secondary hover:bg-error-bg hover:text-error rounded-xl transition-all active:scale-95"
                                title="Dismiss notification"
                              >
                                <X size={16} />
                              </button>
                              <button
                                onClick={() => deleteNotification(n.id)}
                                className="p-2 text-text-secondary hover:bg-error-bg hover:text-error rounded-xl transition-all active:scale-95 group-hover:block"
                                title="Delete from logs permanently"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-24 text-center flex flex-col items-center gap-4 bg-bg-surface rounded-2xl border-2 border-dashed border-border/80">
                <div className="w-16 h-16 rounded-full bg-border/25 flex items-center justify-center text-text-muted scale-110">
                  <Archive size={28} />
                </div>
                <div className="space-y-1">
                  <span className="font-extrabold text-sm uppercase text-text-primary tracking-widest block">Operational Stream Clearance</span>
                  <p className="text-xs text-text-secondary font-medium">All notifications matching this filter have been acknowledged/dismissed.</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};
