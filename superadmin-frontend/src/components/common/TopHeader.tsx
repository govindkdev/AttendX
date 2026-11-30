import React from 'react';
import { Bell, Shield, Database, Activity, RefreshCw } from 'lucide-react';

interface TopHeaderProps {
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ title, subtitle, onRefresh, isRefreshing }) => {
  return (
    <header className="h-18 px-8 border-b border-[#1B273F] bg-[#070B14]/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-bold text-[#F8FAFC] tracking-tight">{title}</h1>
        {subtitle && <p className="text-xs text-[#94A3B8]">{subtitle}</p>}
      </div>

      <div className="flex items-center space-x-3">
        {/* Backend Database Status */}
        <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-[#0D1527] border border-[#1E2D4A] text-xs">
          <Database className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-[#94A3B8]">Database:</span>
          <span className="flex items-center space-x-1 font-semibold text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>SQLite Active</span>
          </span>
        </div>

        {/* Multi-Tenant Status */}
        <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">
          <Activity className="w-3.5 h-3.5" />
          <span className="font-semibold">Multi-College SaaS</span>
        </div>

        {/* Refresh Button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-xl bg-[#0D1527] border border-[#1E2D4A] text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#152038] transition-colors disabled:opacity-50"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
          </button>
        )}
      </div>
    </header>
  );
};
