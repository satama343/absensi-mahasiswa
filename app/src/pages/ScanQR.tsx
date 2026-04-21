import { useState, useReducer, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Scanner } from '@yudiel/react-qr-scanner';
import {
  Camera,
  Radio,
  CheckCircle,
  XCircle,
  Clock,
  ArrowLeft,
  Scan,
  Info,
  Check,
} from 'lucide-react';
import { useQRStore } from '@/stores/qrStore';
import { useAbsensiStore } from '@/stores/absensiStore';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';
import type { ScanState } from '@/types';

type ScanAction =
  | { type: 'ACTIVATE' }
  | { type: 'ACTIVATED' }
  | { type: 'DETECT' }
  | { type: 'VALIDATE' }
  | { type: 'SUCCESS'; delayMinutes?: number }
  | { type: 'FAIL'; reason: string }
  | { type: 'LATE'; delayMinutes: number }
  | { type: 'RESET' }
  | { type: 'DEACTIVATE' };

function scanReducer(_state: ScanState, action: ScanAction): ScanState {
  switch (action.type) {
    case 'ACTIVATE': return 'activating';
    case 'ACTIVATED': return 'active';
    case 'DETECT': return 'detected';
    case 'VALIDATE': return 'validating';
    case 'SUCCESS': return 'success';
    case 'FAIL': return 'failed';
    case 'LATE': return 'late';
    case 'RESET': return 'idle';
    case 'DEACTIVATE': return 'idle';
    default: return _state;
  }
}

export function ScanQR() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { activeQR, validateQR } = useQRStore();
  const addRecord = useAbsensiStore((s) => s.addRecord);
  const records = useAbsensiStore((s) => s.records);
  const addToast = useUIStore((s) => s.addToast);
  const [scanState, dispatch] = useReducer(scanReducer, 'idle');
  const [failReason, setFailReason] = useState('');
  const [delayMinutes, setDelayMinutes] = useState(0);
  const isProcessingRef = useRef(false);

  const mapCameraErrorMessage = (error: unknown): string => {
    if (!window.isSecureContext) {
      return 'Kamera membutuhkan koneksi aman (HTTPS/localhost). Jika buka dari IP host, gunakan HTTPS atau akses via localhost.';
    }
    if (error instanceof DOMException) {
      if (error.name === 'NotAllowedError') return 'Izin kamera ditolak. Silakan izinkan akses kamera di browser lalu coba lagi.';
      if (error.name === 'NotFoundError') return 'Perangkat kamera tidak ditemukan.';
      if (error.name === 'NotReadableError') return 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi lain yang memakai kamera.';
      if (error.name === 'OverconstrainedError') return 'Konfigurasi kamera tidak didukung perangkat.';
    }
    return 'Kamera tidak bisa diakses. Pastikan izin kamera sudah diberikan.';
  };

  const activateCamera = async () => {
    try {
      dispatch({ type: 'ACTIVATE' });
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });
      stream.getTracks().forEach((track) => track.stop());
      dispatch({ type: 'ACTIVATED' });
    } catch (error) {
      setFailReason(mapCameraErrorMessage(error));
      dispatch({ type: 'FAIL', reason: 'camera_unavailable' });
    }
  };

  const deactivateCamera = () => {
    isProcessingRef.current = false;
    dispatch({ type: 'DEACTIVATE' });
  };

  const processScannedValue = async (scannedValue: string) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    dispatch({ type: 'DETECT' });
    await new Promise((r) => setTimeout(r, 400));
    dispatch({ type: 'VALIDATE' });
    await new Promise((r) => setTimeout(r, 400));

    const result = validateQR(scannedValue);
    if (!result.valid) {
      const reasons: Record<string, string> = {
        expired: 'Token QR sudah expired. Minta dosen untuk generate QR baru.',
        already_attended: 'Anda sudah melakukan absensi untuk pertemuan ini.',
        invalid_token: 'QR code tidak valid. Pastikan Anda memindai QR yang benar.',
        not_scheduled: 'Saat ini bukan jadwal mata kuliah tersebut.',
      };
      setFailReason(reasons[result.reason || 'invalid_token']);
      dispatch({ type: 'FAIL', reason: result.reason || 'invalid_token' });
      isProcessingRef.current = false;
      return;
    }

    const mataKuliah = result.mataKuliah || activeQR?.mataKuliah || 'Mata Kuliah';
    const pertemuan = result.pertemuan || activeQR?.pertemuan || 0;
    const mahasiswaId = user?.id || '2';
    const todayDate = new Date().toISOString().split('T')[0];
    const alreadyAttended = records.some(
      (record) =>
        record.mahasiswaId === mahasiswaId &&
        record.mataKuliah === mataKuliah &&
        record.pertemuan === pertemuan &&
        record.status !== 'alpha',
    );

    if (alreadyAttended) {
      setFailReason('Anda sudah melakukan absensi untuk pertemuan ini.');
      dispatch({ type: 'FAIL', reason: 'already_attended' });
      isProcessingRef.current = false;
      return;
    }

    if (result.status === 'telat' && result.delayMinutes) {
      setDelayMinutes(result.delayMinutes);
      dispatch({ type: 'LATE', delayMinutes: result.delayMinutes });
      addRecord({
        mahasiswaId,
        mahasiswaName: user?.name || 'Ahmad Fauzi',
        nim: user?.nim || '2021001',
        kelas: user?.kelas || 'IF-1',
        mataKuliah,
        pertemuan,
        tanggal: todayDate,
        jamMasuk: new Date().toTimeString().slice(0, 5),
        status: 'telat',
      });
      isProcessingRef.current = false;
    } else {
      dispatch({ type: 'SUCCESS' });
      addRecord({
        mahasiswaId,
        mahasiswaName: user?.name || 'Ahmad Fauzi',
        nim: user?.nim || '2021001',
        kelas: user?.kelas || 'IF-1',
        mataKuliah,
        pertemuan,
        tanggal: todayDate,
        jamMasuk: new Date().toTimeString().slice(0, 5),
        status: 'hadir',
      });
      addToast('success', 'Absensi Berhasil', `Anda berhasil absen ${mataKuliah}`);
      isProcessingRef.current = false;
    }
  };

  const scanHistory = [
    { waktu: '08:02', mataKuliah: 'Pemrograman Web', status: 'Berhasil', hasil: 'hadir' as const },
    { waktu: '07:58', mataKuliah: 'Basis Data', status: 'Berhasil', hasil: 'hadir' as const },
    { waktu: '08:30', mataKuliah: 'Algoritma', status: 'Telat', hasil: 'telat' as const },
  ];

  return (
    <div className="max-w-[640px] mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button onClick={() => navigate('/dashboard')} className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1 mb-3">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
        <h1 className="text-3xl font-bold text-slate-800">Pemindaian QR Code</h1>
        <p className="text-sm text-slate-400 mt-1">Arahkan kamera perangkat Anda ke QR code absensi</p>
      </div>

      {/* Scanner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[20px] p-8 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
      >
        <AnimatePresence mode="wait">
          {/* IDLE */}
          {scanState === 'idle' && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <div className="w-full aspect-[4/3] max-h-[360px] bg-slate-100 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center">
                <Camera className="w-16 h-16 text-indigo-200" />
                <p className="text-lg font-medium text-slate-400 mt-4">Kamera belum aktif</p>
                <p className="text-sm text-slate-400 mt-1">Klik tombol di bawah untuk membuka kamera</p>
              </div>
              <button
                onClick={activateCamera}
                className="mt-6 py-4 px-8 bg-indigo-600 text-white rounded-xl text-base font-semibold hover:bg-indigo-700 transition-all shadow-[0_2px_8px_rgba(79,70,229,0.25)] inline-flex items-center gap-2"
              >
                <Camera className="w-5 h-5" />
                Aktifkan Kamera
              </button>
            </motion.div>
          )}

          {/* ACTIVATING */}
          {scanState === 'activating' && (
            <motion.div key="activating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-16">
              <div className="w-12 h-12 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
              <p className="text-sm text-slate-500 mt-4">Memuat kamera...</p>
            </motion.div>
          )}

          {/* ACTIVE */}
          {scanState === 'active' && (
            <motion.div key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <div className="relative w-full aspect-[4/3] max-h-[360px] bg-gradient-to-br from-indigo-100 via-violet-50 to-slate-100 rounded-2xl border-2 border-indigo-500 overflow-hidden">
                <Scanner
                  onScan={(detectedCodes) => {
                    const rawValue = detectedCodes[0]?.rawValue;
                    if (rawValue) {
                      void processScannedValue(rawValue);
                    }
                  }}
                  onError={(error) => {
                    setFailReason(mapCameraErrorMessage(error));
                    dispatch({ type: 'FAIL', reason: 'camera_unavailable' });
                  }}
                  constraints={{ facingMode: 'environment' }}
                  formats={['qr_code']}
                  allowMultiple={false}
                  scanDelay={500}
                  classNames={{ container: 'w-full h-full', video: 'w-full h-full object-cover' }}
                />
                <style>{`
                  @keyframes scan { 0% { top: 10%; } 50% { top: 90%; } 100% { top: 10%; } }
                  .animate-scan { animation: scan 2s linear infinite; }
                `}</style>
                <div className="pointer-events-none absolute top-4 left-4 w-10 h-10 border-t-[3px] border-l-[3px] border-indigo-500 rounded-tl-md" />
                <div className="pointer-events-none absolute top-4 right-4 w-10 h-10 border-t-[3px] border-r-[3px] border-indigo-500 rounded-tr-md" />
                <div className="pointer-events-none absolute bottom-4 left-4 w-10 h-10 border-b-[3px] border-l-[3px] border-indigo-500 rounded-bl-md" />
                <div className="pointer-events-none absolute bottom-4 right-4 w-10 h-10 border-b-[3px] border-r-[3px] border-indigo-500 rounded-br-md" />
                <div className="pointer-events-none absolute left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-scan" />
              </div>
              <div className="flex items-center justify-center gap-2 mt-4">
                <Radio className="w-4 h-4 text-indigo-600 animate-pulse" />
                <p className="text-sm text-indigo-600">Mencari QR code...</p>
              </div>
              <div className="flex justify-center gap-3 mt-4">
                <button onClick={deactivateCamera} className="px-5 py-2.5 border border-red-300 text-red-500 rounded-xl text-sm hover:bg-red-50 transition-all">
                  Matikan Kamera
                </button>
              </div>
            </motion.div>
          )}

          {/* DETECTED */}
          {scanState === 'detected' && (
            <motion.div key="detected" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-12">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <Scan className="w-10 h-10 text-emerald-600" />
              </div>
              <p className="text-sm text-emerald-600 mt-4 font-medium">QR terdeteksi, memvalidasi...</p>
            </motion.div>
          )}

          {/* VALIDATING */}
          {scanState === 'validating' && (
            <motion.div key="validating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-16">
              <div className="w-12 h-12 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
              <p className="text-sm text-slate-500 mt-4">Memvalidasi token...</p>
            </motion.div>
          )}

          {/* SUCCESS */}
          {scanState === 'success' && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto"
              >
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              </motion.div>
              <h3 className="text-2xl font-bold text-emerald-600 mt-4">Absensi Berhasil!</h3>
              <div className="mt-4 bg-white border border-emerald-200 rounded-xl p-5 text-left space-y-3 max-w-sm mx-auto">
                {[
                  { label: 'Nama', value: user?.name || 'Ahmad Fauzi' },
                  { label: 'NIM', value: user?.nim || '2021001' },
                  { label: 'Mata Kuliah', value: activeQR?.mataKuliah || 'Pemrograman Web' },
                  { label: 'Pertemuan', value: `Ke-${activeQR?.pertemuan || 8}` },
                  { label: 'Status', badge: <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-medium">Hadir</span> },
                  { label: 'Waktu', value: new Date().toTimeString().slice(0, 5) },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">{item.label}</span>
                    {item.badge || <span className="text-sm font-medium text-slate-700">{item.value}</span>}
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-3 mt-6">
                <button onClick={() => navigate('/dashboard')} className="py-2.5 px-5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-all">
                  Kembali ke Dashboard
                </button>
                <button onClick={() => dispatch({ type: 'RESET' })} className="py-2.5 px-5 border border-indigo-300 text-indigo-600 rounded-xl text-sm hover:bg-indigo-50 transition-all">
                  Scan Lagi
                </button>
              </div>
            </motion.div>
          )}

          {/* LATE */}
          {scanState === 'late' && (
            <motion.div key="late" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
              <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
                <Clock className="w-10 h-10 text-amber-600" />
              </div>
              <h3 className="text-2xl font-bold text-amber-600 mt-4">Absensi Tercatat</h3>
              <p className="text-sm text-amber-500 mt-1">Anda terlambat {delayMinutes} menit dari jadwal</p>
              <div className="mt-4 bg-white border border-amber-200 rounded-xl p-5 text-left space-y-3 max-w-sm mx-auto">
                {[
                  { label: 'Nama', value: user?.name || 'Ahmad Fauzi' },
                  { label: 'NIM', value: user?.nim || '2021001' },
                  { label: 'Mata Kuliah', value: activeQR?.mataKuliah || 'Pemrograman Web' },
                  { label: 'Status', badge: <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-medium">Telat</span> },
                  { label: 'Keterlambatan', value: `${delayMinutes} menit` },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">{item.label}</span>
                    {item.badge || <span className="text-sm font-medium text-slate-700">{item.value}</span>}
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-3 mt-6">
                <button onClick={() => navigate('/dashboard')} className="py-2.5 px-5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-all">
                  Kembali ke Dashboard
                </button>
                <button onClick={() => dispatch({ type: 'RESET' })} className="py-2.5 px-5 border border-indigo-300 text-indigo-600 rounded-xl text-sm hover:bg-indigo-50 transition-all">
                  Scan Lagi
                </button>
              </div>
            </motion.div>
          )}

          {/* FAILED */}
          {scanState === 'failed' && (
            <motion.div key="failed" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-red-600 mt-4">Absensi Gagal</h3>
              <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">{failReason}</p>
              <div className="flex justify-center gap-3 mt-6">
                <button onClick={() => dispatch({ type: 'RESET' })} className="py-2.5 px-5 border border-indigo-300 text-indigo-600 rounded-xl text-sm hover:bg-indigo-50 transition-all">
                  Coba Lagi
                </button>
                <button onClick={() => navigate('/dashboard')} className="py-2.5 px-5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-all">
                  Kembali ke Dashboard
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Tips Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 bg-blue-50 rounded-xl p-5 border border-blue-200/30"
      >
        <h4 className="text-base font-semibold text-blue-600 flex items-center gap-2">
          <Info className="w-4 h-4" /> Tips Pemindaian
        </h4>
        <ul className="mt-3 space-y-2">
          {[
            'Pastikan QR code terlihat jelas dan tidak buram',
            'Jaga jarak 15-30 cm dari QR code',
            'Pastikan pencahayaan cukup terang',
            'QR code berlaku selama 5 menit setelah digenerate',
          ].map((tip) => (
            <li key={tip} className="flex items-center gap-2 text-sm text-slate-500">
              <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" /> {tip}
            </li>
          ))}
        </ul>
      </motion.div>

      {/* Riwayat Scan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Riwayat Scan Hari Ini</h3>
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50">
              <th className="text-left text-xs font-semibold text-slate-400 uppercase px-4 py-3 rounded-l-lg">Waktu</th>
              <th className="text-left text-xs font-semibold text-slate-400 uppercase px-4 py-3">Mata Kuliah</th>
              <th className="text-left text-xs font-semibold text-slate-400 uppercase px-4 py-3">Status</th>
              <th className="text-left text-xs font-semibold text-slate-400 uppercase px-4 py-3 rounded-r-lg">Hasil</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {scanHistory.map((s, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-sm text-slate-500">{s.waktu}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{s.mataKuliah}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    s.status === 'Berhasil' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    s.hasil === 'hadir' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {s.hasil === 'hadir' ? 'Hadir' : 'Telat'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
