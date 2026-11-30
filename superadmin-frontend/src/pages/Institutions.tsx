import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Edit2,
  Users,
  GraduationCap,
  ShieldCheck,
  Power,
  AlertCircle
} from 'lucide-react';
import { api } from '@/services/api';
import type { Institution, SubscriptionPlan, InstitutionStatus } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { TopHeader } from '@/components/common/TopHeader';

export const Institutions: React.FC = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedInst, setSelectedInst] = useState<Institution | null>(null);
  const [actionMsg, setActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    slug: '',
    address: '',
    contact_email: '',
    contact_phone: '',
    subscription_plan: 'PROFESSIONAL' as SubscriptionPlan,
    max_students: 2000,
    max_teachers: 100,
  });

  const fetchInstitutions = async () => {
    try {
      setLoading(true);
      const res = await api.getInstitutions({ status_filter: statusFilter, search });
      setInstitutions(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutions();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchInstitutions();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMsg(null);
    try {
      await api.createInstitution(formData);
      setIsAddModalOpen(false);
      setFormData({
        code: '',
        name: '',
        slug: '',
        address: '',
        contact_email: '',
        contact_phone: '',
        subscription_plan: 'PROFESSIONAL',
        max_students: 2000,
        max_teachers: 100,
      });
      setActionMsg({ type: 'success', text: 'New institution provisioned successfully.' });
      fetchInstitutions();
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to create institution.' });
    }
  };

  const handleEdit = (inst: Institution) => {
    setSelectedInst(inst);
    setFormData({
      code: inst.code,
      name: inst.name,
      slug: inst.slug,
      address: inst.address || '',
      contact_email: inst.contact_email || '',
      contact_phone: inst.contact_phone || '',
      subscription_plan: inst.subscription_plan,
      max_students: inst.max_students,
      max_teachers: inst.max_teachers,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInst) return;
    try {
      await api.updateInstitution(selectedInst.id, {
        name: formData.name,
        address: formData.address,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        subscription_plan: formData.subscription_plan,
        max_students: formData.max_students,
        max_teachers: formData.max_teachers,
      });
      setIsEditModalOpen(false);
      setActionMsg({ type: 'success', text: `Institution '${formData.name}' updated successfully.` });
      fetchInstitutions();
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to update institution.' });
    }
  };

  const handleToggleStatus = async (inst: Institution) => {
    const newStatus: InstitutionStatus = inst.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    if (!window.confirm(`Are you sure you want to change status of '${inst.name}' to ${newStatus}?`)) return;

    try {
      await api.toggleInstitutionStatus(inst.id, newStatus);
      setActionMsg({ type: 'success', text: `Status updated to ${newStatus}.` });
      fetchInstitutions();
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to update status.' });
    }
  };

  return (
    <div className="space-y-6">
      <TopHeader
        title="Institution Management"
        subtitle="Provision and oversee multi-campus tenant instances"
        onRefresh={fetchInstitutions}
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
          <button onClick={() => setActionMsg(null)} className="hover:opacity-75">
            ✕
          </button>
        </div>
      )}

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#0D1527] border border-[#1E2D4A]">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center space-x-2">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by college name, code, or slug..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] hover:bg-[#162442] text-xs font-semibold text-[#F8FAFC] transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center space-x-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] hover:opacity-95 text-xs font-bold text-white shadow-lg shadow-blue-500/20 flex items-center space-x-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Provision College</span>
          </button>
        </div>
      </div>

      {/* Institutions Cards / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {institutions.map((inst) => (
          <div
            key={inst.id}
            className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] hover:border-[#2E436E] transition-all flex flex-col justify-between shadow-xl"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                    {inst.code}
                  </span>
                  <h3 className="text-base font-bold text-[#F8FAFC] mt-2 line-clamp-1">{inst.name}</h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5 line-clamp-1">{inst.address || 'Address not specified'}</p>
                </div>
                <Badge variant={inst.status === 'ACTIVE' ? 'success' : 'error'}>{inst.status}</Badge>
              </div>

              {/* Quota & Plan details */}
              <div className="mt-5 p-3.5 rounded-xl bg-[#111C33] border border-[#1E2D4A]/60 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#94A3B8]">Plan Tier</span>
                  <Badge variant="purple">{inst.subscription_plan}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#94A3B8]">Contact</span>
                  <span className="text-[#F8FAFC] font-medium truncate max-w-[150px]">{inst.contact_email || '-'}</span>
                </div>
              </div>

              {/* Statistics */}
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-lg bg-[#070B14]">
                  <p className="text-[10px] text-[#64748B]">Students</p>
                  <p className="text-xs font-bold text-[#F8FAFC]">{inst.stats?.students || 0}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#070B14]">
                  <p className="text-[10px] text-[#64748B]">Faculty</p>
                  <p className="text-xs font-bold text-[#F8FAFC]">{inst.stats?.teachers || 0}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#070B14]">
                  <p className="text-[10px] text-[#64748B]">Admins</p>
                  <p className="text-xs font-bold text-[#F8FAFC]">{inst.stats?.admins || 0}</p>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="mt-6 pt-4 border-t border-[#1E2D4A] flex items-center justify-between">
              <button
                onClick={() => handleEdit(inst)}
                className="flex items-center space-x-1.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Details</span>
              </button>

              <button
                onClick={() => handleToggleStatus(inst)}
                className={`flex items-center space-x-1 text-xs font-bold ${
                  inst.status === 'ACTIVE'
                    ? 'text-amber-400 hover:text-amber-300'
                    : 'text-emerald-400 hover:text-emerald-300'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{inst.status === 'ACTIVE' ? 'Suspend' : 'Activate'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Institution Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Provision New Institution"
        subtitle="Create an independent tenant college instance"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">College Code *</label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="e.g. IIT-001"
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Slug (Identifier) *</label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase() })}
                placeholder="e.g. iitd"
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Institution Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Indian Institute of Technology"
              className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Campus Address</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="City, State, Country"
              className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Contact Email</label>
              <input
                type="email"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                placeholder="admin@college.edu"
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Contact Phone</label>
              <input
                type="text"
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                placeholder="+91 9876543210"
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Plan Tier</label>
              <select
                value={formData.subscription_plan}
                onChange={(e) => setFormData({ ...formData, subscription_plan: e.target.value as SubscriptionPlan })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              >
                <option value="FREE">FREE</option>
                <option value="BASIC">BASIC</option>
                <option value="PROFESSIONAL">PROFESSIONAL</option>
                <option value="ENTERPRISE">ENTERPRISE</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Student Limit</label>
              <input
                type="number"
                value={formData.max_students}
                onChange={(e) => setFormData({ ...formData, max_students: parseInt(e.target.value) || 100 })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Faculty Limit</label>
              <input
                type="number"
                value={formData.max_teachers}
                onChange={(e) => setFormData({ ...formData, max_teachers: parseInt(e.target.value) || 20 })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#111C33] text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-xs font-bold text-white shadow-lg shadow-blue-500/20"
            >
              Provision College
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Institution Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Institution Details"
        subtitle={`Updating settings for ${formData.name}`}
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Institution Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Campus Address</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Contact Email</label>
              <input
                type="email"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Contact Phone</label>
              <input
                type="text"
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Plan Tier</label>
              <select
                value={formData.subscription_plan}
                onChange={(e) => setFormData({ ...formData, subscription_plan: e.target.value as SubscriptionPlan })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              >
                <option value="FREE">FREE</option>
                <option value="BASIC">BASIC</option>
                <option value="PROFESSIONAL">PROFESSIONAL</option>
                <option value="ENTERPRISE">ENTERPRISE</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Student Limit</label>
              <input
                type="number"
                value={formData.max_students}
                onChange={(e) => setFormData({ ...formData, max_students: parseInt(e.target.value) || 100 })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Faculty Limit</label>
              <input
                type="number"
                value={formData.max_teachers}
                onChange={(e) => setFormData({ ...formData, max_teachers: parseInt(e.target.value) || 20 })}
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
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
