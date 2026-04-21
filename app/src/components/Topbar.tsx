import { useLocation } from 'react-router-dom';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/absensi': 'Data Absensi',
  '/tugas': 'Daftar Tugas',
  '/scan': 'Pemindaian QR Code',
};

export function Topbar() {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const title = pageTitles[location.pathname] || 'Dashboard';

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <header className="h-[72px] bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-30">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {user?.role === 'admin' && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari mahasiswa atau data..."
              className="w-[280px] pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20 transition-all"
            />
          </div>
        )}

        <button className="relative p-2.5 rounded-xl hover:bg-slate-100 transition-colors">
          <Bell className="w-5 h-5 text-slate-500" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-sm font-semibold">
            {user?.name ? getInitials(user.name) : '?'}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-slate-700">{user?.name || 'Guest'}</p>
          </div>
          <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
            user?.role === 'admin' ? 'bg-indigo-50 text-indigo-600' : 'bg-violet-50 text-violet-600'
          }`}>
            {user?.role === 'admin' ? 'Admin' : 'Mahasiswa'}
          </span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </div>
      </div>
    </header>
  );
}
