import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { safeStorage } from '../utils/safeStorage';

export const DisclaimerBanner: React.FC = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hidden = safeStorage.getItem('disclaimer_hidden');
    if (!hidden) setIsVisible(true);
  }, []);

  const dismiss = () => {
    setIsVisible(false);
    safeStorage.setItem('disclaimer_hidden', 'true');
  };

  if (!isVisible) return null;

  return (
    <div className="sticky top-16 left-0 right-0 z-30 bg-gold text-[#1a1a1a] px-4 py-1.5 flex items-center justify-between text-[11px] font-bold shadow-md">
      <div className="flex items-center gap-2">
        <span className="text-sm">⚠️</span>
        {t('demo_warning')}
      </div>
      <button 
        onClick={dismiss}
        className="p-1 hover:bg-black/10 rounded transition-colors"
      >
        <X size={14} />
      </button>
    </div>
  );
};
