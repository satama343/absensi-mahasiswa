import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  CheckSquare,
  History,
  ScanLine,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types';

const adminTabs = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Absensi', icon: ClipboardList, path: '/absensi' },
  { label: 'Tugas', icon: CheckSquare, path: '/tugas' },
  { label: 'Riwayat', icon: History, path: '/absensi' },
];

const mhsTabs = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Scan', icon: ScanLine, path: '/scan' },
  { label: 'Tugas', icon: CheckSquare, path: '/tugas' },
  { label: 'Riwayat', icon: History, path: '/absensi' },
];

export function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const role: UserRole = user?.role ?? 'mahasiswa';
  const tabs = role === 'admin' ? adminTabs : mhsTabs;

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 flex items-center justify-around z-50 md:hidden">
      {tabs.map((tab) => {
        const isActive = location.pathname === tab.path;
        const Icon = tab.icon;
        return (
          <button
            key={tab.path + tab.label}
            onClick={() => navigate(tab.path)}
            className={`flex flex-col items-center gap-1 py-2 px-4 ${
              isActive ? 'text-indigo-600' : 'text-slate-400'
            }`}
          >
            <Icon className="w-[22px] h-[22px]" />
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
