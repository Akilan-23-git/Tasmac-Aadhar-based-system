import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Settings as SettingsIcon, Shield, Store, 
  Monitor, Info, Database, Lock, 
  RefreshCw, Globe, Sun, Moon, 
  ChevronRight, Save, LogOut, FileText,
  Bell, Volume2, Sparkles, Sliders, ToggleLeft, ToggleRight, Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';
import { cn } from '../lib/utils';
import { safeStorage } from '../utils/safeStorage';

export const SettingsPage: React.FC = () => {
  const { 
    user, 
    logout, 
    language, 
    setLanguage, 
    addToast, 
    addAuditLog,
    notificationPreferences,
    updateNotificationPreferences
  } = useAppContext();
  const navigate = useNavigate();
  const [dailyLimit, setDailyLimit] = useState(1);
  const [weeklyLimit, setWeeklyLimit] = useState(6);
  const [minAge, setMinAge] = useState(21);
  const [isSyncing, setIsSyncing] = useState(false);

  const [permission, setPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      addToast('warning', 'Browser notifications are not supported on this device.');
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      updateNotificationPreferences({ pushEnabled: true });
      addToast('success', 'Browser notification permission granted successfully!');
    } else if (result === 'denied') {
      updateNotificationPreferences({ pushEnabled: false });
      addToast('error', 'Browser notification permission was denied.');
    }
  };

  const isAdmin = user?.role === UserRole.STATE_ADMIN;

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      addToast('success', 'Terminal synchronized with central database successfully.');
      addAuditLog('SYNC', 'Manual terminal synchronization performed');
    }, 2000);
  };

  const handleSaveQuota = () => {
    addToast('success', 'Quota settings saved and pending approval.');
    addAuditLog('SETTINGS_CHANGED', `Quota rules updated: Daily ${dailyLimit}, Weekly ${weeklyLimit}, Min Age ${minAge}`);
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-32 md:pb-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
        <div>
          <h1 className="text-2xl md:text-3xl font-black md:font-bold tracking-tight text-text-primary uppercase md:normal-case">System Settings</h1>
          <p className="text-text-secondary text-[11px] md:text-sm font-semibold md:font-normal mt-1">Manage system configuration and terminal preferences</p>
        </div>
        <button 
          onClick={logout}
          className="flex items-center justify-center gap-2 px-4 h-11 md:h-12 bg-error-bg text-error border-2 border-error/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-error/10 transition-all active:scale-95"
        >
          <LogOut size={18} />
          Terminally Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          {/* SECTION 1: QUOTA CONFIG (ADMIN ONLY) */}
          <Card className="overflow-hidden p-0 border-2 border-border/40 shadow-sm">
            <div className="p-5 md:p-6 border-b-2 border-border flex items-center justify-between bg-bg-surface-2/30">
              <div className="flex items-center gap-3">
                <Shield className="text-primary" size={20} />
                <h3 className="text-xs md:text-sm font-black uppercase tracking-widest text-text-primary">Quota Configuration</h3>
              </div>
              {!isAdmin && (
                <div className="flex items-center gap-1.5 text-[9px] font-black text-error bg-error-bg px-2.5 py-1 rounded-full ring-1 ring-error/20">
                  <Lock size={12} />
                  RESTRICTED
                </div>
              )}
            </div>
            
            <div className={cn("p-5 md:p-6 space-y-8 transition-all", !isAdmin && "opacity-40 grayscale pointer-events-none")}>
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-end px-1">
                    <label className="text-[11px] font-black uppercase tracking-widest text-text-muted">Daily Limit</label>
                    <span className="text-primary font-black text-lg font-mono">{dailyLimit} UNIT</span>
                  </div>
                  <div className="px-2 py-4 bg-bg-surface-2 rounded-2xl">
                    <input 
                      type="range" min="1" max="3" step="1" 
                      value={dailyLimit} onChange={(e) => setDailyLimit(parseInt(e.target.value))}
                      className="w-full h-8 bg-transparent appearance-none cursor-pointer accent-primary range-thumb-large" 
                    />
                  </div>
                  <div className="flex justify-between px-2 text-[9px] font-black text-text-muted opacity-40">
                    <span>1 BOTTLE</span>
                    <span>3 BOTTLES</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-end px-1">
                    <label className="text-[11px] font-black uppercase tracking-widest text-text-muted">Weekly Max</label>
                    <span className="text-primary font-black text-lg font-mono">{weeklyLimit} UNITS</span>
                  </div>
                  <div className="px-2 py-4 bg-bg-surface-2 rounded-2xl">
                    <input 
                      type="range" min="3" max="10" step="1" 
                      value={weeklyLimit} onChange={(e) => setWeeklyLimit(parseInt(e.target.value))}
                      className="w-full h-8 bg-transparent appearance-none cursor-pointer accent-primary range-thumb-large" 
                    />
                  </div>
                   <div className="flex justify-between px-2 text-[9px] font-black text-text-muted opacity-40">
                    <span>3 UNITS</span>
                    <span>10 UNITS</span>
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <label className="text-[11px] font-black uppercase tracking-widest text-text-muted block px-1">Minimum Age Threshold</label>
                  <div className="flex gap-2">
                    {[18, 21, 25].map((age) => (
                      <button
                        key={age}
                        onClick={() => setMinAge(age)}
                        className={cn(
                          "flex-1 h-12 md:h-14 rounded-xl border-2 font-black transition-all active:scale-95 text-xs md:text-sm tracking-widest",
                          minAge === age ? "border-primary bg-primary text-white shadow-lg shadow-primary/20" : "border-border bg-bg-surface hover:border-text-muted/20 text-text-muted"
                        )}
                      >
                        {age}YRS
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-warning-bg/40 border-2 border-warning/10 p-5 rounded-2xl flex gap-3 text-warning-strong">
                <Info size={20} className="shrink-0 mt-0.5" />
                <p className="text-[10px] md:text-xs font-bold leading-relaxed">
                  <strong>Legislative Notice:</strong> Changes to quota rules require official gazette notification 
                  under Tamil Nadu Prohibition Act (Sec 17-B). Settings will apply after state board approval.
                </p>
              </div>

              <Button className="w-full h-14 md:h-16 gap-2 text-[11px] font-black uppercase tracking-[3px] shadow-xl shadow-primary/20 transition-all active:scale-95" onClick={handleSaveQuota}>
                <Save size={20} />
                Confirm Rule Update
              </Button>
            </div>
            {!isAdmin && (
              <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none p-6">
                <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-2xl max-w-xs border-2 border-border pointer-events-auto text-center transform -rotate-1">
                  <Lock className="mx-auto mb-4 text-error" size={40} />
                  <p className="text-xs font-black uppercase tracking-widest text-text-primary leading-tight">State Admin Auth Required</p>
                  <p className="text-[10px] font-bold text-text-secondary mt-2">Sensitive quota parameters are locked by state protocol.</p>
                </div>
              </div>
            )}
          </Card>

          {/* SECTION 2: SHOP CONFIG */}
          <Card className="p-0 overflow-hidden border-2 border-border/40 shadow-sm">
            <div className="p-5 md:p-6 border-b-2 border-border bg-bg-surface-2/30 flex items-center gap-3">
              <Store className="text-primary" size={20} />
              <h3 className="text-xs md:text-sm font-black uppercase tracking-widest text-text-primary">Shop Protocol</h3>
            </div>
            <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-text-muted uppercase tracking-widest">Display Identifier</label>
                <input type="text" defaultValue="Gandhipuram Shop #1042" className="w-full h-12 bg-bg-surface border-2 border-border rounded-xl px-4 text-sm font-bold outline-none focus:border-gold shadow-sm" />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-text-muted uppercase tracking-widest">Internal UID</label>
                <div className="w-full h-12 bg-bg-surface-2 border-2 border-border/60 rounded-xl px-4 flex items-center text-xs font-mono font-bold opacity-60">TN-CB-1042</div>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-text-muted uppercase tracking-widest">Jurisdictional District</label>
                <select className="w-full h-12 bg-bg-surface border-2 border-border rounded-xl px-4 text-xs font-black uppercase outline-none focus:border-gold appearance-none shadow-sm" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%236B7280\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '14px' }}>
                  <option>Coimbatore Central</option>
                  <option>Chennai Metro</option>
                  <option>Madurai City</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-text-muted uppercase tracking-widest">Window Hours</label>
                <div className="flex items-center gap-2">
                  <input type="time" defaultValue="12:00" className="flex-1 h-12 bg-bg-surface border-2 border-border rounded-xl px-3 text-sm font-bold shadow-sm" />
                  <span className="text-[9px] font-black">TO</span>
                  <input type="time" defaultValue="22:00" className="flex-1 h-12 bg-bg-surface border-2 border-border rounded-xl px-3 text-sm font-bold shadow-sm" />
                </div>
              </div>
              <Button variant="outline" className="md:col-span-2 h-12 md:h-14 font-black uppercase text-[10px] tracking-widest active:scale-[0.98]">Update Shop Registry</Button>
            </div>
          </Card>

          {/* SECTION: ALERT & NOTIFICATION ENGINE */}
          <Card className="p-0 overflow-hidden border-2 border-border/40 shadow-sm">
            <div className="p-5 md:p-6 border-b-2 border-border bg-bg-surface-2/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="text-primary" size={20} />
                <h3 className="text-xs md:text-sm font-black uppercase tracking-widest text-text-primary">Alert & Notification Engine</h3>
              </div>
            </div>
            
            <div className="p-5 md:p-6 space-y-6">
              {/* Delivery Channels */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-text-muted font-mono leading-none">Delivery Channels & Audio</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Push Notifications Toggle */}
                  <div className="flex items-center justify-between p-3.5 bg-bg-surface-2 rounded-2xl border border-border/30">
                    <div>
                      <span className="text-xs font-bold text-text-primary block">Push Notifications</span>
                      <span className="text-[10px] text-text-secondary font-medium mt-0.5 block">Trigger browser and system alert banners</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateNotificationPreferences({ pushEnabled: !notificationPreferences.pushEnabled })}
                      className={cn(
                        "w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none",
                        notificationPreferences.pushEnabled ? "bg-primary" : "bg-border/60"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 rounded-full bg-white transition-transform duration-200",
                        notificationPreferences.pushEnabled ? "translate-x-6" : "translate-x-0"
                      )} />
                    </button>
                  </div>

                  {/* Sound Effects Toggle */}
                  <div className="flex items-center justify-between p-3.5 bg-bg-surface-2 rounded-2xl border border-border/30">
                    <div>
                      <span className="text-xs font-bold text-text-primary block">Alert Sound Effects</span>
                      <span className="text-[10px] text-text-secondary font-medium mt-0.5 block font-sans">Play safety alerts on key verification rules</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateNotificationPreferences({ soundEnabled: !notificationPreferences.soundEnabled })}
                      className={cn(
                        "w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none",
                        notificationPreferences.soundEnabled ? "bg-primary" : "bg-border/60"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 rounded-full bg-white transition-transform duration-200",
                        notificationPreferences.soundEnabled ? "translate-x-6" : "translate-x-0"
                      )} />
                    </button>
                  </div>

                  {/* Browser Notification Permission Status Box */}
                  <div className="md:col-span-2 p-4 bg-bg-surface border border-border rounded-xl space-y-3.5 shadow-sm col-span-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-text-muted">System Permission Status</span>
                      </div>
                      <div>
                        {permission === 'granted' && (
                          <span className="px-2.5 py-1 bg-success/10 border border-success/30 text-success text-[9px] font-black uppercase rounded-full tracking-wider">
                            ● Granted
                          </span>
                        )}
                        {permission === 'default' && (
                          <span className="px-2.5 py-1 bg-warning/10 border border-warning/30 text-warning text-[9px] font-black uppercase rounded-full tracking-wider">
                            ● Action Required
                          </span>
                        )}
                        {permission === 'denied' && (
                          <span className="px-2.5 py-1 bg-error/10 border border-error/30 text-error text-[9px] font-black uppercase rounded-full tracking-wider">
                            ● Denied / Blocked
                          </span>
                        )}
                      </div>
                    </div>

                    {permission === 'default' && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4.5 bg-warning/5 border border-warning/20 rounded-xl">
                        <div className="space-y-1">
                          <span className="text-[11px] font-black text-text-primary uppercase tracking-tighter block">Enable push notifications?</span>
                          <span className="text-[10px] text-text-secondary block font-sans font-medium leading-normal">Allows critical alert notifications to push straight to your desktop window.</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRequestPermission}
                          className="px-4 py-2 bg-primary hover:bg-primary-hover active:scale-95 text-white text-[10px] uppercase font-black tracking-widest rounded-xl transition-all border-none shrink-0"
                        >
                          Request Permission
                        </button>
                      </div>
                    )}

                    {permission === 'denied' && (
                      <div className="p-4 bg-error-bg/70 border border-error/20 rounded-xl space-y-2">
                        <div className="flex items-center gap-2 text-error text-[10px] font-black uppercase tracking-tight">
                          <span>🚨 Instructions to Unlock Notifications:</span>
                        </div>
                        <ol className="list-decimal pl-4 space-y-1 text-[10px] text-text-secondary font-medium leading-relaxed font-mono">
                          <li>Click the <strong className="text-text-primary">Padlock Icon / Tune Icon</strong> in your browser's address bar next to the URL.</li>
                          <li>Locate <strong className="text-text-primary">"Notifications"</strong> under permissions list controls.</li>
                          <li>Switch the permission dropdown selector from <strong className="text-text-primary">"Block"</strong> to <strong className="text-text-primary">"Allow"</strong>.</li>
                          <li>Reload this application window to begin receiving real-time browser push notifications.</li>
                        </ol>
                      </div>
                    )}

                    {permission === 'granted' && (
                      <p className="text-[9px] text-success/80 font-bold leading-normal font-mono pt-1 flex items-center gap-1.5 p-2 bg-success/[0.02] border border-success/10 rounded-xl">
                        ✓ Desktop pushes are registered. Real-time audio and desktop notification banners will now fire seamlessly without focus.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Quiet Hours */}
              <div className="pt-5 border-t border-border/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-text-muted flex items-center gap-1.5 font-mono leading-none">
                      <Clock size={12} /> Quiet Hours Blockout
                    </h4>
                    <p className="text-[10px] text-text-secondary mt-0.5 font-medium font-sans">Auto-suppress non-critical notifications during periods</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateNotificationPreferences({ 
                      quietHours: { 
                        ...notificationPreferences.quietHours, 
                        enabled: !notificationPreferences.quietHours.enabled 
                      } 
                    })}
                    className={cn(
                      "w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none",
                      notificationPreferences.quietHours.enabled ? "bg-primary" : "bg-border/60"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 rounded-full bg-white transition-transform duration-200",
                      notificationPreferences.quietHours.enabled ? "translate-x-6" : "translate-x-0"
                    )} />
                  </button>
                </div>

                {notificationPreferences.quietHours.enabled && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-4 p-3 bg-primary-light/[0.02] border border-primary/10 rounded-2xl"
                  >
                    <div className="flex-1 space-y-1.5">
                      <span className="text-[9px] font-black uppercase text-text-muted block font-mono">Quiet Start Duration</span>
                      <input 
                        type="time" 
                        value={notificationPreferences.quietHours.from} 
                        onChange={(e) => updateNotificationPreferences({ 
                          quietHours: { ...notificationPreferences.quietHours, from: e.target.value } 
                        })}
                        className="w-full h-11 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold font-mono focus:border-primary outline-none"
                      />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <span className="text-[9px] font-black uppercase text-text-muted block font-mono">End Duration</span>
                      <input 
                        type="time" 
                        value={notificationPreferences.quietHours.to} 
                        onChange={(e) => updateNotificationPreferences({ 
                          quietHours: { ...notificationPreferences.quietHours, to: e.target.value } 
                        })}
                        className="w-full h-11 bg-bg-surface border-2 border-border rounded-xl px-3 text-xs font-bold font-mono focus:border-primary outline-none"
                      />
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Notification Toggles by Event Type */}
              <div className="pt-5 border-t border-border/50 space-y-3.5">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-text-muted flex items-center gap-1.5 font-mono leading-none">
                  <Sliders size={12} /> Live Event Subscriptions
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.keys(notificationPreferences.enabledTypes).map((typeKey) => {
                    const formattedLabel = typeKey.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
                    const currentValue = notificationPreferences.enabledTypes[typeKey as keyof typeof notificationPreferences.enabledTypes];
                    return (
                      <div 
                        key={typeKey}
                        className="flex items-center justify-between p-3 border border-border/50 rounded-xl bg-bg-surface-2/30"
                      >
                        <div>
                          <span className="text-xs font-bold text-text-primary block font-mono">{typeKey}</span>
                          <span className="text-[10px] text-text-secondary font-medium font-sans mt-0.5">Alert on {formattedLabel.toLowerCase()}s</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateNotificationPreferences({
                            enabledTypes: {
                              ...notificationPreferences.enabledTypes,
                              [typeKey]: !currentValue
                            }
                          })}
                          className={cn(
                            "w-10 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none",
                            currentValue ? "bg-primary" : "bg-border/60"
                          )}
                        >
                          <div className={cn(
                            "w-4 h-4 rounded-full bg-white transition-transform duration-200",
                            currentValue ? "translate-x-5" : "translate-x-0"
                          )} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Visual Aids Toggles */}
              <div className="pt-5 border-t border-border/50 space-y-4 font-sans">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-text-muted flex items-center gap-1.5 font-mono leading-none">
                  <Sparkles size={12} /> Copilot Visual Aids
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* AI toggles */}
                  <div className="flex items-center justify-between p-3 border border-border/50 rounded-xl bg-bg-surface-2/30">
                    <div>
                      <span className="text-xs font-bold text-text-primary block">AI suggested actions</span>
                      <span className="text-[10px] text-text-secondary font-medium mt-0.5 block">Show smart inline assistance details</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateNotificationPreferences({ showAiSuggestions: !notificationPreferences.showAiSuggestions })}
                      className={cn(
                        "w-10 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none",
                        notificationPreferences.showAiSuggestions ? "bg-primary" : "bg-border/60"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 rounded-full bg-white transition-transform duration-200",
                        notificationPreferences.showAiSuggestions ? "translate-x-5" : "translate-x-0"
                      )} />
                    </button>
                  </div>

                  {/* Group similar alerts toggle */}
                  <div className="flex items-center justify-between p-3 border border-border/50 rounded-xl bg-bg-surface-2/30">
                    <div>
                      <span className="text-xs font-bold text-text-primary block">Group repetitive items</span>
                      <span className="text-[10px] text-text-secondary font-medium mt-0.5 block font-sans">Apply multi-view categorizations</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateNotificationPreferences({ groupSimilar: !notificationPreferences.groupSimilar })}
                      className={cn(
                        "w-10 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none",
                        notificationPreferences.groupSimilar ? "bg-primary" : "bg-border/60"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 rounded-full bg-white transition-transform duration-200",
                        notificationPreferences.groupSimilar ? "translate-x-5" : "translate-x-0"
                      )} />
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </Card>
        </div>

        <div className="space-y-6 md:space-y-8">
          {/* SECTION 3: DISPLAY */}
          <Card className="p-0 overflow-hidden border-2 border-border/40 shadow-sm">
            <div className="p-5 md:p-6 border-b-2 border-border bg-bg-surface-2/30 flex items-center gap-3">
              <Monitor className="text-primary" size={20} />
              <h3 className="text-xs md:text-sm font-black uppercase tracking-widest text-text-primary">Interface</h3>
            </div>
            <div className="p-5 md:p-6 space-y-6">
              <div className="flex flex-col gap-3">
                <p className="text-[11px] font-black uppercase tracking-widest text-text-muted">System Theme</p>
                <div className="flex bg-bg-surface-2 rounded-2xl p-1.5 border-2 border-border/40 h-14">
                  <button className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-white shadow-lg text-primary font-black text-[10px] tracking-widest">
                    <Sun size={18} /> LIGHT
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 rounded-xl text-text-muted font-black text-[10px] tracking-widest">
                    <Moon size={18} /> DARK
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <p className="text-[11px] font-black uppercase tracking-widest text-text-muted">Locale Language</p>
                <div className="flex bg-bg-surface-2 rounded-2xl p-1.5 border-2 border-border/40 h-14">
                  <button 
                    onClick={() => setLanguage('en')}
                    className={cn(
                      "flex-1 flex items-center justify-center rounded-xl font-black text-[10px] tracking-widest transition-all",
                      language === 'en' ? "bg-primary text-white shadow-lg" : "text-text-muted"
                    )}
                  >
                    ENGLISH
                  </button>
                  <button 
                    onClick={() => setLanguage('ta')}
                    className={cn(
                      "flex-1 flex items-center justify-center rounded-xl font-black text-[10px] tracking-widest transition-all",
                      language === 'ta' ? "bg-primary text-white shadow-lg" : "text-text-muted"
                    )}
                  >
                    தமிழ்
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t-2 border-border flex flex-col gap-3">
                <p className="text-[11px] font-black uppercase tracking-widest text-text-muted">Onboarding Engine</p>
                <button 
                  onClick={() => {
                    safeStorage.removeItem('tnpds_onboarding_seen');
                    navigate('/splash');
                  }}
                  className="w-full h-12 bg-bg-surface-2 border-2 border-border/60 rounded-xl text-[10px] font-black uppercase tracking-[2px] transition-all active:scale-95 text-text-primary"
                >
                  Restart Presentation
                </button>
              </div>
            </div>
          </Card>

          {/* SECTION 4: SYSTEM INFO */}
          <Card className="p-0 overflow-hidden border-2 border-border/40 shadow-sm border-b-primary/20">
            <div className="p-5 md:p-6 border-b-2 border-border bg-bg-surface-2/30 flex items-center gap-3">
              <Database className="text-primary" size={20} />
              <h3 className="text-xs md:text-sm font-black uppercase tracking-widest text-text-primary">Authority Status</h3>
            </div>
            <div className="p-5 md:p-6 space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-border/40">
                <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">Terminal UID</span>
                <span className="font-mono font-black text-xs">TN-CB-1042</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/40">
                <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">Engine Ver</span>
                <span className="font-black text-xs text-primary">v1.2.0-HQ</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">State Sync</span>
                <span className="text-success font-black text-[10px] flex items-center gap-1.5 uppercase bg-success-bg px-2 py-0.5 rounded tracking-tighter">
                  <div className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
                  Optimal
                </span>
              </div>
              <div className="pt-4">
                <Button 
                  variant="outline" 
                  className="w-full h-14 gap-2 text-[10px] font-black uppercase tracking-widest" 
                  onClick={handleSync}
                  disabled={isSyncing}
                >
                  <RefreshCw size={18} className={isSyncing ? 'animate-spin' : ''} />
                  {isSyncing ? 'Re-validating...' : 'Force Global Sync'}
                </Button>
              </div>
              
              <div className="pt-4 border-t-2 border-border space-y-3">
                <h4 className="text-[9px] font-black text-text-muted uppercase tracking-[2px]">Audit Trail Control</h4>
                <div 
                  className="flex items-center justify-between group cursor-pointer h-12 bg-bg-surface-2 rounded-xl px-4 border border-border/40 active:scale-95 transition-all" 
                  onClick={() => isAdmin ? navigate('/audit') : addToast('info', 'Audit log export started...')}
                >
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="text-primary opacity-60" />
                    <span className="text-[11px] font-black text-text-primary uppercase tracking-tight">{isAdmin ? 'View Secretary Audit Log' : 'Export Daily Log (CSV)'}</span>
                  </div>
                  <ChevronRight size={16} className="text-text-muted group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </Card>

          {/* SECTION 5: ABOUT */}
          <div className="text-center px-4 space-y-3 opacity-60">
            <p className="text-[9px] text-text-muted font-bold leading-relaxed uppercase tracking-tighter">
              Notice: This system is governed by the Tamil Nadu State Marketing Corporation Ltd. 
              Unauthorized access to this terminal is a punishable offense under national cyber laws.
            </p>
            <div className="flex items-center justify-center gap-4 text-[9px] font-black uppercase tracking-[2px] text-text-muted">
               <span>PDS-LCS PRO</span>
               <div className="w-1 h-1 rounded-full bg-border" />
               <span>EST. 2024</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
