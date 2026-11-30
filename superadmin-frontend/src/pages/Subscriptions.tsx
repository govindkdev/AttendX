import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Check,
  Building2,
  TrendingUp,
  AlertTriangle,
  Clock,
  Sparkles,
  Edit2
} from 'lucide-react';
import { api } from '@/services/api';
import type { SubscriptionsData, SubscriptionPlan } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { TopHeader } from '@/components/common/TopHeader';

export const Subscriptions: React.FC = () => {
  const [data, setData] = useState<SubscriptionsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedSub, setSelectedSub] = useState<any>(null);
  const [targetPlan, setTargetPlan] = useState<SubscriptionPlan>('PROFESSIONAL');
  const [maxStudents, setMaxStudents] = useState(2000);
  const [maxTeachers, setMaxTeachers] = useState(100);
  const [actionMsg, setActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const res = await api.getSubscriptions();
      setData(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleOpenEdit = (sub: any) => {
    setSelectedSub(sub);
    setTargetPlan(sub.plan);
    setMaxStudents(sub.max_students);
    setMaxTeachers(100);
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    try {
      await api.updateSubscription(selectedSub.institution_id, {
        subscription_plan: targetPlan,
        max_students: maxStudents,
        max_teachers: maxTeachers,
      });
      setIsEditModalOpen(false);
      setActionMsg({ type: 'success', text: `Subscription updated for ${selectedSub.institution_name}.` });
      fetchSubscriptions();
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to update plan.' });
    }
  };

  return (
    <div className="space-y-8">
      <TopHeader
        title="Subscription & Plan Governance"
        subtitle="Manage multi-tenant software tiers, quotas, and renewal tracking"
        onRefresh={fetchSubscriptions}
        isRefreshing={loading}
      />

      {actionMsg && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs font-semibold ${
            actionMsg.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border border-red-500/30 text-red-300'
          }`}
        >
          <span>{actionMsg.text}</span>
          <button onClick={() => setActionMsg(null)} className="hover:opacity-75">✕</button>
        </div>
      )}

      {/* Tier Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {(data?.plans || []).map((plan) => (
          <div
            key={plan.name}
            className={`p-6 rounded-2xl border transition-all flex flex-col justify-between ${
              plan.name === 'ENTERPRISE'
                ? 'bg-gradient-to-b from-[#121B35] to-[#0A101D] border-purple-500/40 shadow-xl shadow-purple-500/5'
                : 'bg-[#0D1527] border-[#1E2D4A]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-[#F8FAFC] tracking-wider uppercase">{plan.name}</h3>
                {plan.name === 'ENTERPRISE' && (
                  <span className="p-1 rounded bg-purple-500/20 text-purple-300">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <p className="text-2xl font-black text-[#F8FAFC] mt-3">{plan.price}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                Up to {plan.student_limit.toLocaleString()} students • {plan.teacher_limit} educators
              </p>

              <div className="mt-5 pt-4 border-t border-[#1E2D4A] space-y-2">
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-center space-x-2 text-xs text-[#94A3B8]">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#1E2D4A]/50 flex items-center justify-between text-xs">
              <span className="text-[#64748B]">Active Tenants:</span>
              <Badge variant="purple">{data?.distribution[plan.name] || 0} Colleges</Badge>
            </div>
          </div>
        ))}
      </div>

      {/* Subscriptions Status Table */}
      <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl">
        <h3 className="text-sm font-bold text-[#F8FAFC] mb-1">Active College Subscriptions & Quota Utilization</h3>
        <p className="text-xs text-[#94A3B8] mb-5">Live student enrollment vs license allocation</p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111C33] text-[#94A3B8] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4 rounded-l-lg">Institution</th>
                <th className="py-3 px-4">Current Tier</th>
                <th className="py-3 px-4">License Utilization</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Expiration / Renewal</th>
                <th className="py-3 px-4 rounded-r-lg text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]/50">
              {(data?.subscriptions || []).map((sub) => (
                <tr key={sub.institution_id} className="hover:bg-[#111C33]/50 transition-colors">
                  <td className="py-4 px-4">
                    <p className="font-bold text-[#F8FAFC]">{sub.institution_name}</p>
                    <p className="text-[11px] font-mono text-blue-400">{sub.institution_code}</p>
                  </td>
                  <td className="py-4 px-4">
                    <Badge variant={sub.plan === 'ENTERPRISE' ? 'purple' : 'info'}>{sub.plan}</Badge>
                  </td>
                  <td className="py-4 px-4 w-60">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#94A3B8]">
                          {sub.active_students} / {sub.max_students}
                        </span>
                        <span className="font-bold text-[#F8FAFC]">{sub.utilization_percent}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#111C33] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            sub.utilization_percent > 85 ? 'bg-amber-400' : 'bg-blue-500'
                          }`}
                          style={{ width: `${Math.min(100, sub.utilization_percent)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <Badge variant={sub.status === 'ACTIVE' ? 'success' : 'error'}>{sub.status}</Badge>
                  </td>
                  <td className="py-4 px-4 text-[#94A3B8]">
                    {sub.expires_at ? new Date(sub.expires_at).toLocaleDateString() : 'Continuous (Enterprise)'}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleOpenEdit(sub)}
                      className="px-3 py-1.5 rounded-lg bg-[#111C33] border border-[#1E2D4A] hover:bg-[#162442] text-xs font-semibold text-blue-400 flex items-center space-x-1.5 ml-auto"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Modify Plan</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modify Plan Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Modify College Subscription Plan"
        subtitle={`Adjusting software tier for ${selectedSub?.institution_name}`}
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Select Subscription Tier *</label>
            <select
              value={targetPlan}
              onChange={(e) => setTargetPlan(e.target.value as SubscriptionPlan)}
              className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
            >
              <option value="FREE">FREE (100 Students)</option>
              <option value="BASIC">BASIC (500 Students)</option>
              <option value="PROFESSIONAL">PROFESSIONAL (2,000 Students)</option>
              <option value="ENTERPRISE">ENTERPRISE (Custom)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Max Student Quota</label>
              <input
                type="number"
                value={maxStudents}
                onChange={(e) => setMaxStudents(parseInt(e.target.value) || 100)}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Max Faculty Quota</label>
              <input
                type="number"
                value={maxTeachers}
                onChange={(e) => setMaxTeachers(parseInt(e.target.value) || 20)}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#111C33] text-xs font-semibold text-[#94A3B8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-xs font-bold text-white shadow-lg"
            >
              Save Subscription
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
