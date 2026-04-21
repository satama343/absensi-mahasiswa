import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Calendar,
  Plus,
  X,
  FileX,
  MoreVertical,
  Pencil,
  Trash2,
  Check,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useTugasStore } from '@/stores/tugasStore';
import type { UserRole, Tugas } from '@/types';

const mataKuliahOptions = ['Semua Mata Kuliah', 'Pemrograman Web', 'Basis Data', 'Jaringan Komputer', 'Algoritma'];

function TaskCard({ task, onToggle, onEdit, onDelete, isAdmin }: {
  task: Tugas;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isAdmin: boolean;
}) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <motion.div
      layout
      className={`bg-white rounded-2xl p-6 border transition-all duration-200 ${
        task.selesai ? 'border-slate-100 opacity-75' : 'border-slate-200 hover:shadow-lg'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggle}
            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
              task.selesai ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 hover:border-indigo-400'
            }`}
          >
            {task.selesai && <Check className="w-3 h-3 text-white" />}
          </button>
          <span className="text-xs font-medium px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full">
            {task.mataKuliah}
          </span>
        </div>
        {isAdmin && (
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
              <MoreVertical className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute right-0 top-8 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.12)] border border-slate-100 py-1 z-10 w-36"
                >
                  <button onClick={() => { onEdit(); setShowMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => { onDelete(); setShowMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <h3 className={`text-xl font-semibold mt-3 ${task.selesai ? 'line-through text-slate-400' : 'text-slate-800'}`}>
        {task.judul}
      </h3>
      <p className={`text-sm mt-2 line-clamp-2 ${task.selesai ? 'text-slate-400' : 'text-slate-500'}`}>
        {task.deskripsi}
      </p>

      <div className="flex items-center gap-2 mt-4">
        <Calendar className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-xs text-slate-500">Deadline: {task.deadline}</span>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-slate-400">Progress</span>
          <span className="text-xs font-medium text-indigo-600">{task.progress}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${task.progress}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
          />
        </div>
      </div>

      <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
        <div className="flex -space-x-2">
          {Array.from({ length: Math.min(task.mahasiswaCount, 4) }, (_, i) => (
            <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-violet-400 border-2 border-white flex items-center justify-center text-[10px] text-white font-medium">
              {String.fromCharCode(65 + i)}
            </div>
          ))}
          {task.mahasiswaCount > 4 && (
            <div className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] text-slate-500 font-medium">
              +{task.mahasiswaCount - 4}
            </div>
          )}
        </div>
        <span className={`text-xs font-medium px-3 py-1 rounded-full ${
          task.status === 'selesai' ? 'bg-emerald-50 text-emerald-600' :
          task.status === 'proses' ? 'bg-blue-50 text-blue-600' :
          'bg-amber-50 text-amber-600'
        }`}>
          {task.status === 'selesai' ? 'Selesai' : task.status === 'proses' ? 'Dalam Proses' : 'Belum Dikerjakan'}
        </span>
      </div>
    </motion.div>
  );
}

export function Tugas() {
  const user = useAuthStore((s) => s.user);
  const { tasks, toggleTask, addTask, deleteTask, editTask } = useTugasStore();
  const role: UserRole = user?.role ?? 'mahasiswa';
  const isAdmin = role === 'admin';

  const [search, setSearch] = useState('');
  const [filterMK, setFilterMK] = useState('Semua Mata Kuliah');
  const [filterStatus, setFilterStatus] = useState<'all' | 'belum' | 'selesai'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editTaskData, setEditTaskData] = useState<Tugas | null>(null);

  const completedCount = tasks.filter((t) => t.selesai).length;
  const progress = Math.round((completedCount / tasks.length) * 100);

  const filteredTasks = tasks.filter((t) => {
    if (search && !t.judul.toLowerCase().includes(search.toLowerCase()) && !t.mataKuliah.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterMK !== 'Semua Mata Kuliah' && t.mataKuliah !== filterMK) return false;
    if (filterStatus === 'belum' && t.selesai) return false;
    if (filterStatus === 'selesai' && !t.selesai) return false;
    return true;
  });

  const [formData, setFormData] = useState({
    judul: '', mataKuliah: mataKuliahOptions[1], deskripsi: '', deadline: '',
  });

  const handleSubmit = () => {
    if (!formData.judul.trim()) return;
    if (editTaskData) {
      editTask(editTaskData.id, formData);
    } else {
      addTask({ ...formData, status: 'belum', mahasiswaCount: 25, progress: 0 });
    }
    setShowModal(false);
    setEditTaskData(null);
    setFormData({ judul: '', mataKuliah: mataKuliahOptions[1], deskripsi: '', deadline: '' });
  };

  const openEdit = (task: Tugas) => {
    setEditTaskData(task);
    setFormData({
      judul: task.judul,
      mataKuliah: task.mataKuliah,
      deskripsi: task.deskripsi,
      deadline: task.deadline,
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Daftar Tugas</h1>
          <p className="text-sm text-slate-400 mt-1">Kelola tugas dan pantau progress penyelesaian</p>
        </div>
        {isAdmin ? (
          <button
            onClick={() => { setEditTaskData(null); setFormData({ judul: '', mataKuliah: mataKuliahOptions[1], deskripsi: '', deadline: '' }); setShowModal(true); }}
            className="py-3 px-5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-[0_2px_8px_rgba(79,70,229,0.25)] flex items-center gap-2 self-start"
          >
            <Plus className="w-4 h-4" /> Tambah Tugas
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">{completedCount}/{tasks.length} selesai</span>
            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Progress Summary (Mahasiswa) */}
      {!isAdmin && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl p-6 shadow-[0_8px_32px_rgba(99,102,241,0.2)]"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-white">Progress Tugas Minggu Ini</h3>
              <p className="text-sm text-white/70 mt-1">{completedCount} dari {tasks.length} tugas selesai</p>
            </div>
            <div className="relative w-20 h-20">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
                <motion.circle
                  cx="40" cy="40" r="32" fill="none" stroke="white" strokeWidth="6"
                  strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 32}`}
                  initial={{ strokeDashoffset: 2 * Math.PI * 32 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 32 * (1 - progress / 100) }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-white">{progress}%</span>
            </div>
            <div className="hidden sm:flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm text-white/80">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Selesai: {completedCount}
              </div>
              <div className="flex items-center gap-2 text-sm text-white/80">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Belum: {tasks.length - completedCount}
              </div>
              <div className="flex items-center gap-2 text-sm text-white/80">
                <span className="w-2 h-2 rounded-full bg-white/40" /> Total: {tasks.length}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 bg-white rounded-xl border border-slate-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari tugas..."
            className="pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 w-52"
          />
        </div>
        <select value={filterMK} onChange={(e) => setFilterMK(e.target.value)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500">
          {mataKuliahOptions.map((mk) => <option key={mk} value={mk}>{mk}</option>)}
        </select>
        <div className="flex gap-2">
          {([
            { key: 'all', label: 'Semua' },
            { key: 'belum', label: 'Belum Selesai' },
            { key: 'selesai', label: 'Selesai' },
          ] as const).map((f) => (
            <button
              key={f.key}
              onClick={() => setFilterStatus(f.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filterStatus === f.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task Grid */}
      {filteredTasks.length > 0 ? (
        <motion.div layout className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <AnimatePresence>
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={() => toggleTask(task.id)}
                onEdit={() => openEdit(task)}
                onDelete={() => deleteTask(task.id)}
                isAdmin={isAdmin}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="text-center py-16">
          <FileX className="w-16 h-16 text-slate-300 mx-auto" />
          <p className="text-lg font-medium text-slate-400 mt-4">Belum ada tugas</p>
          <p className="text-sm text-slate-400 mt-1">Tugas akan muncul di sini</p>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[20px] p-8 w-full max-w-lg shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-800">{editTaskData ? 'Edit Tugas' : 'Tambah Tugas'}</h3>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Judul Tugas</label>
                  <input
                    type="text" value={formData.judul}
                    onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                    placeholder="Masukkan judul tugas..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Mata Kuliah</label>
                  <select
                    value={formData.mataKuliah}
                    onChange={(e) => setFormData({ ...formData, mataKuliah: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                  >
                    {mataKuliahOptions.slice(1).map((mk) => <option key={mk} value={mk}>{mk}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Deskripsi</label>
                  <textarea
                    value={formData.deskripsi}
                    onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 resize-y"
                    placeholder="Deskripsi tugas..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Deadline</label>
                  <input
                    type="text" value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                    placeholder="Contoh: 20 Jan 2025"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className="flex-1 py-3 border border-slate-200 text-slate-500 rounded-xl text-sm font-medium hover:bg-slate-50 transition-all">
                  Batal
                </button>
                <button onClick={handleSubmit} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all">
                  Simpan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
