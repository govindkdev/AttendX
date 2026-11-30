import React, { useState, useEffect } from 'react';
import {
  ScrollText,
  Search,
  Filter,
  ShieldAlert,
  Clock,
  Terminal,
  RefreshCw
} from 'lucide-react';
import { api } from '@/services/api';
import type { AuditLogEntry } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { TopHeader } from '@/components/common/TopHeader';

export const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.getAuditLogs({ action: actionFilter || undefined, limit: 100 });
      setLogs(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  const getActionBadgeVariant = (action: string) => {
    if (action.includes('LOGIN') || action.includes('SUCCESS')) return 'success';
    if (action.includes('CREATE') || action.includes('PROVISION')) return 'purple';
    if (action.includes('TOGGLE') || action.includes('STATUS')) return 'warning';
    if (action.includes('DELETE') || action.includes('SUSPEND')) return 'error';
    return 'info';
  };

  return (
    <div className="space-y-6">
      <TopHeader
        title="Platform Security & Audit Trail"
        subtitle="Immutable security event logging across all institutional tenants"
        onRefresh={fetchLogs}
        isRefreshing={loading}
      />

      {/* Control Bar */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0D1527] border border-[#1E2D4A]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            placeholder="Filter by action (e.g. LOGIN, CREATE, TOGGLE)..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#3B82F6]"
          />
        </div>
        <span className="text-xs text-[#94A3B8] font-semibold">{logs.length} Logged Events</span>
      </div>

      {/* Audit Log Table */}
      <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#111C33] text-[#94A3B8] uppercase text-[10px] tracking-wider font-sans">
              <tr>
                <th className="py-3 px-4 rounded-l-lg">Timestamp</th>
                <th className="py-3 px-4">Event Action</th>
                <th className="py-3 px-4">Actor Role</th>
                <th className="py-3 px-4">Event Details</th>
                <th className="py-3 px-4 rounded-r-lg text-right">Client IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]/50">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#111C33]/50 transition-colors">
                  <td className="py-3.5 px-4 text-[#94A3B8] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={getActionBadgeVariant(log.action)}>{log.action}</Badge>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-purple-300">
                    {log.actor_role}
                  </td>
                  <td className="py-3.5 px-4 text-[#F8FAFC] font-sans">
                    {log.details}
                  </td>
                  <td className="py-3.5 px-4 text-right text-[#64748B]">
                    {log.ip_address || '127.0.0.1'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
