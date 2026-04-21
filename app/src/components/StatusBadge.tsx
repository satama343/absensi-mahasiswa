import type { AbsensiStatus } from '@/types';

const statusConfig: Record<AbsensiStatus, { bg: string; text: string; label: string }> = {
  hadir: { bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'Hadir' },
  telat: { bg: 'bg-amber-50', text: 'text-amber-600', label: 'Telat' },
  alpha: { bg: 'bg-red-50', text: 'text-red-600', label: 'Alpha' },
  izin: { bg: 'bg-blue-50', text: 'text-blue-600', label: 'Izin' },
};

interface StatusBadgeProps {
  status: AbsensiStatus;
  detail?: string;
}

export function StatusBadge({ status, detail }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {config.label}
      {detail && <span className="opacity-70">{detail}</span>}
    </span>
  );
}
