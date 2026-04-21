import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatisticCardProps {
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  number: number;
  label: string;
  trend?: string;
  trendType?: 'up' | 'down' | 'neutral';
  delay?: number;
}

export function StatisticCard({ icon: Icon, iconBg, iconColor, number, label, trend, trendType = 'neutral', delay = 0 }: StatisticCardProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 1000;
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * number));
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [number]);

  const trendColors = {
    up: 'bg-emerald-50 text-emerald-600',
    down: 'bg-red-50 text-red-600',
    neutral: 'bg-slate-50 text-slate-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1, ease: [0.4, 0, 0.2, 1] }}
      className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="flex items-start justify-between">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        {trend && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${trendColors[trendType]}`}>
            {trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold text-slate-800 tabular-nums">{count}</p>
        <p className="text-[13px] font-medium text-slate-400 mt-1">{label}</p>
      </div>
    </motion.div>
  );
}
