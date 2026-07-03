import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, XCircle, AlertCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';
import { StatusType } from '../types';

interface StatusChipProps {
  status: StatusType;
  className?: string;
}

export const StatusChip: React.FC<StatusChipProps> = ({ status, className }) => {
  const { t } = useTranslation();

  const statusConfig: Record<StatusType, { label: string; icon: any; color: string; bg: string }> = {
    ALLOWED: { label: t('status.allowed'), icon: CheckCircle2, color: 'text-success', bg: 'bg-success-bg' },
    BLOCKED: { label: t('status.blocked'), icon: XCircle, color: 'text-error', bg: 'bg-error-bg' },
    UNDERAGE: { label: t('status.underage'), icon: AlertCircle, color: 'text-error', bg: 'bg-error-bg' },
    LIMIT: { label: t('status.limitExceeded'), icon: AlertCircle, color: 'text-warning', bg: 'bg-warning-bg' },
    HIGH: { label: t('status.highRisk'), icon: ShieldAlert, color: 'text-error', bg: 'bg-error-bg' },
    MODERATE: { label: t('status.moderateRisk'), icon: ShieldAlert, color: 'text-warning', bg: 'bg-warning-bg' },
    LOW: { label: t('status.lowRisk'), icon: ShieldCheck, color: 'text-success', bg: 'bg-success-bg' },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div 
      role="status" 
      aria-label={`Status: ${config.label}`}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-transparent transition-all",
        config.bg,
        config.color,
        className
      )}
    >
      <Icon size={14} aria-hidden="true" />
      <span>{config.label}</span>
    </div>
  );
};
