import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole } from '../types';
import { useAppContext } from '../context/AppContext';
import { Card } from '../components/Card';
import { Store, Users, Map, Settings, X, Check } from 'lucide-react';

interface RoleSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleSwitcherModal: React.FC<RoleSwitcherModalProps> = ({ isOpen, onClose }) => {
  const { user, login } = useAppContext();

  const roles = [
    { id: UserRole.SHOP_STAFF, label: "Shop Staff", desc: "Dispensing terminal", icon: Store, color: 'text-blue-600 bg-blue-50' },
    { id: UserRole.SHOP_SUPERVISOR, label: "Shop Supervisor", desc: "Terminal + Logs", icon: Users, color: 'text-teal-600 bg-teal-50' },
    { id: UserRole.DISTRICT_OFFICER, label: "District Officer", desc: "District Admin", icon: Map, color: 'text-amber-600 bg-amber-50' },
    { id: UserRole.STATE_ADMIN, label: "State Admin", desc: "Full System Access", icon: Settings, color: 'text-red-600 bg-red-50' },
  ];

  const handleSwitch = (role: UserRole) => {
    login(user?.username || 'user', role);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-lg bg-bg-surface rounded-3xl shadow-2xl overflow-hidden border border-text/5"
          >
            <div className="p-6 border-b border-text/5 flex items-center justify-between">
              <h3 className="text-xl font-bold">Switch System Role</h3>
              <button onClick={onClose} className="p-2 hover:bg-text/5 rounded-full outline-none">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-3">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => handleSwitch(role.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all relative flex flex-col gap-2 ${
                    user?.role === role.id 
                      ? 'border-primary bg-primary/5' 
                      : 'border-bg-alt bg-bg-alt hover:border-text/10'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${role.color}`}>
                    <role.icon size={16} />
                  </div>
                  <div>
                    <div className="text-sm font-bold">{role.label}</div>
                    <div className="text-[10px] text-text-muted">{role.desc}</div>
                  </div>
                  {user?.role === role.id && (
                    <div className="absolute top-4 right-4 text-primary">
                      <Check size={16} />
                    </div>
                  )}
                </button>
              ))}
            </div>
            
            <div className="p-6 bg-bg-alt/50 border-t border-text/5">
              <p className="text-xs text-text-muted text-center italic">
                Demo: Switching roles will instantly update your permissions and navigation.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
