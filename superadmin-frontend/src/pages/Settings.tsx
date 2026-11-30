import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Server,
  Shield,
  Save,
  CheckCircle,
  Database,
  Lock,
  Globe
} from 'lucide-react';
import { api } from '@/services/api';
import type { PlatformSettings } from '@/types';
import { TopHeader } from '@/components/common/TopHeader';

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.getSettings();
      setSettings(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await api.updateSettings(settings);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-3 border-[#3B82F6] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <TopHeader
        title="Platform & System Settings"
        subtitle="Global runtime configurations, tenancy parameters, and operational controls"
        onRefresh={fetchSettings}
        isRefreshing={loading}
      />

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>Platform settings updated and committed successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Core Platform Identity */}
        <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl space-y-4">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-[#1E2D4A]">
            <Server className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Platform Identity</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Platform Name</label>
              <input
                type="text"
                value={settings.platform_name}
                onChange={(e) => setSettings({ ...settings, platform_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Support Email</label>
              <input
                type="email"
                value={settings.support_email}
                onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>
        </div>

        {/* Security & Access Policies */}
        <div className="p-6 rounded-2xl bg-[#0D1527] border border-[#1E2D4A] shadow-xl space-y-4">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-[#1E2D4A]">
            <Lock className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Security & Session Limits</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">JWT Session Expiry (Hours)</label>
              <input
                type="number"
                value={settings.jwt_expiry_hours}
                onChange={(e) => setSettings({ ...settings, jwt_expiry_hours: parseInt(e.target.value) || 8 })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A1AEC2] mb-1">Default Free Student Quota</label>
              <input
                type="number"
                value={settings.default_free_limit_students}
                onChange={(e) => setSettings({ ...settings, default_free_limit_students: parseInt(e.target.value) || 100 })}
                className="w-full px-3 py-2 rounded-xl bg-[#111C33] border border-[#1E2D4A] text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center space-x-3">
            <input
              type="checkbox"
              id="maint"
              checked={settings.maintenance_mode}
              onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600 bg-[#111C33] border-[#1E2D4A] focus:ring-blue-500"
            />
            <label htmlFor="maint" className="text-xs text-[#F8FAFC] font-semibold">
              Enable Platform Maintenance Mode (Restrict non-admin access)
            </label>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-xs font-bold text-white shadow-lg shadow-blue-500/20 flex items-center space-x-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save System Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
