import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  ShieldCheck,
  Users,
  CreditCard,
  BarChart3,
  ScrollText,
  Settings,
  LogOut,
  ShieldAlert,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const Sidebar: React.FC = () => {
  const { logout, user } = useAuth();

  const navItems = [
    { label: 'Overview Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Institutions', path: '/institutions', icon: Building2 },
    { label: 'Institute Admins', path: '/admins', icon: ShieldCheck },
    { label: 'Global Users', path: '/users', icon: Users },
    { label: 'Subscriptions', path: '/subscriptions', icon: CreditCard },
    { label: 'Platform Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Audit Logs', path: '/audit-logs', icon: ScrollText },
    { label: 'System Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-68 bg-[#0A101D] border-r border-[#1B273F] flex flex-col h-screen sticky top-0 select-none z-30">
      {/* Platform Branding */}
      <div className="h-18 px-5 flex items-center justify-between border-b border-[#1B273F] bg-[#070B14]">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#3B82F6] to-[#8B5CF6] flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-base tracking-tight text-[#F8FAFC]">AttendX</span>
              <span className="px-1.5 py-0.5 text-[10px] font-extrabold uppercase rounded tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                SUPER
              </span>
            </div>
            <p className="text-[11px] text-[#64748B]">Platform SaaS Engine</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
          Platform Modules
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1D2B4A] to-[#16223B] text-[#F8FAFC] border border-[#3B82F6]/60 shadow-[0_0_15px_rgba(59,130,246,0.25)]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111A2D] hover:border hover:border-[#3B82F6]/30 hover:shadow-[0_0_12px_rgba(59,130,246,0.15)] hover:translate-x-1'
                }`
              }
            >
              <div className="flex items-center space-x-3">
                <Icon className="w-4 h-4 text-[#3B82F6] group-hover:drop-shadow-[0_0_6px_#3B82F6]" />
                <span>{item.label}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </NavLink>
          );
        })}

        {/* Link to Campus Portal */}
        <div className="pt-4 px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
          Campus Client Portals
        </div>
        <a
          href="http://localhost:5173"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-[#111A2D] hover:border hover:border-[#22D3EE]/50 hover:shadow-[0_0_15px_rgba(34,211,238,0.25)] hover:translate-x-1 transition-all duration-200"
        >
          <div className="flex items-center space-x-2.5">
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]" />
            <span>Open Main AttendX</span>
          </div>
          <span className="text-[10px] text-cyan-400/80 font-mono">:5173</span>
        </a>
      </div>

      {/* User Section & Logout */}
      <div className="p-3 border-t border-[#1B273F] bg-[#070B14]">
        <div className="flex items-center justify-between p-2 rounded-xl bg-[#0D1527] border border-[#1E2D4A]">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
              SA
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#F8FAFC] truncate">{user?.full_name || 'Super Admin'}</p>
              <p className="text-[10px] text-[#64748B] truncate">{user?.email || 'superadmin@attendx.com'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Log Out of Super Admin"
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
