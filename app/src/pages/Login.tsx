import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ClipboardCheck, User, Shield, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import type { UserRole } from '@/types';

export function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const addToast = useUIStore((s) => s.addToast);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [role, setRole] = useState<UserRole>('mahasiswa');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (isAuthenticated) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!email) errs.email = 'Email wajib diisi';
    if (!password) errs.password = 'Password wajib diisi';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    const success = login(role, email, password);
    setLoading(false);
    if (success) {
      addToast('success', 'Login Berhasil', `Selamat datang kembali!`);
      navigate('/dashboard');
    } else {
      addToast('error', 'Login Gagal', 'Email, password, atau role tidak sesuai.');
    }
  };

  const quickFill = (r: UserRole) => {
    setRole(r);
    setEmail(r === 'admin' ? 'admin@attendx.com' : 'mhs@attendx.com');
    setPassword('password');
    setErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="w-full max-w-[420px] bg-white rounded-[20px] shadow-[0_10px_40px_rgba(0,0,0,0.12)] p-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <ClipboardCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">AttendX</h1>
          <p className="text-sm text-slate-400 mt-1">Sistem Absensi Mahasiswa</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => quickFill('mahasiswa')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${
              role === 'mahasiswa'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 text-slate-500 hover:border-slate-300'
            }`}
          >
            <User className="w-4 h-4" />
            Mahasiswa
          </button>
          <button
            type="button"
            onClick={() => quickFill('admin')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${
              role === 'admin'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 text-slate-500 hover:border-slate-300'
            }`}
          >
            <Shield className="w-4 h-4" />
            Admin
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '' })); }}
              placeholder="email@example.com"
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20 transition-all ${
                errors.email ? 'border-red-400' : 'border-slate-200'
              }`}
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '' })); }}
                placeholder="••••••••"
                className={`w-full px-4 py-3 pr-12 border rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20 transition-all ${
                  errors.password ? 'border-red-400' : 'border-slate-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-[0_2px_8px_rgba(79,70,229,0.25)] hover:shadow-[0_4px_12px_rgba(79,70,229,0.35)] disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Memuat...
              </>
            ) : (
              'Masuk'
            )}
          </button>
        </form>

        <div className="mt-6 p-3 bg-slate-50 rounded-xl text-center">
          <p className="text-xs text-slate-400">Gunakan akun demo:</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {role === 'admin' ? 'admin@attendx.com' : 'mhs@attendx.com'} / password
          </p>
        </div>
      </motion.div>
    </div>
  );
}
