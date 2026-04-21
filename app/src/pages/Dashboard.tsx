import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CheckCircle,
  Clock,
  XCircle,
  ClipboardCheck,
  AlertCircle,
  ScanLine,
  Camera,
  Calendar,
  RefreshCw,
  ArrowRight,
  QrCode,
  CheckSquare,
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
import QRCode from 'react-qr-code';
import { useAuthStore } from '@/stores/authStore';
import { useAbsensiStore } from '@/stores/absensiStore';
import { useTugasStore } from '@/stores/tugasStore';
import { useQRStore } from '@/stores/qrStore';
import { useUIStore } from '@/stores/uiStore';
import { buildQRPayload } from '@/lib/qr';
import { StatisticCard } from '@/components/StatisticCard';
import { StatusBadge } from '@/components/StatusBadge';
import type { UserRole } from '@/types';

const chartData = [
  { day: 'Sen', hadir: 45, telat: 3, alpha: 2 },
  { day: 'Sel', hadir: 42, telat: 5, alpha: 3 },
  { day: 'Rab', hadir: 48, telat: 2, alpha: 0 },
  { day: 'Kam', hadir: 44, telat: 4, alpha: 2 },
  { day: 'Jum', hadir: 40, telat: 6, alpha: 4 },
  { day: 'Sab', hadir: 0, telat: 0, alpha: 0 },
  { day: 'Min', hadir: 0, telat: 0, alpha: 0 },
];

const mataKuliahOptions = ['Pemrograman Web', 'Basis Data', 'Jaringan Komputer', 'Algoritma'];

/* ===================== ADMIN DASHBOARD ===================== */
function AdminDashboard() {
  const records = useAbsensiStore((s) => s.records);
  const { activeQR, isExpired, timeRemaining, generateQR, expireQR, tick } = useQRStore();
  const [selectedMK, setSelectedMK] = useState('Pemrograman Web');
  const [selectedPertemuan, setSelectedPertemuan] = useState(8);
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    if (!activeQR || isExpired) return;
    const interval = setInterval(() => {
      tick();
      if (useQRStore.getState().timeRemaining <= 0) {
        expireQR();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [activeQR, isExpired, tick, expireQR]);

  const totalMhs = 156;
  const hadirCount = records.filter((r) => r.status === 'hadir').length;
  const telatCount = records.filter((r) => r.status === 'telat').length;
  const alphaCount = records.filter((r) => r.status === 'alpha').length;

  const recentRecords = records.slice(0, 5);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const qrValue = activeQR
    ? buildQRPayload({
      token: activeQR.token,
      mataKuliah: activeQR.mataKuliah,
      pertemuan: activeQR.pertemuan,
      createdAt: activeQR.createdAt,
    })
    : '';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl p-7 bg-gradient-to-r from-indigo-500 to-violet-500 shadow-[0_8px_32px_rgba(99,102,241,0.2)]"
      >
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />
        <div className="relative flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Selamat datang kembali, Budi Santoso!</h2>
            <p className="text-sm text-white/70 mt-1">Berikut adalah ringkasan absensi mahasiswa hari ini.</p>
            <p className="text-[13px] text-white/60 mt-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Senin, 15 Januari 2025
            </p>
          </div>
          <div className="w-14 h-14 rounded-full bg-white/20 border-[3px] border-white/30 flex items-center justify-center text-white text-lg font-bold">
            BS
          </div>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatisticCard icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" number={totalMhs} label="Total Mahasiswa" trend="+3 minggu ini" trendType="up" delay={0} />
        <StatisticCard icon={CheckCircle} iconBg="bg-emerald-50" iconColor="text-emerald-600" number={hadirCount} label="Hadir" trend="91% kehadiran" trendType="up" delay={1} />
        <StatisticCard icon={Clock} iconBg="bg-amber-50" iconColor="text-amber-600" number={telatCount} label="Telat" delay={2} />
        <StatisticCard icon={XCircle} iconBg="bg-red-50" iconColor="text-red-600" number={alphaCount} label="Alpha" delay={3} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-slate-800">Grafik Kehadiran Mingguan</h3>
            <select className="text-xs border border-slate-200 rounded-lg px-3 py-1.5 text-slate-500 focus:outline-none focus:border-indigo-500">
              <option>Minggu Ini</option>
              <option>Minggu Lalu</option>
              <option>Bulan Ini</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }}
                itemStyle={{ color: '#fff' }}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Bar dataKey="hadir" fill="#10B981" radius={[4, 4, 0, 0]} barSize={16} />
              <Bar dataKey="telat" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={16} />
              <Bar dataKey="alpha" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* QR Generator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-gradient-to-br from-indigo-500 to-violet-500 rounded-2xl p-6 shadow-[0_8px_32px_rgba(99,102,241,0.2)] text-center"
        >
          <h3 className="text-xl font-bold text-white">Generate QR Absensi</h3>
          <p className="text-sm text-white/70 mt-1">Buat kode QR untuk sesi absensi</p>

          {!activeQR || isExpired ? (
            <div className="mt-4 space-y-3">
              <select
                value={selectedMK}
                onChange={(e) => setSelectedMK(e.target.value)}
                className="w-full px-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm text-white focus:outline-none focus:border-white/40"
              >
                {mataKuliahOptions.map((mk) => (
                  <option key={mk} value={mk} className="text-slate-800">{mk}</option>
                ))}
              </select>
              <select
                value={selectedPertemuan}
                onChange={(e) => setSelectedPertemuan(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm text-white focus:outline-none focus:border-white/40"
              >
                {Array.from({ length: 16 }, (_, i) => (
                  <option key={i + 1} value={i + 1} className="text-slate-800">Pertemuan {i + 1}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  generateQR(selectedMK, selectedPertemuan);
                  addToast('success', 'QR Generated', `QR untuk ${selectedMK} pertemuan ${selectedPertemuan} berhasil dibuat`);
                }}
                className="w-full py-3 bg-white text-indigo-600 rounded-xl text-sm font-semibold hover:bg-white/90 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <QrCode className="w-4 h-4" />
                Generate QR
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="mt-4"
            >
              <p className="text-sm text-white/80">{activeQR.mataKuliah} — Pertemuan {activeQR.pertemuan}</p>
              <div className="w-[200px] h-[200px] bg-white rounded-2xl p-4 mx-auto mt-4 shadow-lg">
                {isExpired ? (
                  <div className="w-full h-full flex items-center justify-center bg-slate-100 rounded-xl">
                    <p className="text-sm font-medium text-slate-500">QR Expired</p>
                  </div>
                ) : (
                  <QRCode
                    value={qrValue}
                    size={168}
                    bgColor="#ffffff"
                    fgColor="#1e293b"
                    level="M"
                    className="w-full h-full"
                  />
                )}
              </div>
              {!isExpired && (
                <>
                  <p className="text-xs bg-white/15 text-white rounded-full px-4 py-1.5 mt-3 inline-block font-mono">Token: {activeQR.token}</p>
                  <p className="text-[32px] font-bold text-white mt-2 tabular-nums font-mono">{formatTime(timeRemaining)}</p>
                  <p className="text-xs text-white/60">Berlaku selama 5 menit</p>
                </>
              )}
              <button
                onClick={() => {
                  generateQR(selectedMK, selectedPertemuan);
                  addToast('info', 'QR Diperbarui', 'Token baru telah dibuat');
                }}
                className="mt-4 py-2.5 px-5 bg-white/20 text-white rounded-xl text-sm font-medium hover:bg-white/30 transition-all flex items-center gap-2 mx-auto"
              >
                <RefreshCw className="w-4 h-4" />
                {isExpired ? 'Generate Ulang' : 'Generate Baru'}
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Riwayat Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-slate-800">Riwayat Absensi Terbaru</h3>
          <button className="text-sm font-medium text-indigo-600 hover:underline flex items-center gap-1">
            Lihat Semua <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3.5 rounded-l-lg">No</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3.5">Nama Mahasiswa</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3.5">NIM</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3.5">Mata Kuliah</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3.5">Pertemuan</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3.5">Status</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3.5 rounded-r-lg">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentRecords.map((r, i) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5 text-sm text-slate-500">{i + 1}</td>
                  <td className="px-5 py-3.5 text-sm font-medium text-slate-700">{r.mahasiswaName}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">{r.nim}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">{r.mataKuliah}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">{r.pertemuan}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">{r.jamMasuk || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

/* ===================== MAHASISWA DASHBOARD ===================== */
function MahasiswaDashboard() {
  const navigate = useNavigate();
  const records = useAbsensiStore((s) => s.records);
  const tasks = useTugasStore((s) => s.tasks);
  const toggleTask = useTugasStore((s) => s.toggleTask);

  const myRecords = records.filter((r) => r.mahasiswaId === '2');
  const todayRecord = myRecords[0];
  const hadirCount = myRecords.filter((r) => r.status === 'hadir').length;
  const totalPertemuan = 48;
  const myTasks = tasks.slice(0, 5);
  const completedTasks = myTasks.filter((t) => t.selesai).length;
  const taskProgress = Math.round((completedTasks / myTasks.length) * 100);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl p-7 bg-gradient-to-r from-indigo-500 to-violet-500 shadow-[0_8px_32px_rgba(99,102,241,0.2)]"
      >
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />
        <div className="relative flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Halo, Ahmad Fauzi!</h2>
            <p className="text-sm text-white/70 mt-1">Semangat kuliah hari ini. Jangan lupa absen tepat waktu ya!</p>
            <p className="text-[13px] text-white/60 mt-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Senin, 15 Januari 2025
            </p>
          </div>
          <div className="w-14 h-14 rounded-full bg-white/20 border-[3px] border-white/30 flex items-center justify-center text-white text-lg font-bold">
            AF
          </div>
        </div>
      </motion.div>

      {/* Status Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Status Kehadiran */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
        >
          <div className="flex items-start justify-between">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${todayRecord ? 'bg-emerald-50' : 'bg-amber-50'}`}>
              {todayRecord ? <CheckCircle className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-amber-600" />}
            </div>
          </div>
          <div className="mt-4">
            <p className={`text-xl font-bold ${todayRecord ? 'text-emerald-600' : 'text-amber-600'}`}>
              {todayRecord ? 'Hadir' : 'Belum Absen'}
            </p>
            <p className="text-[13px] text-slate-400 mt-1">Pemrograman Web — Pertemuan 8</p>
            {todayRecord?.jamMasuk && <p className="text-xs text-slate-400 mt-0.5">{todayRecord.jamMasuk} WIB</p>}
          </div>
        </motion.div>

        {/* Total Kehadiran */}
        <StatisticCard icon={ClipboardCheck} iconBg="bg-blue-50" iconColor="text-blue-600" number={hadirCount} label="Pertemuan Hadir" trend={`${Math.round((hadirCount / totalPertemuan) * 100)}% tingkat kehadiran`} trendType="up" delay={2} />

        {/* Progress Tugas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
        >
          <div className="flex items-start justify-between">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
              <CheckSquare className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-bold text-slate-800 tabular-nums">{completedTasks}/{myTasks.length}</p>
            <p className="text-[13px] text-slate-400 mt-1">Tugas Selesai</p>
            <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                style={{ width: `${taskProgress}%` }}
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scan QR Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl p-8 text-center shadow-[0_8px_32px_rgba(99,102,241,0.2)]"
      >
        <ScanLine className="w-12 h-12 text-white/90 mx-auto" />
        <h3 className="text-2xl font-bold text-white mt-4">Scan QR Absensi</h3>
        <p className="text-sm text-white/70 mt-2 max-w-[400px] mx-auto">
          Arahkan kamera ke QR code yang ditampilkan dosen untuk melakukan absensi
        </p>
        <button
          onClick={() => navigate('/scan')}
          className="mt-6 py-4 px-8 bg-white text-indigo-600 rounded-xl text-base font-semibold hover:bg-white/90 transition-all shadow-lg inline-flex items-center gap-2"
        >
          <Camera className="w-5 h-5" />
          Buka Kamera
        </button>
      </motion.div>

      {/* Two Column: Riwayat + Tugas */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Riwayat */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Riwayat Absensi</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase px-4 py-3 rounded-l-lg">Tanggal</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase px-4 py-3">Mata Kuliah</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase px-4 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase px-4 py-3 rounded-r-lg">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myRecords.slice(0, 5).map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-xs text-slate-500">{r.tanggal}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{r.mataKuliah}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3 text-xs text-slate-400">{r.jamMasuk || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Tugas Aktif */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Tugas Aktif</h3>
            <button onClick={() => navigate('/tugas')} className="text-sm font-medium text-indigo-600 hover:underline flex items-center gap-1">
              Lihat Semua <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {myTasks.slice(0, 3).map((task) => (
              <div
                key={task.id}
                className={`flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 ${
                  task.selesai ? 'bg-slate-50 border-slate-100 opacity-70' : 'bg-white border-slate-200 hover:shadow-md'
                }`}
              >
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                    task.selesai ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 hover:border-indigo-400'
                  }`}
                >
                  {task.selesai && <CheckCircle className="w-3 h-3 text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${task.selesai ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                    {task.judul}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {task.deadline}
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600 font-medium shrink-0">
                  {task.mataKuliah}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ===================== MAIN DASHBOARD PAGE ===================== */
export function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const role: UserRole = user?.role ?? 'mahasiswa';

  return role === 'admin' ? <AdminDashboard /> : <MahasiswaDashboard />;
}
