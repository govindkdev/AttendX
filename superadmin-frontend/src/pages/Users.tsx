import React, { useState, useEffect } from 'react';
import {
  Users as UsersIcon,
  Search,
  Filter,
  Building2,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { api } from '@/services/api';
import type { GlobalUser, Institution } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { TopHeader } from '@/components/common/TopHeader';

export const Users: React.FC = () => {
  const [users, setUsers] = useState<GlobalUser[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [instFilter, setInstFilter] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(0);
  const limit = 20;

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.getUsers({
        institution_id: instFilter,
        role_filter: roleFilter,
        search,
        skip: page * limit,
        limit,
      });
      setUsers(res.items);
      setTotal(res.total);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getInstitutions().then(setInstitutions).catch(console.error);
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, instFilter, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchUsers();
  };

  const roleBadgeColor = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'purple';
      case 'ADMIN':
        return 'info';
      case 'TEACHER':
        return 'cyan';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      <TopHeader
        title="Global User Directory"
        subtitle="Cross-institution user discovery, identity verification, and role governance"
        onRefresh={fetchUsers}
        isRefreshing={loading}
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-2xl bg-[#0D1527] border border-[#1E2D4A]">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center space-x-2">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or user code..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] hover:bg-[#162442] text-xs font-semibold text-[#F8FAFC]"
          >
            Filter
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          {/* Institution Filter */}
          <select
            value={instFilter || ''}
            onChange={(e) => {
              setInstFilter(e.target.value ? parseInt(e.target.value) : undefined);
              setPage(0);
            }}
            className="px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
          >
            <option value="">All Institutions</option>
            {institutions.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} ({i.code})
              </option>
            ))}
          </select>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
          >
            <option value="">All Roles</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="ADMIN">Institute Admin</option>
            <option value="TEACHER">Faculty / Teacher</option>
            <option value="STUDENT">Student</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#111C33] text-[#94A3B8] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4 rounded-l-lg">User Code</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Affiliated College</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 rounded-r-lg">Registration Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]/50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#111C33]/50 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-400">{u.user_code}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#F8FAFC]">{u.full_name}</td>
                  <td className="py-3.5 px-4 text-[#94A3B8]">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={roleBadgeColor(u.role)}>{u.role}</Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-1.5 text-[#A1AEC2]">
                      <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="truncate max-w-[180px]">{u.institution_name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={u.is_active ? 'success' : 'error'}>
                      {u.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-[#94A3B8]">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="mt-5 pt-4 border-t border-[#1E2D4A] flex items-center justify-between text-xs text-[#94A3B8]">
          <span>
            Showing {users.length > 0 ? page * limit + 1 : 0} to {Math.min((page + 1) * limit, total)} of {total} records
          </span>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="p-1.5 rounded-lg bg-[#111C33] border border-[#1E2D4A] hover:bg-[#162442] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-[#F8FAFC]">
              Page {page + 1} of {Math.max(1, Math.ceil(total / limit))}
            </span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={(page + 1) * limit >= total}
              className="p-1.5 rounded-lg bg-[#111C33] border border-[#1E2D4A] hover:bg-[#162442] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
