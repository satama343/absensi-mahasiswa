import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Users,
  TrendingUp,
  Clock,
  XCircle,
  Download,
  Plus,
  Filter,
  Pencil,
  Trash2,
  CheckCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useAuthStore } from '@/stores/authStore';
import { useAbsensiStore } from '@/stores/absensiStore';
import { StatusBadge } from '@/components/StatusBadge';
import type { UserRole } from '@/types';

const mkData = [
  { name: 'Pemrograman Web', hadir: 85, telat: 10, alpha: 5 },
  { name: 'Basis Data', hadir: 90, telat: 5, alpha: 5 },
  { name: 'Jaringan Komputer', hadir: 78, telat: 12, alpha: 10 },
  { name: 'Algoritma', hadir: 82, telat: 8, alpha: 10 },
];

export function Absensi() {
  const user = useAuthStore((s) => s.user);
  const { records } = useAbsensiStore();
  const role: UserRole = user?.role ?? 'mahasiswa';
  const isAdmin = role === 'admin';

  const myRecords = records.filter((r) => r.mahasiswaId === '2');
  const hadirCount = myRecords.filter((r) => r.status === 'hadir').length;
  const alphaCount = myRecords.filter((r) => r.status === 'alpha').length;
  const kehadiranPercent = Math.round((hadirCount / 48) * 100);

  const [search, setSearch] = useState('');
  const [filterMK, setFilterMK] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua Status');

  const adminFiltered = records.filter((r) => {
    if (search && !r.mahasiswaName.toLowerCase().includes(search.toLowerCase()) && !r.nim.includes(search)) return false;
    if (filterMK !== 'Semua' && r.mataKuliah !== filterMK) return false;
    if (filterStatus !== 'Semua Status' && r.status !== filterStatus.toLowerCase()) return false;
    return true;
  });

  if (isAdmin) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Data Absensi</h1>
            <p className="text-sm text-slate-400 mt-1">Kelola dan pantau data kehadiran mahasiswa</p>
          </div>
          <div className="flex gap-3">
            <button className="px-4 py-2.5 border border-slate-200 text-slate-500 rounded-xl text-sm hover:border-indigo-500 hover:text-indigo-600 transition-all flex items-center gap-2">
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <button className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-[0_2px_8px_rgba(79,70,229,0.25)] flex items-center gap-2">
              <Plus className="w-4 h-4" /> Input Manual
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Users, bg: 'bg-blue-50', color: 'text-blue-600', value: '1,247', label: 'Total record absensi' },
            { icon: TrendingUp, bg: 'bg-emerald-50', color: 'text-emerald-600', value: '87%', label: 'Tingkat kehadiran' },
            { icon: Clock, bg: 'bg-amber-50', color: 'text-amber-600', value: '124', label: 'Mahasiswa terlambat' },
            { icon: XCircle, bg: 'bg-red-50', color: 'text-red-600', value: '89', label: 'Tanpa keterangan' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
            >
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className={`text-2xl font-bold mt-3 ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex flex-wrap items-center gap-3 p-4 bg-white rounded-xl border border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama/NIM..." className="pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 w-48" />
          </div>
          <select value={filterMK} onChange={(e) => setFilterMK(e.target.value)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500">
            {['Semua', 'Pemrograman Web', 'Basis Data', 'Jaringan Komputer', 'Algoritma'].map((mk) => <option key={mk} value={mk}>{mk}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500">
            {['Semua Status', 'Hadir', 'Telat', 'Alpha', 'Izin'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-all flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-slate-800">Daftar Absensi</h3>
            <span className="text-xs text-slate-400">Menampilkan {adminFiltered.length} data</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  {['No', 'Nama', 'NIM', 'Kelas', 'Mata Kuliah', 'Pertemuan', 'Tanggal', 'Jam', 'Status', 'Aksi'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-3.5 first:rounded-l-lg last:rounded-r-lg">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adminFiltered.map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5 text-sm text-slate-500">{i + 1}</td>
                    <td className="px-4 py-3.5 text-sm font-medium text-slate-700">{r.mahasiswaName}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">{r.nim}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{r.kelas}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{r.mataKuliah}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{r.pertemuan}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{r.tanggal}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{r.jamMasuk || '—'}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={r.status} detail={r.status === 'telat' && r.jamMasuk ? ` (+${parseInt(r.jamMasuk.split(':')[1]) || 0}m)` : undefined} /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex gap-2">
                        <button className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ===================== MAHASISWA VIEW ===================== */
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Data Absensi</h1>
        <p className="text-sm text-slate-400 mt-1">Riwayat kehadiran Anda di semua mata kuliah</p>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] text-center"
        >
          <div className="relative w-16 h-16 mx-auto">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="26" fill="none" stroke="#f1f5f9" strokeWidth="5" />
              <motion.circle
                cx="32" cy="32" r="26" fill="none" stroke="url(#grad1)" strokeWidth="5"
                strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 26}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 26 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 26 * (1 - kehadiranPercent / 100) }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
              <defs>
                <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-indigo-600">{kehadiranPercent}%</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">Tingkat Kehadiran</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
        >
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-3">{hadirCount}</p>
          <p className="text-xs text-slate-400 mt-1">Dari 48 pertemuan</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
        >
          <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
            <XCircle className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-red-600 mt-3">{alphaCount}</p>
          <p className="text-xs text-slate-400 mt-1">Pertemuan tidak hadir</p>
        </motion.div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3">
        <select className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 bg-white">
          <option>Semester Genap 2024/2025</option>
          <option>Semester Ganjil 2024/2025</option>
        </select>
        <select value={filterMK} onChange={(e) => setFilterMK(e.target.value)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 bg-white">
          {['Semua', 'Pemrograman Web', 'Basis Data', 'Jaringan Komputer', 'Algoritma'].map((mk) => <option key={mk} value={mk}>{mk}</option>)}
        </select>
      </div>

      {/* Riwayat Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Riwayat Kehadiran</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                {['No', 'Tanggal', 'Mata Kuliah', 'Pertemuan', 'Status', 'Jam Masuk', 'Keterangan'].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-3.5 first:rounded-l-lg last:rounded-r-lg">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(filterMK === 'Semua' ? myRecords : myRecords.filter((r) => r.mataKuliah === filterMK)).map((r, i) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3.5 text-sm text-slate-500">{i + 1}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{r.tanggal}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{r.mataKuliah}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{r.pertemuan}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{r.jamMasuk || '—'}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-400">{r.keterangan || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Chart per MK */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-5">Kehadiran per Mata Kuliah</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={mkData} layout="vertical" barSize={16}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} unit="%" />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} width={140} />
            <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="hadir" fill="#10B981" radius={[0, 4, 4, 0]} />
            <Bar dataKey="telat" fill="#F59E0B" radius={[0, 4, 4, 0]} />
            <Bar dataKey="alpha" fill="#EF4444" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
