import { create } from 'zustand';
import type { Tugas } from '@/types';

interface TugasState {
  tasks: Tugas[];
  toggleTask: (id: string) => void;
  addTask: (task: Omit<Tugas, 'id' | 'selesai'>) => void;
  editTask: (id: string, data: Partial<Tugas>) => void;
  deleteTask: (id: string) => void;
}

const MOCK_TASKS: Tugas[] = [
  { id: 't1', mataKuliah: 'Pemrograman Web', judul: 'Membuat Login Page', deskripsi: 'Buat halaman login dengan HTML, CSS, JS. Gunakan form validation dan desain responsif.', deadline: '18 Jan 2025', status: 'belum', selesai: false, mahasiswaCount: 28, progress: 0 },
  { id: 't2', mataKuliah: 'Basis Data', judul: 'Normalisasi Database', deskripsi: 'Normalisasikan database perpustakaan sampai 3NF. Lampirkan screenshot hasil.', deadline: '17 Jan 2025', status: 'selesai', selesai: true, mahasiswaCount: 25, progress: 100 },
  { id: 't3', mataKuliah: 'Jaringan Komputer', judul: 'Konfigurasi Router', deskripsi: 'Konfigurasi static routing pada Cisco Packet Tracer dengan 3 router.', deadline: '20 Jan 2025', status: 'belum', selesai: false, mahasiswaCount: 22, progress: 0 },
  { id: 't4', mataKuliah: 'Algoritma', judul: 'Implementasi Sorting', deskripsi: 'Implementasikan merge sort dan quick sort dalam Python dengan analisis Big-O.', deadline: '16 Jan 2025', status: 'selesai', selesai: true, mahasiswaCount: 30, progress: 100 },
  { id: 't5', mataKuliah: 'Pemrograman Web', judul: 'CRUD dengan PHP', deskripsi: 'Buat aplikasi CRUD sederhana menggunakan PHP dan MySQL untuk manajemen data.', deadline: '22 Jan 2025', status: 'proses', selesai: false, mahasiswaCount: 28, progress: 45 },
  { id: 't6', mataKuliah: 'Basis Data', judul: 'Query Complex', deskripsi: 'Tulis 10 query SQL komplex dengan JOIN dan subquery. Screenshot hasilnya.', deadline: '19 Jan 2025', status: 'belum', selesai: false, mahasiswaCount: 25, progress: 0 },
  { id: 't7', mataKuliah: 'Jaringan Komputer', judul: 'Subnetting', deskripsi: 'Hitung subnetting untuk IP class C dengan 5 subnet. Buat tabel lengkap.', deadline: '21 Jan 2025', status: 'selesai', selesai: true, mahasiswaCount: 22, progress: 100 },
  { id: 't8', mataKuliah: 'Algoritma', judul: 'Analisis Kompleksitas', deskripsi: 'Analisis Big-O dari 5 algoritma sorting. Buat tabel perbandingan.', deadline: '18 Jan 2025', status: 'proses', selesai: false, mahasiswaCount: 30, progress: 60 },
  { id: 't9', mataKuliah: 'Pemrograman Web', judul: 'Responsive Design', deskripsi: 'Buat layout responsive dengan CSS Grid dan Flexbox untuk halaman portfolio.', deadline: '23 Jan 2025', status: 'belum', selesai: false, mahasiswaCount: 28, progress: 0 },
  { id: 't10', mataKuliah: 'Basis Data', judul: 'ERD Diagram', deskripsi: 'Buat ERD untuk sistem manajemen perpustakaan. Gunakan Crow\'s Foot notation.', deadline: '15 Jan 2025', status: 'selesai', selesai: true, mahasiswaCount: 25, progress: 100 },
];

export const useTugasStore = create<TugasState>((set, get) => ({
  tasks: MOCK_TASKS,
  toggleTask: (id) => {
    set({
      tasks: get().tasks.map((t) =>
        t.id === id
          ? { ...t, selesai: !t.selesai, status: !t.selesai ? 'selesai' : 'belum' as Tugas['status'], progress: !t.selesai ? 100 : 0 }
          : t
      ),
    });
  },
  addTask: (task) => {
    const newTask: Tugas = { ...task, id: `t${Date.now()}`, selesai: false };
    set({ tasks: [newTask, ...get().tasks] });
  },
  editTask: (id, data) => {
    set({ tasks: get().tasks.map((t) => (t.id === id ? { ...t, ...data } : t)) });
  },
  deleteTask: (id) => {
    set({ tasks: get().tasks.filter((t) => t.id !== id) });
  },
}));
