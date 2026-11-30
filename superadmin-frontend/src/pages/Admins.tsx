import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Plus,
  Building2,
  KeyRound,
  Power,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { api } from '@/services/api';
import type { InstituteAdmin, Institution } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { TopHeader } from '@/components/common/TopHeader';

export const Admins: React.FC = () => {
  const [admins, setAdmins] = useState<InstituteAdmin[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<InstituteAdmin | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [actionMsg, setActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    institution_id: 1,
    full_name: '',
    email: '',
    user_code: '',
    phone_number: '',
    initial_password: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [adminList, instList] = await Promise.all([
        api.getAdmins(),
        api.getInstitutions()
      ]);
      setAdmins(adminList);
      setInstitutions(instList);
      if (instList.length > 0 && !formData.institution_id) {
        setFormData((prev) => ({ ...prev, institution_id: instList[0].id }));
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMsg(null);
    try {
      await api.createAdmin(formData);
      setIsAddModalOpen(false);
      setFormData({
        institution_id: institutions[0]?.id || 1,
        full_name: '',
        email: '',
        user_code: '',
        phone_number: '',
        initial_password: '',
      });
      setActionMsg({ type: 'success', text: 'Institute Administrator provisioned successfully.' });
      fetchData();
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to create administrator.' });
    }
  };

  const handleToggleStatus = async (admin: InstituteAdmin) => {
    const nextState = !admin.is_active;
    try {
      await api.toggleAdminStatus(admin.id, nextState);
      setActionMsg({ type: 'success', text: `Admin ${admin.user_code} account ${nextState ? 'activated' : 'deactivated'}.` });
      fetchData();
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to update admin status.' });
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmin || !newPassword) return;

    try {
      await api.resetAdminPassword(selectedAdmin.id, newPassword);
      setIsResetModalOpen(false);
      setNewPassword('');
      setActionMsg({ type: 'success', text: `Password reset successfully for ${selectedAdmin.user_code}.` });
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to reset password.' });
    }
  };

  return (
    <div className="space-y-6">
      <TopHeader
        title="Institute Administrator Management"
        subtitle="Provision and govern campus-level administrative credentials"
        onRefresh={fetchData}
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

      {/* Control Bar */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0D1527] border border-[#1E2D4A]">
        <div>
          <h3 className="text-sm font-bold text-[#F8FAFC]">Active Campus Administrators</h3>
          <p className="text-xs text-[#94A3B8]">Each administrator governs an assigned institution instance</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] hover:opacity-95 text-xs font-bold text-white shadow-lg shadow-blue-500/20 flex items-center space-x-2 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Provision Institute Admin</span>
        </button>
      </div>

      {/* Admins Table */}
      <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111C33] text-[#94A3B8] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3.5 px-4 rounded-l-lg">Admin Code</th>
                <th className="py-3.5 px-4">Full Name</th>
                <th className="py-3.5 px-4">Email Address</th>
                <th className="py-3.5 px-4">Assigned Institution</th>
                <th className="py-3.5 px-4">Account Status</th>
                <th className="py-3.5 px-4 text-right rounded-r-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]/50">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-[#111C33]/50 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-purple-400">{admin.user_code}</td>
                  <td className="py-4 px-4 font-semibold text-[#F8FAFC]">{admin.full_name}</td>
                  <td className="py-4 px-4 text-[#94A3B8]">{admin.email}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-1.5">
                      <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="font-medium text-[#F8FAFC]">{admin.institution_name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <Badge variant={admin.is_active ? 'success' : 'error'}>
                      {admin.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </Badge>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setSelectedAdmin(admin);
                          setIsResetModalOpen(true);
                        }}
                        title="Reset Administrator Password"
                        className="p-1.5 rounded-lg bg-[#111C33] hover:bg-[#1A2846] text-blue-400 border border-[#1E2D4A] transition-colors"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleToggleStatus(admin)}
                        title={admin.is_active ? 'Deactivate Account' : 'Activate Account'}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          admin.is_active
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Admin Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Provision Institute Administrator"
        subtitle="Grant campus management credentials to an institutional head"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Target Institution *</label>
            <select
              required
              value={formData.institution_id}
              onChange={(e) => setFormData({ ...formData, institution_id: parseInt(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
            >
              {institutions.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} ({i.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Admin Full Name *</label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="e.g. Dr. Rajesh Sharma"
              className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="admin@institution.edu"
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Admin Code (Optional)</label>
              <input
                type="text"
                value={formData.user_code}
                onChange={(e) => setFormData({ ...formData, user_code: e.target.value.toUpperCase() })}
                placeholder="Leave blank for auto-ID"
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Initial Password *</label>
              <input
                type="password"
                required
                minLength={8}
                value={formData.initial_password}
                onChange={(e) => setFormData({ ...formData, initial_password: e.target.value })}
                placeholder="Min 8 characters"
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone_number}
                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                placeholder="+91 9876543210"
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#111C33] text-xs font-semibold text-[#94A3B8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-xs font-bold text-white shadow-lg shadow-blue-500/20"
            >
              Provision Administrator
            </button>
          </div>
        </form>
      </Modal>

      {/* Password Reset Modal */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Reset Administrator Password"
        subtitle={`Setting new credentials for ${selectedAdmin?.user_code} (${selectedAdmin?.full_name})`}
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#A1AEC2] mb-1">New Master Password *</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsResetModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#111C33] text-xs font-semibold text-[#94A3B8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-xs font-bold text-white shadow-lg"
            >
              Update Password
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
