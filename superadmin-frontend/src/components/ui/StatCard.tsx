import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: 'blue' | 'purple' | 'cyan' | 'emerald' | 'amber' | 'rose';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendUp = true,
  color = 'blue'
}) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      icon: 'text-blue-400',
      glow: 'shadow-blue-500/5',
      hoverBorder: 'hover:border-[#3B82F6] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8),0_0_28px_rgba(59,130,246,0.35)]',
    },
    purple: {
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
      icon: 'text-purple-400',
      glow: 'shadow-purple-500/5',
      hoverBorder: 'hover:border-[#8B5CF6] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8),0_0_28px_rgba(139,92,246,0.35)]',
    },
    cyan: {
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
      icon: 'text-cyan-400',
      glow: 'shadow-cyan-500/5',
      hoverBorder: 'hover:border-[#22D3EE] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8),0_0_28px_rgba(34,211,238,0.35)]',
    },
    emerald: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      icon: 'text-emerald-400',
      glow: 'shadow-emerald-500/5',
      hoverBorder: 'hover:border-[#22C55E] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8),0_0_28px_rgba(34,197,94,0.35)]',
    },
    amber: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      icon: 'text-amber-400',
      glow: 'shadow-amber-500/5',
      hoverBorder: 'hover:border-[#F59E0B] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8),0_0_28px_rgba(245,158,11,0.35)]',
    },
    rose: {
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/20',
      icon: 'text-rose-400',
      glow: 'shadow-rose-500/5',
      hoverBorder: 'hover:border-[#EF4444] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8),0_0_28px_rgba(239,68,68,0.35)]',
    },
  };

  const scheme = colorMap[color];

  return (
    <div className={`p-5 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] ${scheme.hoverBorder} hover:-translate-y-1.5 hover:scale-[1.02] transition-all duration-300 shadow-xl group cursor-default ${scheme.glow}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#94A3B8] group-hover:text-white transition-colors">{title}</span>
        <div className={`p-2.5 rounded-xl ${scheme.bg} border ${scheme.border} group-hover:scale-110 group-hover:shadow-[0_0_15px_currentColor] transition-all duration-300`}>
          <Icon className={`w-4 h-4 ${scheme.icon}`} />
        </div>
      </div>
      <div className="mt-3">
        <h3 className="text-2xl font-black text-[#F8FAFC] group-hover:text-white group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] tracking-tight transition-all">{value}</h3>
        {(subtitle || trend) && (
          <div className="flex items-center space-x-2 mt-1">
            {trend && (
              <span className={`text-[11px] font-bold ${trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                {trend}
              </span>
            )}
            {subtitle && <span className="text-xs text-[#64748B]">{subtitle}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
