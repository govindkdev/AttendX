import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Camera,
  QrCode,
  FileCheck,
  Building2,
  Users,
  Activity,
  Award
} from 'lucide-react';
import { api } from '@/services/api';
import type { PlatformAnalyticsData } from '@/types';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { TopHeader } from '@/components/common/TopHeader';

export const Analytics: React.FC = () => {
  const [data, setData] = useState<PlatformAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.getAnalytics();
      setData(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-3 border-[#3B82F6] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const methods = data?.verification_methods || {};
  const totalVerifications = Object.values(methods).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="space-y-8">
      <TopHeader
        title="Platform Analytics & Intelligence"
        subtitle="Live telemetry and AI verification metrics aggregated across all institutions"
        onRefresh={fetchAnalytics}
        isRefreshing={loading}
      />

      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Active Institutions"
          value={data?.summary.institutions || 0}
          subtitle="Multi-campus deployments"
          icon={Building2}
          color="blue"
        />
        <StatCard
          title="Global Platform Users"
          value={data?.summary.users || 0}
          subtitle="Students, teachers, and admins"
          icon={Users}
          color="purple"
        />
        <StatCard
          title="Total Attendance Checks"
          value={data?.summary.attendance_total || 0}
          subtitle="Real-time verified events"
          icon={Activity}
          color="emerald"
        />
      </div>

      {/* Verification Methodology Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl">
          <h3 className="text-sm font-bold text-[#F8FAFC] mb-1">Verification Mode Distribution</h3>
          <p className="text-xs text-[#94A3B8] mb-6">AI biometric vs QR code vs manual instructor entries</p>

          <div className="space-y-4">
            {/* Face Recognition */}
            <div className="p-4 rounded-xl bg-[#111C33] border border-[#1E2D4A]">
              <div className="flex items-center justify-between text-xs mb-2">
                <div className="flex items-center space-x-2">
                  <Camera className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-[#F8FAFC]">AI Face Recognition (Anti-Spoofing)</span>
                </div>
                <span className="font-mono text-cyan-300 font-bold">{methods['FACE'] || 0}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#070B14] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  style={{ width: `${Math.round(((methods['FACE'] || 0) / totalVerifications) * 100)}%` }}
                />
              </div>
            </div>

            {/* Expiring QR Code */}
            <div className="p-4 rounded-xl bg-[#111C33] border border-[#1E2D4A]">
              <div className="flex items-center justify-between text-xs mb-2">
                <div className="flex items-center space-x-2">
                  <QrCode className="w-4 h-4 text-purple-400" />
                  <span className="font-bold text-[#F8FAFC]">HMAC Signed QR Tokens</span>
                </div>
                <span className="font-mono text-purple-300 font-bold">{methods['QR'] || 0}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#070B14] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                  style={{ width: `${Math.round(((methods['QR'] || 0) / totalVerifications) * 100)}%` }}
                />
              </div>
            </div>

            {/* Manual Attendance */}
            <div className="p-4 rounded-xl bg-[#111C33] border border-[#1E2D4A]">
              <div className="flex items-center justify-between text-xs mb-2">
                <div className="flex items-center space-x-2">
                  <FileCheck className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-[#F8FAFC]">Manual / Administrative Overrides</span>
                </div>
                <span className="font-mono text-emerald-300 font-bold">{methods['MANUAL'] || 0}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#070B14] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                  style={{ width: `${Math.round(((methods['MANUAL'] || 0) / totalVerifications) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Institution Performance Ranking */}
        <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl">
          <div className="flex items-center space-x-2 mb-1">
            <Award className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Institution Ranking</h3>
          </div>
          <p className="text-xs text-[#94A3B8] mb-5">Ranked by volume of verified student attendance sessions</p>

          <div className="space-y-3">
            {(data?.institutions_ranking || []).map((inst, index) => (
              <div
                key={inst.code}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[#111C33] border border-[#1E2D4A]"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-400 font-bold flex items-center justify-center text-xs border border-blue-500/20">
                    #{index + 1}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#F8FAFC]">{inst.name}</p>
                    <p className="text-[10px] text-[#64748B]">{inst.code} • {inst.students} Students</p>
                  </div>
                </div>
                <Badge variant="cyan">{inst.attendance_records} Verified Events</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
