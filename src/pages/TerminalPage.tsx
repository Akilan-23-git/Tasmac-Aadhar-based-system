import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { 
  Search, 
  CreditCard, Fingerprint, Smartphone, CheckCircle2,
  Package, Printer, RefreshCw, ChevronDown, ChevronUp,
  Stethoscope, Clock, ShieldAlert, HeartPulse, History,
  Info, ShieldCheck, AlertTriangle, XCircle, Map as MapIcon,
  FileText as FileTextIcon, Lock, ShoppingCart, Download, Monitor
} from 'lucide-react';
import QRCode from 'qrcode';
import { Card } from '../components/Card';
import { StatusChip } from '../components/StatusChip';
import { AadhaarDisplay } from '../components/AadhaarDisplay';
import { RiskGauge } from '../components/RiskGauge';
import { WeekBar } from '../components/WeekBar';
import { CITIZENS, PRODUCTS, DRY_DAYS } from '../data/mockData';
import { Citizen, Product, Transaction } from '../types';
import { checkQuota, calculateAge, calculateRiskScore } from '../services/terminalService';
import { cn } from '../lib/utils';
import { jsPDF } from 'jspdf';
import { useAppContext } from '../context/AppContext';
import { Emblem, EMBLEM_URL, BASE64_EMBLEM } from '../components/Emblem';

// --- Sub-components ---

const TerminalHeader = () => {
  const { t } = useTranslation();
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight">{t('nav.shopTerminal')}</h1>
      <p className="text-text-secondary text-sm">Scan Aadhaar or enter manually to check purchase eligibility</p>
      <div className="mt-3 inline-flex items-center gap-2 px-2 py-1 bg-success-bg text-success text-[10px] font-bold rounded-full border border-success/20">
        <div className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
        TERMINAL ACTIVE
      </div>
    </div>
  );
};

const SessionSummary = () => (
  <Card className="mt-6 bg-bg-surface-2/50 border-dashed">
    <h3 className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-3 flex items-center gap-2">
      <Clock size={12} /> Today's Session Summary
    </h3>
    <div className="grid grid-cols-2 gap-4">
      {[
        { label: 'Verifications', value: 14, color: 'text-text-primary' },
        { label: 'Dispensed', value: 9, color: 'text-success' },
        { label: 'Blocked', value: 3, color: 'text-error' },
        { label: 'Underage', value: 2, color: 'text-warning' },
      ].map(stat => (
        <div key={stat.label}>
          <div className="text-[10px] text-text-secondary">{stat.label}</div>
          <div className={cn("text-lg font-mono font-bold", stat.color)}>{stat.value}</div>
        </div>
      ))}
    </div>
  </Card>
);

// --- Main Page ---

export const TerminalPage: React.FC = () => {
  const [aadhaar, setAadhaar] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [currentCitizen, setCurrentCitizen] = useState<Citizen | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDispensing, setIsDispensing] = useState(false);
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);
  const [receipt, setReceipt] = useState<any | null>(null);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const { t } = useTranslation();
  const { addAuditLog, addToast, addNotification } = useAppContext();
  
  const underageAttemptsRef = React.useRef<Array<{ timestamp: Date, citizenId: string }>>([]);

  const onPurchaseDispensed = (citizen: Citizen, item: string, shopId: string) => {
    const weekUsed = checkQuota(citizen).weeklyUsed;

    // Always create a base transaction notification
    addNotification({
      type: "QUOTA_LIMIT",
      priority: "NORMAL",
      title: `Purchase Dispensed — ${citizen.name}`,
      titleTa: `கொள்முதல் வழங்கப்பட்டது — ${citizen.name}`,
      description: `${item} dispensed to ${citizen.name}. Weekly quota: ${weekUsed}/6 used.`,
      descriptionTa: `${citizen.name} அவர்களுக்கு ${item} வழங்கப்பட்டது. வாராந்திர ஒதுக்கீடு: ${weekUsed}/6 பயன்படுத்தப்பட்டது.`,
      icon: "✅",
      color: "#22c55e",
      citizenId: citizen.id,
      citizenName: citizen.name,
      shopId: shopId,
      role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
      source: "DISPENSE_ACTION",
      actions: [
        { label: "View Citizen", labelTa: "குடிமகன் பார்", type: "navigate", target: "/lookup", style: "primary" }
      ]
    });

    // If citizen now at 5/6 weekly — warning
    if (weekUsed === 5) {
      addNotification({
        type: "QUOTA_LIMIT",
        priority: "HIGH",
        title: `Quota Warning — ${citizen.name}`,
        titleTa: `ஒதுக்கீடு எச்சரிக்கை — ${citizen.name}`,
        description: `${citizen.name} has used 5 of 6 weekly bottles. Only 1 remaining this week.`,
        descriptionTa: `${citizen.name} வாரத்தின் 6 பாட்டில்களில் 5 பயன்படுத்தியுள்ளார். இந்த வாரம் 1 மட்டுமே மீதமுள்ளது.`,
        icon: "⚠️",
        color: "#f59e0b",
        citizenId: citizen.id,
        citizenName: citizen.name,
        role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
        source: "QUOTA_WARNING",
        actions: [
          { label: "View Profile", labelTa: "சுயவிவரம் பார்", type: "navigate", target: "/lookup", style: "primary" }
        ]
      });
    }

    // If citizen now at 6/6 weekly — limit reached
    if (weekUsed === 6) {
      addNotification({
        type: "QUOTA_LIMIT",
        priority: "HIGH",
        title: `Weekly Limit Reached — ${citizen.name}`,
        titleTa: `வாராந்திர வரம்பு நிறைந்தது — ${citizen.name}`,
        description: `${citizen.name} has reached the weekly limit of 6 bottles. Next eligible: next Monday.`,
        descriptionTa: `${citizen.name} 6 பாட்டில்களின் வாராந்திர வரம்பை எட்டியுள்ளார். அடுத்த திங்கட்கிழமை தகுதி பெறுவார்.`,
        icon: "🚫",
        color: "#ef4444",
        citizenId: citizen.id,
        citizenName: citizen.name,
        role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
        source: "WEEKLY_LIMIT",
        actions: [
          { label: "View Profile", labelTa: "சுயவிவரம் பார்", type: "navigate", target: "/lookup", style: "primary" },
          { label: "View History", labelTa: "வரலாறு பார்", type: "navigate", target: "/logs", style: "secondary" }
        ]
      });
    }
  };

  const onPurchaseBlocked = (citizen: Citizen, reason: string | undefined) => {
    addNotification({
      type: "QUOTA_LIMIT",
      priority: "NORMAL",
      title: `Purchase Blocked — ${citizen.name}`,
      titleTa: `கொள்முதல் தடுக்கப்பட்டது — ${citizen.name}`,
      description: `${citizen.name} denied purchase. Reason: ${
        reason === "DAILY_LIMIT" 
          ? "Daily quota of 1 bottle already reached" 
          : reason === "WEEKLY_LIMIT"
          ? "Weekly quota of 6 bottles exhausted"
          : reason === "SELF_EXCLUDED"
          ? "Citizen has registered self-exclusion"
          : "Purchase not permitted"
      }.`,
      descriptionTa: `${citizen.name} கொள்முதல் மறுக்கப்பட்டது. காரணம்: ${
        reason === "DAILY_LIMIT"
          ? "தினசரி 1 பாட்டில் ஒதுக்கீடு நிறைந்தது"
          : reason === "WEEKLY_LIMIT"
          ? "வாராந்திர 6 பாட்டில் ஒதுக்கீடு தீர்ந்தது"
          : "கொள்முதல் அனுமதிக்கப்படவில்லை"
      }.`,
      icon: "⊘",
      color: "#f59e0b",
      citizenId: citizen.id,
      citizenName: citizen.name,
      source: "BLOCK_ACTION",
      role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
      actions: [
        { label: "View Citizen", labelTa: "குடிமகன் பார்", type: "navigate", target: "/lookup", style: "primary" }
      ]
    });
  };

  const onUnderageBlocked = (citizen: Citizen) => {
    underageAttemptsRef.current.push({ timestamp: new Date(), citizenId: citizen.id });
    
    // Remove older attempts (> 1hr)
    const oneHourAgo = new Date(Date.now() - 3600000);
    const recentAttempts = underageAttemptsRef.current.filter(a => a.timestamp > oneHourAgo);
    underageAttemptsRef.current = recentAttempts;

    addNotification({
      type: "UNDERAGE_ATTEMPT",
      priority: "HIGH",
      title: "Underage Attempt Blocked",
      titleTa: "வயது குறைந்தோர் முயற்சி தடுக்கப்பட்டது",
      description: `${citizen.name} (age ${calculateAge(citizen.dob)}) attempted purchase. Minimum age is 21. Access denied.`,
      descriptionTa: `${citizen.name} (வயது ${calculateAge(citizen.dob)}) வாங்க முயன்றார். குறைந்தபட்ச வயது 21. அணுகல் மறுக்கப்பட்டது.`,
      icon: "🚫",
      color: "#ef4444",
      citizenId: citizen.id,
      citizenName: citizen.name,
      source: "UNDERAGE_BLOCK",
      role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
      actions: [
        { label: "View Logs", labelTa: "பதிவுகள் பார்", type: "navigate", target: "/logs", style: "primary" }
      ]
    });

    if (recentAttempts.length >= 3 && recentAttempts.length % 3 === 0) {
      addNotification({
        type: "UNDERAGE_ATTEMPT",
        priority: "CRITICAL",
        title: `ALERT: ${recentAttempts.length} Underage Attempts This Hour`,
        titleTa: `எச்சரிக்கை: இந்த மணி நேரத்தில் ${recentAttempts.length} வயது குறைந்தோர் முயற்சிகள்`,
        description: `${recentAttempts.length} underage purchase attempts detected at this terminal in the last hour. Access logs to review patterns.`,
        descriptionTa: `கடந்த ஒரு மணி நேரத்தில் இந்த முனையத்தில் ${recentAttempts.length} வயது குறைந்தோர் முயற்சிகள் கண்டறியப்பட்டன.`,
        icon: "🚨",
        color: "#ef4444",
        source: "UNDERAGE_CLUSTER",
        role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
        actions: [
          { label: "View All Logs", labelTa: "அனைத்து பதிவுகள்", type: "navigate", target: "/logs", style: "primary" }
        ],
        aiSuggestion: `${recentAttempts.length} underage attempts in 1 hour is significantly above average. Recommend immediate supervisor review and possible law enforcement notification.`
      });
    }
  };

  const onRiskScoreUpdated = (citizen: Citizen, oldScore: number, newScore: number) => {
    const crossedModerate = oldScore < 31 && newScore >= 31;
    const crossedHigh = oldScore < 61 && newScore >= 61;
    const highAndIncreasing = oldScore >= 61 && newScore >= oldScore + 10;

    if (crossedModerate) {
      addNotification({
        type: "HIGH_RISK",
        priority: "NORMAL",
        title: `Risk Level Increased — ${citizen.name}`,
        titleTa: `ஆபத்து நிலை உயர்ந்தது — ${citizen.name}`,
        description: `${citizen.name}'s risk score has entered MODERATE zone (${newScore}/100). Monitor purchase frequency.`,
        descriptionTa: `${citizen.name} அவர்களின் ஆபத்து மதிப்பெண் நடுத்தர மண்டலத்தில் (${newScore}/100) நுழைந்துள்ளது.`,
        icon: "📊",
        color: "#f59e0b",
        citizenId: citizen.id,
        citizenName: citizen.name,
        source: "RISK_THRESHOLD",
        role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
        actions: [
          { label: "View Profile", labelTa: "சுயவிவரம் பார்", type: "navigate", target: "/lookup", style: "primary" }
        ]
      });
    }

    if (crossedHigh) {
      addNotification({
        type: "HIGH_RISK",
        priority: "HIGH",
        title: `CRITICAL Risk Zone — ${citizen.name}`,
        titleTa: `அபாயகரமான ஆபத்து மண்டலம் — ${citizen.name}`,
        description: `${citizen.name}'s risk score has entered HIGH zone (${newScore}/100). Referral recommended.`,
        descriptionTa: `${citizen.name} அவர்களின் ஆபத்து மதிப்பெண் அதிக மண்டலத்தில் (${newScore}/100) உள்ளது.`,
        icon: "🚨",
        color: "#ef4444",
        citizenId: citizen.id,
        citizenName: citizen.name,
        source: "RISK_THRESHOLD",
        role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
        actions: [
          { label: "View Profile", labelTa: "சுயவிவரம் பார்", type: "navigate", target: "/lookup", style: "primary" },
          { label: "Counseling", labelTa: "ஆலோசனை", type: "function", target: "openReferralModal", style: "danger" }
        ]
      });
    }

    if (highAndIncreasing) {
      addNotification({
        type: "HIGH_RISK",
        priority: "HIGH",
        title: `Rapid Risk Escalation — ${citizen.name}`,
        titleTa: `வேகமான ஆபத்து அதிகரிப்பு — ${citizen.name}`,
        description: `${citizen.name}'s risk score escalated from ${oldScore} to ${newScore} (+${newScore - oldScore}).`,
        descriptionTa: `${citizen.name} ஆபத்து மதிப்பெண் வேகமாக உயர்ந்துள்ளது ${oldScore} லிருந்து ${newScore} க்கு.`,
        icon: "📈",
        color: "#ef4444",
        citizenId: citizen.id,
        citizenName: citizen.name,
        source: "RISK_ESCALATION",
        role: ["SHOP_SUPERVISOR", "DISTRICT_OFFICER", "STATE_ADMIN"],
        actions: [
          { label: "View History", labelTa: "வரலாறு பார்", type: "navigate", target: "/logs", style: "secondary" }
        ]
      });
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isTodayDry = DRY_DAYS.some(d => d.date === todayStr);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const isTomorrowDry = DRY_DAYS.some(d => d.date === tomorrowStr);
  const dryReason = DRY_DAYS.find(d => d.date === todayStr)?.reason || DRY_DAYS.find(d => d.date === tomorrowStr)?.reason;

  // Auto-format Aadhaar
  const handleAadhaarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isTodayDry) return;
    const val = e.target.value.replace(/\D/g, '').slice(0, 12);
    setAadhaar(val);
  };

  const formattedAadhaar = aadhaar.replace(/(\d{4})(?=\d)/g, '$1 ');

  const handleVerify = () => {
    if (aadhaar.length < 12) return;
    setIsVerifying(true);
    setReceipt(null);
    setSelectedProduct(null);
    setCurrentCitizen(null);

    // Simulate server delay
    setTimeout(() => {
      const citizen = CITIZENS.find(c => c.id === aadhaar);
      if (citizen) {
        setCurrentCitizen(citizen);
        addAuditLog('CITIZEN_VERIFIED', `Citizen ${citizen.name} verified`, citizen.id);
        
        // Quota Block Checks
        const quot = checkQuota(citizen);
        if (!quot.eligible) {
          if (quot.reason === 'UNDERAGE') {
            onUnderageBlocked(citizen);
          } else {
            onPurchaseBlocked(citizen, quot.reason);
          }
        }
      } else {
        addToast('error', 'Aadhaar record not found in TNPDS database.');
        addAuditLog('VERIFICATION_FAILED', `Unknown Aadhaar attempted: ${aadhaar}`);
      }
      setIsVerifying(false);
    }, 1800);
  };

  const generateTxnId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const random = Array.from({length: 8}, () => 
      chars[Math.floor(Math.random() * chars.length)]).join('');
    return `TN-${random}`;
  };

  const generateQR = async (txnData: any) => {
    try {
      const qrString = JSON.stringify(txnData);
      const url = await QRCode.toDataURL(qrString, {
        width: 160,
        margin: 2,
        color: {
          dark: '#1a1a1a',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'M'
      });
      return url;
    } catch (err) {
      console.error('QR generation failed:', err);
      return null;
    }
  };

  const handleDispense = async () => {
    if (!currentCitizen || !selectedProduct) return;
    setIsDispensing(true);
    
    // Simulate mechanical delay
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const txnId = generateTxnId();
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const txnData = {
      txnId: txnId,
      date: dateStr,
      time: timeStr,
      shop: "TN-CB-1042",
      shopName: "Gandhipuram TASMAC",
      item: selectedProduct.label,
      citizenMasked: `${currentCitizen.id.substring(0, 4)} XXXX XXXX`,
      status: "DISPENSED",
      verifyUrl: `tasmac-demo.app/verify/${txnId}`
    };

    setIsGeneratingQR(true);
    const qrDataUrl = await generateQR(txnData);
    setIsGeneratingQR(false);

    const newTxn: Transaction = {
      id: txnId,
      txnId: txnId,
      date: dateStr,
      time: timeStr,
      shopId: "TN-CB-1042",
      shopName: "Gandhipuram TASMAC",
      productId: selectedProduct.id,
      productName: selectedProduct.label,
      status: 'SUCCESS',
      citizenName: currentCitizen.name,
      citizenAadhaar: currentCitizen.id,
      qrDataUrl: qrDataUrl || undefined
    };

    const oldRisk = calculateRiskScore(currentCitizen).score;

    const updatedCitizen = {
      ...currentCitizen,
      history: [newTxn, ...currentCitizen.history]
    };
    setCurrentCitizen(updatedCitizen);

    // Persist in mockData array for the active session
    const citizenIdx = CITIZENS.findIndex(c => c.id === currentCitizen.id);
    if (citizenIdx !== -1) {
      CITIZENS[citizenIdx].history = [newTxn, ...CITIZENS[citizenIdx].history];
    }

    const newRisk = calculateRiskScore(updatedCitizen).score;

    setReceipt({
      id: txnId,
      citizen: updatedCitizen,
      product: selectedProduct,
      timestamp: now.toLocaleString(),
      qrDataUrl: qrDataUrl
    });

    setIsDispensing(false);
    addToast('success', `${selectedProduct.label} dispensed successfully.`);
    addAuditLog('PURCHASE_ALLOWED', `1 bottle ${selectedProduct.label} dispensed to ${currentCitizen.name}`, currentCitizen.id);

    // Triggers
    onPurchaseDispensed(updatedCitizen, selectedProduct.label, "TN-CB-1042");
    onRiskScoreUpdated(currentCitizen, oldRisk, newRisk);
  };

  const generateReferralPDF = (citizen: Citizen) => {
    const doc = new jsPDF();
    const risk = calculateRiskScore(citizen);
    
    // Add TN Emblem via Base64 to bypass CORS
    try {
      doc.addImage(BASE64_EMBLEM, 'PNG', 15, 10, 20, 20);
    } catch (e) {
      console.warn("Could not add emblem to PDF", e);
      // Fallback text if image fails
      doc.setFontSize(8);
      doc.text("TN GOVT", 15, 20);
    }
    
    doc.setFontSize(18);
    doc.setTextColor(139, 0, 0); // #8B0000
    doc.setFont("helvetica", "bold");
    doc.text("தமிழ்நாடு அரசு", 40, 20);
    doc.setFontSize(14);
    doc.text("Government of Tamil Nadu", 40, 28);
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text("TASMAC — DE-ADDICTION REFERRAL SLIP", 105, 45, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Ref ID: REF-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, 10, 55);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 10, 60);
    
    doc.setDrawColor(200, 169, 81); // Gold
    doc.setLineWidth(1);
    doc.line(10, 65, 200, 65);
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("CITIZEN DETAILS", 10, 75);
    doc.setFontSize(10);
    doc.text(`Name: ${citizen.name}`, 20, 85);
    doc.text(`Aadhaar: ${citizen.id.substring(0, 4)} XXXX XXXX`, 20, 90);
    doc.text(`Risk Score: ${risk.score}/100`, 20, 95);
    
    doc.text("REFERRAL REASON & CLINICAL OBSERVATION", 10, 110);
    risk.factors.forEach((f, i) => {
      doc.text(`- ${f.name} (+${f.points} pts)`, 20, 120 + (i * 7));
    });
    
    doc.text("ASSIGNED CENTRE", 10, 150);
    doc.setFont("helvetica", "bold");
    doc.text("TASMAC De-addiction Centre, Coimbatore", 20, 160);
    doc.setFont("helvetica", "normal");
    doc.text("42, Avinashi Road, Coimbatore - 641018", 20, 165);
    doc.text("Phone: 0422-2231456", 20, 170);
    
    doc.setLineWidth(0.5);
    doc.line(10, 250, 60, 250);
    doc.text("Referring Officer Signature", 10, 255);
    doc.text(`Staff ID: OFF-1042-A`, 10, 260);
    
    doc.setFontSize(8);
    doc.text("This document is cryptographically signed by TNPDS Welfare Module.", 105, 280, { align: 'center' });
    doc.text("Issued under Tamil Nadu Prohibition Act, 1937", 105, 285, { align: 'center' });
    
    doc.save(`Referral_${citizen.name.replace(' ', '_')}.pdf`);
  };

  const quota = currentCitizen ? checkQuota(currentCitizen) : null;
  const risk = currentCitizen ? calculateRiskScore(currentCitizen) : null;
  const age = currentCitizen ? calculateAge(currentCitizen.dob) : 0;

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {isTodayDry && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="bg-error text-white p-4 rounded-2xl flex items-center justify-center gap-3 font-bold shadow-lg shadow-error/20 mb-6"
          >
            <Lock size={20} />
            <span>🔒 DRY DAY DETECTED — Terminal is Locked. Reason: {dryReason}</span>
          </motion.div>
        )}
        {!isTodayDry && isTomorrowDry && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="bg-warning text-white p-4 rounded-2xl flex items-center justify-center gap-3 font-bold shadow-lg shadow-warning/20 mb-6"
          >
            <AlertTriangle size={20} />
            <span>⚠ Tomorrow is a Dry Day ({dryReason}). Terminal will lock in 06h 23m 14s.</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn("grid grid-cols-1 xl:grid-cols-12 gap-8 transition-all duration-500", isTodayDry && "opacity-50 grayscale pointer-events-none")}>
      {/* LEFT COLUMN */}
      <div className="xl:col-span-5 space-y-6">
        <TerminalHeader />
        
        <Card className="p-5 md:p-6 space-y-4 md:space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] md:text-[15px] font-bold uppercase tracking-widest text-text-primary flex items-center gap-2">
              <Monitor size={16} /> Citizen Verification
            </h2>
            <div className="bg-success-bg text-success px-2 py-1 rounded-full text-[10px] font-black flex items-center gap-1.5 border border-success/20">
              <div className="w-1.5 h-1.5 bg-success rounded-full" /> ACTIVE
            </div>
          </div>

          <div className="relative">
            <input
              type="text"
              id="aadhaar-input"
              inputMode="numeric"
              aria-label="Enter 12-digit Aadhaar"
              value={formattedAadhaar}
              onChange={handleAadhaarChange}
              placeholder="Enter 12-digit Aadhaar"
              className="w-full bg-bg-surface-2 border-2 border-border focus:border-gold outline-none p-4 md:p-5 rounded-2xl font-mono text-2xl md:text-3xl text-center tracking-[4px] md:tracking-[8px] text-text-primary transition-all pr-4"
            />
          </div>

          {/* Aadhaar Dots Progress */}
          <div className="flex justify-center gap-2 md:gap-3 py-1">
             {Array.from({ length: 12 }).map((_, i) => (
               <div 
                key={i} 
                className={cn(
                  "w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-300",
                  i < aadhaar.length ? "bg-gold scale-110 shadow-[0_0_8px_rgba(200,169,81,0.5)]" : "bg-border/30 border border-border"
                )}
               />
             ))}
          </div>

          <div className="pt-2 space-y-3">
            <div className="text-[10px] font-black text-text-muted uppercase tracking-[2px]">Quick Test Cases</div>
            <div className="flex overflow-x-auto gap-2 pb-2 -mx-1 px-1 no-scrollbar whitespace-nowrap snap-x">
              {[
                { label: '🏪 Ready (Eligible)', id: '987654321098', color: 'hover:border-success hover:text-success' },
                { label: '👶 Underage', id: '111122223333', color: 'hover:border-warning hover:text-warning' },
                { label: '⊘ Limit (Daily)', id: '123456789012', color: 'hover:border-error hover:text-error' },
                { label: '⛔ Limit (Weekly)', id: '555566667777', color: 'hover:border-error hover:text-error' },
                { label: '🛑 Self-Excluded', id: '444455556666', color: 'hover:border-error hover:text-error' },
              ].map(chip => (
                <button
                  key={chip.id}
                  onClick={() => setAadhaar(chip.id)}
                  className={cn(
                    "px-4 py-2 rounded-full border border-border bg-bg-surface-2 text-[11px] font-bold transition-all shadow-sm snap-start shrink-0 active:scale-95",
                    chip.color
                  )}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleVerify}
            disabled={aadhaar.length < 12 || isVerifying}
            className={cn(
              "w-full h-14 md:h-16 rounded-2xl font-black text-sm uppercase tracking-[2px] flex items-center justify-center gap-3 transition-all relative overflow-hidden",
              aadhaar.length === 12 
                ? "bg-primary text-white hover:bg-primary-hover shadow-xl active:scale-95" 
                : "bg-bg-surface-2 text-text-muted cursor-not-allowed opacity-50"
            )}
          >
            {isVerifying ? (
              <div className="flex items-center gap-3 normal-case font-bold">
                <RefreshCw size={20} className="animate-spin" />
                <span className="animate-pulse">Verifying UIDAI Records...</span>
              </div>
            ) : (
              <>
                <CheckCircle2 size={24} />
                VERIFY CITIZEN
              </>
            )}
          </button>
          
          <p className="text-[9px] text-center text-text-muted italic hidden md:block">
            All verifications are logged under IT Act 2000, Section 43A as mandated by TN Legal framework.
          </p>
        </Card>

        <div className="hidden xl:block">
          <SessionSummary />
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="xl:col-span-7 pb-24 md:pb-0">
        <AnimatePresence mode="wait">
          {!currentCitizen && !isVerifying && !receipt && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="h-full flex flex-col items-center justify-center text-center p-12 space-y-4 opacity-40 grayscale"
            >
              <div className="w-24 h-24 rounded-full border-4 border-dashed border-text-muted flex items-center justify-center mb-2">
                <Smartphone size={48} />
              </div>
              <h2 className="text-xl font-bold">Ready for Verification</h2>
              <p className="max-w-xs text-sm">Please enter or scan an Aadhaar number to load citizen details and quota eligibility.</p>
            </motion.div>
          )}

          {currentCitizen && !receipt && (
            <motion.div
              key={currentCitizen.id}
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="space-y-4 md:space-y-6"
            >
              <Card className="p-0 overflow-hidden relative border-none shadow-2xl md:rounded-[24px]">
                {/* Status Strip */}
                <div className={cn(
                  "py-3 md:py-4 px-6 flex items-center gap-3 text-[11px] md:text-xs font-black tracking-[2px] text-white uppercase",
                  !quota?.eligible && quota?.reason === 'UNDERAGE' && "bg-warning",
                  !quota?.eligible && quota?.reason === 'DAILY_LIMIT' && "bg-warning",
                  !quota?.eligible && quota?.reason === 'WEEKLY_LIMIT' && "bg-error",
                  !quota?.eligible && quota?.reason === 'SELF_EXCLUDED' && "bg-error",
                  quota?.eligible && "bg-success"
                )}>
                  {!quota?.eligible ? (
                    <>
                      <XCircle size={20} />
                      {quota?.reason?.replace('_', ' ')} — PURCHASE BLOCKED
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={20} />
                      ELIGIBLE FOR PURCHASE
                    </>
                  )}
                </div>

                <div className="p-5 md:p-8 space-y-6">
                  {/* Bio */}
                  <div className="flex flex-row items-center gap-4 md:gap-6">
                    <div className="w-16 h-16 md:w-24 md:h-24 rounded-2xl md:rounded-[32px] bg-primary-light border-2 border-primary/20 flex items-center justify-center text-2xl md:text-4xl font-bold text-primary shrink-0">
                      {currentCitizen.photo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                        <h2 className="text-xl md:text-3xl font-black text-text-primary tracking-tight leading-tight truncate">{currentCitizen.name}</h2>
                        <StatusChip className="w-fit" status={quota?.eligible ? "ALLOWED" : (quota?.reason === 'UNDERAGE' ? 'UNDERAGE' : 'BLOCKED')} />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs md:text-sm font-semibold text-text-muted">
                         <span className="flex items-center gap-1">🎂 {age} YRS</span>
                         <span className="flex items-center gap-1">📍 {currentCitizen.district}</span>
                         <span className="flex items-center gap-1 font-mono tracking-tight text-text-primary opacity-60 italic">
                             ID: {currentCitizen.id.substring(0, 4)}••••{currentCitizen.id.slice(-4)}
                         </span>
                      </div>
                    </div>
                  </div>

                  {/* System Message Box */}
                  <div className={cn(
                    "p-4 rounded-2xl border-2 flex gap-4 transition-all duration-300",
                    quota?.eligible ? "bg-success-bg border-success/10 text-success" : "bg-error-bg border-error/10 text-error"
                  )}>
                    <div className="shrink-0 p-2 rounded-xl bg-white/20">
                        {quota?.eligible ? <CheckCircle2 size={24} /> : <ShieldAlert size={24} />}
                    </div>
                    <div className="text-sm">
                      <p className="font-black uppercase tracking-widest text-[10px] mb-1">Electronic Verification Decision</p>
                      <p className="font-semibold leading-relaxed">
                        {quota?.eligible 
                          ? `Verification Successful. Dispensing procedure authorized. Remaining weekly quota: ${6 - (quota?.weeklyUsed || 0)} units.`
                          : quota?.reason === 'UNDERAGE'
                            ? `AGE RESTRICTION: Citizen is ${age} years old. Minimum legal age for spirits is 21 years.`
                            : quota?.reason === 'DAILY_LIMIT'
                              ? `DAILY QUOTA REACHED: Dispensing limit is 1 unit per 24 hours per citizen.`
                              : quota?.reason === 'WEEKLY_LIMIT'
                                ? `WEEKLY QUOTA REACHED: Statewide limit is 6 units per 7 days. Eligibility returns on ${new Date().toLocaleDateString()}.`
                                : `ADMINISTRATIVE BLOCK: Automated purchase denial based on local welfare regulations.`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Horizontal Stats Row - Scroll on Mobile */}
                  <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 no-scrollbar snap-x">
                    {[
                      { label: 'Weekly Status', value: `${quota?.weeklyUsed}/6`, sub: 'Quota Units', color: 'text-text-primary' },
                      { label: 'Session Status', value: quota?.dailyUsed === 0 ? 'READY' : 'USED', sub: 'Today (24h)', color: quota?.dailyUsed === 0 ? 'text-success' : 'text-error' },
                      { label: 'Risk Score', value: risk?.score, sub: 'Out of 100', color: (risk?.score || 0) < 40 ? 'text-success' : (risk?.score || 0) < 70 ? 'text-warning' : 'text-error' },
                    ].map((stat, i) => (
                      <div key={i} className="min-w-[120px] flex-1 bg-bg-surface-2/40 border border-border rounded-2xl p-4 text-center snap-start space-y-1">
                        <div className="text-[10px] font-black text-text-muted uppercase tracking-widest">{stat.label}</div>
                        <div className={cn("text-xl md:text-2xl font-mono font-black", stat.color)}>{stat.value}</div>
                        <div className="text-[9px] font-bold text-text-muted opacity-60">{stat.sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* Quota Progress */}
                  <div className="space-y-4 pt-2">
                    <div className="flex justify-between items-center px-1">
                      <div className="flex items-center gap-2">
                        <History size={14} className="text-text-muted" />
                        <span className="text-[10px] font-black uppercase tracking-[2px] text-text-muted">7-Day Usage History</span>
                      </div>
                      <span className="text-[10px] font-bold text-text-muted">{quota?.weeklyUsed} Active Units</span>
                    </div>
                    <WeekBar history={currentCitizen.history.map(h => h.date)} />
                    <div className="h-2 w-full bg-border/20 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(Math.min(quota?.weeklyUsed || 0, 6) / 6) * 100}%` }}
                        className={cn(
                          "h-full rounded-full transition-all duration-1000",
                          (quota?.weeklyUsed || 0) < 3 ? "bg-success shadow-[0_0_8px_rgba(34,197,94,0.4)]" : (quota?.weeklyUsed || 0) < 5 ? "bg-warning" : "bg-error"
                        )}
                      />
                    </div>
                  </div>

                  {/* Risk Section - Smaller on mobile */}
                  <div className="pt-8 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div className="flex items-center justify-center">
                        <RiskGauge score={risk?.score || 0} size={window.innerWidth < 768 ? 120 : 160} />
                    </div>
                    <div className="space-y-4">
                      <div className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
                        <ShieldAlert size={14} /> Profile Assessment
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {risk?.factors.length === 0 ? (
                          <div className="p-3 bg-success-bg text-success border border-success/10 rounded-xl text-[11px] font-bold flex items-center gap-2">
                            <ShieldCheck size={16} /> STANDARD COMPLIANCE PROFILE
                          </div>
                        ) : (
                          risk?.factors.map((f, i) => (
                            <div key={i} className="flex items-center justify-between bg-bg-surface-2/60 p-3 rounded-xl border border-border/60">
                              <span className="text-[11px] font-black opacity-80 uppercase tracking-tighter">{f.name}</span>
                              <span className="text-xs font-black text-error">+{f.points}</span>
                            </div>
                          ))
                        )}
                      </div>
                      
                      {risk && risk.score > 60 && (
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-error shadow-[0_8px_20px_rgba(153,27,27,0.3)] p-4 rounded-2xl space-y-3"
                        >
                          <div className="text-[11px] font-black text-white flex items-center gap-2 uppercase tracking-widest">
                            <AlertTriangle size={14} /> Welfare Intervention Required
                          </div>
                          <button 
                            onClick={() => setShowReferralModal(true)}
                            className="w-full h-11 bg-white text-error text-[11px] font-black rounded-xl hover:bg-white/90 transition-all uppercase tracking-[1px] shadow-sm active:scale-95"
                          >
                            Generate Referral Slip
                          </button>
                        </motion.div>
                      )}
                    </div>
                  </div>

                  {/* Welfare Accordions - Simplified for mobile view if needed, but let's keep basic structure */}
                  <div className="space-y-2">
                    {[
                      { id: 'history', label: `Purchase History (${currentCitizen.history.length})`, icon: History, content: (
                        <div className="overflow-hidden rounded-xl border border-border bg-bg-surface-2/30">
                          <div className="divide-y divide-border">
                            {currentCitizen.history.slice(0, 5).map(item => (
                              <div key={item.id} className="p-3 flex justify-between items-center">
                                <div>
                                  <div className="text-[11px] font-black text-text-primary">{item.productName}</div>
                                  <div className="text-[9px] font-bold text-text-muted">{item.date} • {item.shopName}</div>
                                </div>
                                <div className="text-[9px] font-black text-success bg-success/10 px-2 py-0.5 rounded">DISPENSED</div>
                              </div>
                            ))}
                          </div>
                          <button className="w-full py-2 bg-bg-surface-2 text-[10px] font-black text-text-muted hover:text-text-primary transition-colors uppercase tracking-widest">
                            VIEW FULL AUDIT LOG
                          </button>
                        </div>
                      )}
                    ].map(acc => (
                      <div key={acc.id} className="border border-border/60 rounded-2xl overflow-hidden">
                        <button 
                          onClick={() => setExpandedSection(expandedSection === acc.id ? null : acc.id)}
                          className={cn(
                            "w-full flex items-center justify-between p-4 transition-colors",
                            expandedSection === acc.id ? "bg-primary-light/30" : "hover:bg-bg-surface-2"
                          )}
                        >
                          <div className="flex items-center gap-3 font-black text-[11px] uppercase tracking-widest">
                            <acc.icon size={16} className="text-primary" />
                            {acc.label}
                          </div>
                          {expandedSection === acc.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {expandedSection === acc.id && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="p-2 pt-0">
                            {acc.content}
                          </motion.div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Purchase Control Grid */}
                  {quota?.eligible && (
                    <div className="pt-8 border-t-2 border-dashed border-border space-y-6">
                      <div className="text-[11px] font-black uppercase tracking-[2px] text-primary flex items-center gap-2">
                        <Package size={16} /> Product Selection Grid
                      </div>
                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                        {PRODUCTS.map(prod => (
                          <button
                            key={prod.id}
                            onClick={() => setSelectedProduct(prod)}
                            className={cn(
                              "relative p-4 md:p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 text-center group active:scale-95",
                              selectedProduct?.id === prod.id 
                                ? "border-gold bg-gold-light/40 shadow-xl shadow-gold/10" 
                                : "border-border bg-bg-surface-2/30 hover:border-gold/40 hover:bg-bg-surface"
                            )}
                          >
                            <span className="text-4xl md:text-5xl transition-transform group-hover:scale-110">{prod.emoji}</span>
                            <span className="text-[12px] md:text-sm font-black text-text-primary tracking-tight whitespace-nowrap">{prod.label}</span>
                            {selectedProduct?.id === prod.id && (
                              <div className="absolute top-2 right-2 bg-gold text-primary p-1 rounded-full ring-2 ring-white">
                                <CheckCircle2 size={12} />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>

                      {/* Sticky Dispense Button for Mobile */}
                      <div className="sticky bottom-4 md:static z-20 mt-8 pt-4 md:pt-0">
                          <button
                            onClick={handleDispense}
                            disabled={!selectedProduct || isDispensing}
                            className={cn(
                              "w-full h-16 rounded-2xl flex items-center justify-center gap-3 font-black text-sm md:text-base uppercase tracking-[2px] transition-all shadow-2xl active:scale-[0.98]",
                              selectedProduct 
                                ? "bg-success text-white hover:bg-success-hover shadow-success/30" 
                                : "bg-border text-text-muted border border-border cursor-not-allowed opacity-50 shadow-none"
                            )}
                          >
                            {isDispensing ? (
                              <RefreshCw size={24} className="animate-spin" />
                            ) : (
                              <>
                                <ShoppingCart size={24} className="opacity-40" />
                                <span>{selectedProduct ? `Dispense ${selectedProduct.label}` : 'Select Product'}</span>
                                <CheckCircle2 size={24} className="ml-2 opacity-40 shrink-0" />
                              </>
                            )}
                          </button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              {/* Citizen Information Footer Stats */}
              <div className="grid grid-cols-2 gap-4 pb-12">
                  <div className="bg-bg-surface p-4 rounded-2xl shadow-sm border border-border/40 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
                          <History size={20} />
                      </div>
                      <div>
                          <div className="text-[9px] font-black text-text-muted uppercase">Last Verified</div>
                          <div className="text-[11px] font-bold">Today, 08:32 AM</div>
                      </div>
                  </div>
                  <div className="bg-bg-surface p-4 rounded-2xl shadow-sm border border-border/40 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-success/5 flex items-center justify-center text-success">
                          <ShieldCheck size={20} />
                      </div>
                      <div>
                          <div className="text-[9px] font-black text-text-muted uppercase">Health Status</div>
                          <div className="text-[11px] font-bold">Standard Profile</div>
                      </div>
                  </div>
              </div>
            </motion.div>
          )}

          {receipt && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="space-y-6"
            >
              <Card className="bg-[#fffcf0] border-2 border-dashed border-border-strong text-black p-8 relative overflow-hidden font-mono shadow-2xl">
                {/* Paper texture */}
                <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '24px 24px' }} />
                
                <div className="text-center space-y-2 mb-6">
                  <div className="flex flex-col items-center gap-2 mb-4">
                    <Emblem height={56} />
                    <div className="text-[10px] font-black font-serif-tamil tracking-widest text-primary">தமிழ்நாடு அரசு</div>
                  </div>
                  <div className="text-2xl font-black tracking-tighter text-primary uppercase">TASMAC</div>
                  <div className="text-[10px] font-bold">GANTHIPURAM SHOP — TN-CB-1042</div>
                  <div className="text-xs font-bold bg-primary text-white py-1.5 uppercase tracking-widest px-6 inline-block transform -rotate-1 border-2 border-gold shadow-md">
                    OFFICIAL DISPENSING RECEIPT
                  </div>
                </div>

                <div className="border-t border-dashed border-border-strong my-4" />
                
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between"><span>TXN ID:</span><b>#{receipt.id}</b></div>
                  <div className="flex justify-between"><span>DATE:</span><b>{receipt.timestamp}</b></div>
                  <div className="flex justify-between"><span>CITIZEN:</span><b>{receipt.citizen.name}</b></div>
                  <div className="flex justify-between"><span>AADHAAR:</span><b>{receipt.citizen.id.substring(0, 4)} XXXX XXXX</b></div>
                  <div className="flex justify-between"><span>PRODUCT:</span><b>{receipt.product.label}</b></div>
                  <div className="flex justify-between"><span>UNITS:</span><b>1 UNIT</b></div>
                  <div className="flex justify-between"><span>PRICE:</span><b>0.00 (SIMULATED)</b></div>
                </div>

                <div className="border-t border-dashed border-border-strong my-4" />

                <div className="text-[10px] space-y-2 font-bold">
                  <div className="flex justify-between text-error"><span>QUOTA REMAINING TODAY:</span><b>0</b></div>
                  <div className="flex justify-between text-warning"><span>QUOTA REMAINING WEEK:</span><b>{5 - (receipt.citizen.history.length >= 6 ? 0 : receipt.citizen.history.length)}</b></div>
                </div>

                {/* QR Section */}
                <div className="mt-6 pt-6 border-t border-dashed border-border-strong">
                  <div className="flex gap-4 items-start">
                    {/* LEFT COLUMN */}
                    <div className="space-y-2 text-center">
                      <div className="bg-white p-1 rounded-lg border-4 border-white shadow-sm inline-block">
                        {isGeneratingQR ? (
                          <div className="w-[160px] h-[160px] flex items-center justify-center bg-bg-surface-2 border border-border rounded">
                            <RefreshCw className="animate-spin text-text-muted" size={24} />
                          </div>
                        ) : (
                          <img 
                            src={receipt.qrDataUrl} 
                            alt={`QR code for transaction ${receipt.id}`} 
                            width={160} 
                            height={160}
                            className="block"
                          />
                        )}
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-tighter">Scan to verify transaction</div>
                      <div className="text-[8px] opacity-40 italic">Valid for 90 days</div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="flex-1 space-y-3 pt-2">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <Smartphone size={14} /> Scan this QR code
                      </div>
                      <p className="text-[10px] text-text-secondary leading-tight">
                        Open your TASMAC Citizen Portal and scan to:
                      </p>
                      <ul className="text-[10px] space-y-1 font-bold">
                        <li className="flex items-center gap-1.5">✓ View this transaction</li>
                        <li className="flex items-center gap-1.5">✓ Check your remaining quota</li>
                        <li className="flex items-center gap-1.5">✓ Download purchase history</li>
                      </ul>
                      <div className="pt-2">
                        <div className="text-[9px] font-bold text-primary">tasmac.tn.gov.in/citizen</div>
                        <div className="text-[8px] text-text-muted mt-1">
                          Or enter TXN ID manually:<br/>
                          <span className="font-mono bg-bg-base px-1 rounded select-all">{receipt.id}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {receipt.qrDataUrl && (
                    <button 
                      onClick={() => {
                        const link = document.createElement('a');
                        link.download = `TASMAC-TXN-${receipt.id}.png`;
                        link.href = receipt.qrDataUrl;
                        link.click();
                      }}
                      className="w-full mt-4 py-2 border border-black/10 rounded font-bold text-[9px] flex items-center justify-center gap-1.5 hover:bg-black/5 transition-colors no-print"
                    >
                      <Download size={12} /> SAVE QR CODE (PNG)
                    </button>
                  )}
                </div>

                <div className="mt-8 text-center space-y-4">
                  <div className="text-[8px] opacity-60 leading-tight">
                    THIS TRANSACTION HAS BEEN RECORDED IN TNPDS CENTRAL LEDGER.<br />
                    TAMPARING WITH SYSTEMS IS A PUNISHABLE OFFENSE.
                  </div>
                  <div className="flex gap-2 no-print">
                    <button className="flex-1 py-3 bg-black text-white rounded-lg flex items-center justify-center gap-2 text-[10px] font-bold hover:bg-black/90 active:scale-95 transition-all">
                      <Printer size={14} /> PRINT RECEIPT
                    </button>
                    <button 
                      onClick={() => {
                        setReceipt(null);
                        setCurrentCitizen(null);
                        setAadhaar('');
                      }}
                      className="flex-1 py-3 border-2 border-black rounded-lg flex items-center justify-center gap-2 text-[10px] font-bold hover:bg-black/5 active:scale-95 transition-all"
                    >
                      <RefreshCw size={14} /> NEW CITIZEN
                    </button>
                  </div>
                </div>

                {/* Decorative cut marks */}
                <div className="absolute bottom-0 left-0 right-0 h-2 bg-white flex justify-around">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-bg-base transform translate-y-1" />
                  ))}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      </div>

      {/* Welfare Modal */}
      <AnimatePresence>
        {showReferralModal && currentCitizen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg bg-bg-surface border border-error rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-error p-6 text-white text-center space-y-2">
                <HeartPulse size={48} className="mx-auto" />
                <h2 className="text-2xl font-bold tracking-tight">De-addiction Centre Referral</h2>
                <div className="text-xs opacity-80 uppercase tracking-widest font-bold">Welfare & Social Integration Module</div>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm bg-bg-surface-2 p-4 rounded-2xl border border-border">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-text-muted uppercase">Referral For</div>
                    <div className="font-bold">{currentCitizen.name}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-text-muted uppercase">Risk Score</div>
                    <div className="font-bold text-error">{calculateRiskScore(currentCitizen).score}/100</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-primary-light border border-primary/10 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-primary italic">
                      <Map size={14} /> Nearest Centre
                    </div>
                    <div className="font-bold text-sm">TASMAC De-addiction Centre, Coimbatore</div>
                    <div className="text-xs text-text-secondary">42, Avinashi Road, Coimbatore - 641018<br />Phone: 0422-2231456</div>
                    <div className="text-[10px] font-bold text-success uppercase">2.4 km from this location</div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10px] font-bold text-text-muted uppercase">Referral Reason</div>
                    <div className="text-xs bg-bg-surface-2 p-3 rounded-xl border border-border">
                      Citizen displays escalating patterns of consumption hitting daily limit 8 times in last 30 days. Risk analysis recommends immediate socio-medical intervention.
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4">
                  <button 
                    onClick={() => generateReferralPDF(currentCitizen)}
                    className="w-full py-4 bg-error text-white rounded-2xl font-bold text-sm tracking-wide shadow-lg shadow-error/20 flex items-center justify-center gap-2 hover:bg-error/90 active:scale-[0.98] transition-all"
                  >
                    <FileText size={20} /> GENERATE REFERRAL PDF
                  </button>
                  
                  <div className="flex items-center justify-between p-3 bg-bg-surface-2 rounded-xl border border-border">
                    <span className="text-xs font-bold">Block Purchase Today</span>
                    <div className="w-10 h-6 bg-error rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowReferralModal(false)}
                    className="w-full py-2 text-text-muted font-bold text-xs hover:text-text-primary transition-colors"
                  >
                    CLOSE WINDOW
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Missing Icons ---
const FileText = FileTextIcon;
const Map = MapIcon;
