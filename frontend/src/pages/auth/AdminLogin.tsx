import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/features/authentication/AuthContext';
import { Shield, ArrowLeft, ArrowRight, AlertCircle, Lock, GraduationCap, User } from 'lucide-react';
import { FormInput } from '@/components/ui/FormInput';
import { PasswordInput } from '@/components/ui/PasswordInput';

export const AdminLogin: React.FC = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.must_change_password) {
        navigate('/change-password');
      } else if (user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (user.role === 'TEACHER') {
        navigate('/teacher/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) return;

    setErrorMsg(null);
    setLoading(true);

    try {
      const loggedUser = await login(identifier.trim(), password.trim());
      if (loggedUser.must_change_password) {
        navigate('/change-password');
      } else if (loggedUser.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (loggedUser.role === 'TEACHER') {
        navigate('/teacher/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err: any) {
      setErrorMsg(
        err.message || 'Invalid administrator credentials. Access restricted to authorized campus staff.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080D19] text-[#F8FAFC] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-radial-subtle">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Back Link */}
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/get-started"
            className="inline-flex items-center text-xs font-semibold text-[#A1AEC2] hover:text-[#22D3EE] p-2 px-3 rounded-xl bg-[#111D30] border border-[#23334A] hover:border-[#22D3EE] hover:shadow-[0_0_15px_rgba(34,211,238,0.25)] transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> All Portals
          </Link>
          <Link to="/" className="flex items-center space-x-2 group">
            <img
              src="/assets/attendx-logo.png"
              alt="AttendX"
              className="w-8 h-8 object-contain rounded-xl group-hover:scale-105 group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.6)] transition-all"
            />
            <span className="text-lg font-bold tracking-tight text-[#F8FAFC]">Attend<span className="text-[#3B82F6] group-hover:text-[#22D3EE] transition-colors">X</span></span>
          </Link>
        </div>

        {/* Card Header */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/15 text-[#A855F7] border border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.35)] flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7" />
          </div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[11px] font-semibold mb-2 shadow-[0_0_10px_rgba(168,85,247,0.2)]">
            <Lock className="w-3 h-3 text-[#A855F7]" />
            <span>Restricted Governance Portal</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F8FAFC]">
            Administrator Login
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#A1AEC2]">
            Enter your administrative credentials to access institutional controls
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#111D30] py-8 px-6 sm:px-8 rounded-3xl border border-[#2B3E60] hover:border-[#8B5CF6]/60 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_35px_rgba(139,92,246,0.2)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_45px_rgba(139,92,246,0.35)] transition-all duration-300 space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm flex items-start space-x-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Demo Fill Card */}
          <div className="p-3 rounded-2xl bg-purple-950/30 border border-purple-500/30 flex items-center justify-between text-xs">
            <div>
              <p className="text-purple-400 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                Demo Administrator Credentials
              </p>
              <p className="text-[#A1AEC2] mt-0.5 text-[11px]">
                admin@gcrg.edu.in • Admin@123
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIdentifier('admin@gcrg.edu.in');
                setPassword('Admin@123');
                setErrorMsg(null);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 hover:border-purple-400 font-medium transition-all shadow-[0_0_10px_rgba(168,85,247,0.2)] hover:shadow-[0_0_15px_rgba(168,85,247,0.4)] text-[11px] cursor-pointer"
            >
              Fill Demo
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Admin ID or Email"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. ADM-001 or admin@institute.edu"
              required
              autoFocus
            />

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1AEC2]">
                  Master Password <span className="text-[#EF4444]">*</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-[#8B5CF6] hover:text-[#A78BFA] font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !identifier.trim() || !password}
              className="w-full mt-2 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-[#2563EB] to-[#8B5CF6] hover:opacity-100 shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:shadow-[0_0_35px_rgba(139,92,246,0.7),0_0_55px_rgba(59,130,246,0.4)] hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all duration-250 flex items-center justify-center space-x-2 border border-white/10 hover:border-white/30 cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Sign in as Administrator'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1" />
            </button>
          </form>

          {/* Security Notice */}
          <div className="pt-4 border-t border-[#23334A] text-center">
            <p className="text-[11px] text-[#64748B] leading-relaxed">
              Administrative sessions are cryptographically logged with IP telemetry. Unauthorized access attempts are strictly audited.
            </p>
          </div>

          {/* Other Portal Quick Switcher */}
          <div className="pt-2 flex items-center justify-between text-xs text-[#64748B]">
            <Link
              to="/student/login"
              className="hover:text-[#22D3EE] hover:drop-shadow-[0_0_6px_rgba(34,211,238,0.5)] transition-all flex items-center"
            >
              <GraduationCap className="w-3.5 h-3.5 mr-1" /> Student Login
            </Link>
            <Link
              to="/teacher/login"
              className="hover:text-[#3B82F6] hover:drop-shadow-[0_0_6px_rgba(59,130,246,0.5)] transition-all flex items-center"
            >
              <User className="w-3.5 h-3.5 mr-1" /> Faculty Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
