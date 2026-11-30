import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Activity,
  ArrowRight,
  PlusCircle,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { api } from '@/services/api';
import type { DashboardData } from '@/types';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { TopHeader } from '@/components/common/TopHeader';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await api.getDashboard();
      setData(res);
    } catch (err) {
      console.error('Failed to load superadmin dashboard', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-3 border-[#3B82F6] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    total_institutions: 0,
    active_institutions: 0,
    suspended_institutions: 0,
    total_students: 0,
    total_teachers: 0,
    total_admins: 0,
    total_attendance_records: 0
  };

  return (
    <div className="space-y-8">
      <TopHeader
        title="Platform Control Center"
        subtitle="Global Multi-College SaaS overview and institutional metrics"
        onRefresh={handleRefresh}
        isRefreshing={refreshing}
      />

      {/* Main KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Institutions"
          value={kpis.total_institutions}
          subtitle={`${kpis.active_institutions} Active | ${kpis.suspended_institutions} Suspended`}
          icon={Building2}
          color="blue"
        />
        <StatCard
          title="Active Students"
          value={kpis.total_students}
          subtitle="Across all colleges"
          icon={GraduationCap}
          color="cyan"
        />
        <StatCard
          title="Faculty / Teachers"
          value={kpis.total_teachers}
          subtitle="Registered educators"
          icon={Users}
          color="purple"
        />
        <StatCard
          title="Attendance Records"
          value={kpis.total_attendance_records}
          subtitle="Verified verifications"
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Secondary Stats & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subscription Distribution */}
        <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#F8FAFC]">Subscription Plans</h3>
            <Link to="/subscriptions" className="text-xs text-blue-400 hover:underline flex items-center space-x-1">
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {Object.entries(data?.subscription_stats || {}).map(([plan, count]) => (
              <div key={plan} className="flex items-center justify-between p-3 rounded-xl bg-[#111C33] border border-[#1E2D4A]">
                <div className="flex items-center space-x-2.5">
                  <CreditCard className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-semibold text-[#F8FAFC]">{plan}</span>
                </div>
                <Badge variant={plan === 'ENTERPRISE' ? 'purple' : 'info'}>{count} College{count !== 1 ? 's' : ''}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Management Actions */}
        <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl">
          <h3 className="text-sm font-bold text-[#F8FAFC] mb-4">Platform Actions</h3>
          <div className="space-y-3">
            <Link
              to="/institutions"
              className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-blue-600/10 to-transparent border border-blue-500/20 hover:border-blue-500/40 text-[#F8FAFC] transition-all group"
            >
              <div className="flex items-center space-x-3">
                <Building2 className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-semibold">Provision New College</span>
              </div>
              <PlusCircle className="w-4 h-4 text-blue-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              to="/admins"
              className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-purple-600/10 to-transparent border border-purple-500/20 hover:border-purple-500/40 text-[#F8FAFC] transition-all group"
            >
              <div className="flex items-center space-x-3">
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-semibold">Assign Institute Admin</span>
              </div>
              <PlusCircle className="w-4 h-4 text-purple-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              to="/analytics"
              className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-cyan-600/10 to-transparent border border-cyan-500/20 hover:border-cyan-500/40 text-[#F8FAFC] transition-all group"
            >
              <div className="flex items-center space-x-3">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-semibold">View Platform Analytics</span>
              </div>
              <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Primary Tenant Highlight */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-[#111C33] to-[#0A101D] border border-blue-500/30 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between mb-3">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Primary Tenant #1
            </span>
            <span className="text-xs text-[#94A3B8]">GCRG-001</span>
          </div>
          <h4 className="text-base font-extrabold text-[#F8FAFC]">GCRG Group of Institutions</h4>
          <p className="text-xs text-[#94A3B8] mt-1">Lucknow, Uttar Pradesh, India</p>

          <div className="mt-4 pt-4 border-t border-[#1E2D4A] grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[10px] text-[#64748B]">Students</p>
              <p className="text-sm font-bold text-[#F8FAFC]">{kpis.total_students}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#64748B]">Teachers</p>
              <p className="text-sm font-bold text-[#F8FAFC]">{kpis.total_teachers}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#64748B]">Admins</p>
              <p className="text-sm font-bold text-[#F8FAFC]">{kpis.total_admins}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Institutions Overview Table */}
      <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-bold text-[#F8FAFC]">Registered Institutions</h3>
            <p className="text-xs text-[#94A3B8]">Multi-college SaaS instances hosted on the platform</p>
          </div>
          <Link
            to="/institutions"
            className="px-3.5 py-1.5 rounded-xl bg-[#111C33] border border-[#1E2D4A] hover:bg-[#162442] text-xs font-semibold text-[#F8FAFC] transition-colors"
          >
            View All Institutions
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111C33] text-[#94A3B8] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4 rounded-l-lg">Institution Code</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Subscription Plan</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4 rounded-r-lg text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]/50">
              {(data?.institutions_summary || []).map((inst) => (
                <tr key={inst.id} className="hover:bg-[#111C33]/50 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-400">{inst.code}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#F8FAFC]">{inst.name}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={inst.status === 'ACTIVE' ? 'success' : 'error'}>{inst.status}</Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant="purple">{inst.subscription_plan}</Badge>
                  </td>
                  <td className="py-3.5 px-4 text-[#94A3B8]">
                    {new Date(inst.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      to="/institutions"
                      className="text-blue-400 hover:text-blue-300 font-semibold"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Platform Activities */}
      <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-[#F8FAFC]">Platform Audit Trail</h3>
          <Link to="/audit-logs" className="text-xs text-blue-400 hover:underline">
            View Complete Logs
          </Link>
        </div>
        <div className="divide-y divide-[#1E2D4A]/50">
          {(data?.recent_activities || []).map((act) => (
            <div key={act.id} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                <div>
                  <span className="font-bold text-[#F8FAFC]">{act.action}</span>
                  <span className="text-[#94A3B8] ml-2">{act.details}</span>
                </div>
              </div>
              <span className="text-[#64748B] text-[11px]">
                {new Date(act.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
