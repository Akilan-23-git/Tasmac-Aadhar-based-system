import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, XCircle, ShieldCheck, 
  Clock, MapPin, Package, User, 
  ExternalLink, Copy, AlertCircle, RefreshCw
} from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { CITIZENS } from '../data/mockData';
import { Emblem } from '../components/Emblem';

export const VerifyPage: React.FC = () => {
  const { txnId } = useParams<{ txnId: string }>();
  const navigate = useNavigate();
  const [isVerifying, setIsVerifying] = useState(true);
  const [txnFound, setTxnFound] = useState(false);
  const [txnData, setTxnData] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Simulated verification delay
    const timer = setTimeout(() => {
      // For demo purposes, we'll "find" any txnId that starts with TN-
      if (txnId?.startsWith('TN-')) {
        setTxnFound(true);
        // Map to mock data if it's one of our known ones, or generate fake data
        setTxnData({
          txnId: txnId,
          date: "2026-05-17",
          time: "18:32",
          shopName: "Gandhipuram TASMAC (TN-CB-1042)",
          item: "Whsky 750ml",
          status: "DISPENSED",
          maskedAadhaar: "9876 XXXX XX98"
        });
      } else {
        setTxnFound(false);
      }
      setIsVerifying(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [txnId]);

  const handleCopy = () => {
    if (txnId) {
      navigator.clipboard.writeText(txnId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center p-4">
      <div className="w-full max-w-[400px] space-y-6 pt-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Emblem height={32} />
            <span className="font-bold text-lg tracking-tight">TASMAC TNPDS</span>
          </div>
          <p className="text-[10px] uppercase font-black tracking-widest text-text-muted">Transaction Verification</p>
        </div>

        <AnimatePresence mode="wait">
          {isVerifying ? (
            <motion.div 
              key="verifying"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 flex flex-col items-center gap-4 text-center"
            >
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-text-primary">Verifying transaction...</p>
                <p className="text-xs text-text-muted">Connecting to TNPDS Ledger</p>
              </div>
            </motion.div>
          ) : txnFound ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Success Result */}
              <div className="text-center space-y-3">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 10 }}
                  className="w-20 h-20 bg-success rounded-full flex items-center justify-center text-white mx-auto shadow-lg shadow-success/20"
                >
                  <CheckCircle2 size={40} />
                </motion.div>
                <div className="space-y-1">
                  <h1 className="text-xl font-black text-success tracking-tight uppercase">✓ Transaction Verified</h1>
                  <p className="text-xs text-text-secondary px-8">This is an authentic TASMAC dispensing record from the TNPDS database.</p>
                </div>
              </div>

              {/* Transaction Card */}
              <Card className="p-0 overflow-hidden shadow-xl border-none">
                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="text-[10px] font-black text-text-muted uppercase">TXN ID</div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm bg-bg-alt px-2 py-0.5 rounded">#{txnId}</span>
                        <button onClick={handleCopy} className="text-primary hover:bg-primary/5 p-1 rounded transition-colors">
                          {copied ? <CheckCircle2 size={14} className="text-success" /> : <Copy size={14} />}
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="text-[10px] font-black text-text-muted uppercase">Status</div>
                      <span className="bg-success text-white text-[10px] font-black px-3 py-1 rounded-full">DISPENSED</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 py-2 border-t border-b border-text/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                        <Clock size={16} />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-text-muted uppercase leading-none">Date & Time</div>
                        <div className="text-xs font-bold">{txnData.date} • {txnData.time}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                        <MapPin size={16} />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-text-muted uppercase leading-none">Shop</div>
                        <div className="text-xs font-bold">{txnData.shopName}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                        <Package size={16} />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-text-muted uppercase leading-none">Item Dispensed</div>
                        <div className="text-xs font-bold">🥃 {txnData.item} (1 Unit)</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                        <User size={16} />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-text-muted uppercase leading-none">Citizen</div>
                        <div className="text-xs font-bold leading-none">{txnData.maskedAadhaar}</div>
                        <div className="text-[8px] text-text-muted uppercase font-bold mt-1">Verified via Bio-Aadhaar</div>
                      </div>
                    </div>
                  </div>

                  {/* Integrity Badge */}
                  <div className="bg-primary/5 border border-primary/10 rounded-xl p-3 flex items-start gap-3">
                    <ShieldCheck className="text-primary shrink-0" size={20} />
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-primary uppercase">Recorded in TNPDS Audit Ledger</p>
                      <p className="text-[9px] text-text-secondary leading-tight">This entry is cryptographically signed and cannot be modified or deleted without authorization.</p>
                      <p className="text-[8px] text-text-muted pt-1 italic">Verified at {new Date().toLocaleTimeString()}</p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Bottom Actions */}
              <div className="space-y-3 pt-4">
                <Button 
                  onClick={() => navigate('/citizen/login')}
                  className="w-full flex items-center justify-center gap-2 h-14 rounded-2xl shadow-lg"
                >
                  <ExternalLink size={18} />
                  LOGIN TO CITIZEN PORTAL
                </Button>
                <div className="flex flex-col items-center gap-2">
                   <button className="text-xs font-bold text-text-muted hover:text-error transition-colors flex items-center gap-1">
                     <AlertCircle size={14} /> Report an issue with this transaction
                   </button>
                   <p className="text-[10px] text-text-muted opacity-60">Government of Tamil Nadu © 2026</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="failed"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6 pt-12"
            >
              <div className="text-center space-y-4">
                <motion.div 
                  animate={{ x: [0, -10, 10, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                  className="w-20 h-20 bg-error rounded-full flex items-center justify-center text-white mx-auto shadow-lg shadow-error/20"
                >
                  <XCircle size={40} />
                </motion.div>
                <div className="space-y-2">
                  <h1 className="text-xl font-black text-error tracking-tight uppercase">⚠ Transaction Not Found</h1>
                  <div className="bg-bg-alt p-4 rounded-2xl border border-text/5 text-xs text-text-secondary space-y-2">
                    <p>This QR code may be invalid, expired, or already used. TNPDS verification server could not locate any record matching this ID.</p>
                    <p className="font-mono bg-white p-2 rounded text-[10px]">TXN_ID: {txnId}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  variant="outline" 
                  onClick={() => setIsVerifying(true)}
                  className="w-full flex items-center justify-center gap-2 h-14 rounded-2xl"
                >
                  <RefreshCw size={18} />
                  RETRY VERIFICATION
                </Button>
                <p className="text-[10px] text-center text-text-muted leading-tight px-8">
                  If you believe this is an error, please contact your local TASMAC shop or call the helpline at 1800-425-XXXX.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
