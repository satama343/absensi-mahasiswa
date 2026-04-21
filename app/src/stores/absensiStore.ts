import { create } from 'zustand';
import type { AbsensiRecord } from '@/types';

interface AbsensiState {
  records: AbsensiRecord[];
  addRecord: (record: Omit<AbsensiRecord, 'id'>) => void;
  updateRecord: (id: string, data: Partial<AbsensiRecord>) => void;
  deleteRecords: (ids: string[]) => void;
}

const MOCK_RECORDS: AbsensiRecord[] = [
  { id: 'r1', mahasiswaId: '2', mahasiswaName: 'Ahmad Fauzi', nim: '2021001', kelas: 'IF-1', mataKuliah: 'Pemrograman Web', pertemuan: 8, tanggal: '2025-01-15', jamMasuk: '08:02', status: 'hadir' },
  { id: 'r2', mahasiswaId: '3', mahasiswaName: 'Budi Santoso', nim: '2021002', kelas: 'IF-1', mataKuliah: 'Pemrograman Web', pertemuan: 8, tanggal: '2025-01-15', jamMasuk: '08:25', status: 'telat' },
  { id: 'r3', mahasiswaId: '4', mahasiswaName: 'Citra Lestari', nim: '2021003', kelas: 'IF-2', mataKuliah: 'Basis Data', pertemuan: 6, tanggal: '2025-01-15', jamMasuk: '07:58', status: 'hadir' },
  { id: 'r4', mahasiswaId: '5', mahasiswaName: 'Dewi Anggraini', nim: '2021004', kelas: 'IF-1', mataKuliah: 'Pemrograman Web', pertemuan: 8, tanggal: '2025-01-15', jamMasuk: null, status: 'alpha' },
  { id: 'r5', mahasiswaId: '6', mahasiswaName: 'Eko Prasetyo', nim: '2021005', kelas: 'IF-2', mataKuliah: 'Basis Data', pertemuan: 6, tanggal: '2025-01-15', jamMasuk: '08:01', status: 'hadir' },
  { id: 'r6', mahasiswaId: '7', mahasiswaName: 'Fani Ramadhani', nim: '2021006', kelas: 'IF-1', mataKuliah: 'Jaringan Komputer', pertemuan: 5, tanggal: '2025-01-14', jamMasuk: '08:10', status: 'hadir' },
  { id: 'r7', mahasiswaId: '8', mahasiswaName: 'Gilang Permana', nim: '2021007', kelas: 'IF-2', mataKuliah: 'Algoritma', pertemuan: 7, tanggal: '2025-01-14', jamMasuk: '08:30', status: 'telat' },
  { id: 'r8', mahasiswaId: '9', mahasiswaName: 'Hana Salsabila', nim: '2021008', kelas: 'IF-1', mataKuliah: 'Pemrograman Web', pertemuan: 7, tanggal: '2025-01-13', jamMasuk: '07:55', status: 'hadir' },
  { id: 'r9', mahasiswaId: '10', mahasiswaName: 'Indra Wijaya', nim: '2021009', kelas: 'IF-2', mataKuliah: 'Basis Data', pertemuan: 5, tanggal: '2025-01-13', jamMasuk: null, status: 'alpha' },
  { id: 'r10', mahasiswaId: '11', mahasiswaName: 'Joko Susilo', nim: '2021010', kelas: 'IF-1', mataKuliah: 'Jaringan Komputer', pertemuan: 4, tanggal: '2025-01-10', jamMasuk: '08:05', status: 'hadir' },
  { id: 'r11', mahasiswaId: '12', mahasiswaName: 'Kartika Putri', nim: '2021011', kelas: 'IF-2', mataKuliah: 'Algoritma', pertemuan: 6, tanggal: '2025-01-10', jamMasuk: '08:20', status: 'telat' },
  { id: 'r12', mahasiswaId: '2', mahasiswaName: 'Ahmad Fauzi', nim: '2021001', kelas: 'IF-1', mataKuliah: 'Pemrograman Web', pertemuan: 7, tanggal: '2025-01-13', jamMasuk: '07:59', status: 'hadir' },
  { id: 'r13', mahasiswaId: '2', mahasiswaName: 'Ahmad Fauzi', nim: '2021001', kelas: 'IF-1', mataKuliah: 'Basis Data', pertemuan: 5, tanggal: '2025-01-13', jamMasuk: '08:15', status: 'hadir' },
  { id: 'r14', mahasiswaId: '2', mahasiswaName: 'Ahmad Fauzi', nim: '2021001', kelas: 'IF-1', mataKuliah: 'Jaringan Komputer', pertemuan: 5, tanggal: '2025-01-14', jamMasuk: null, status: 'alpha' },
  { id: 'r15', mahasiswaId: '2', mahasiswaName: 'Ahmad Fauzi', nim: '2021001', kelas: 'IF-1', mataKuliah: 'Algoritma', pertemuan: 7, tanggal: '2025-01-14', jamMasuk: '08:08', status: 'hadir' },
];

export const useAbsensiStore = create<AbsensiState>((set, get) => ({
  records: MOCK_RECORDS,
  addRecord: (record) => {
    const newRecord: AbsensiRecord = { ...record, id: `r${Date.now()}` };
    set({ records: [newRecord, ...get().records] });
  },
  updateRecord: (id, data) => {
    set({
      records: get().records.map((r) => (r.id === id ? { ...r, ...data } : r)),
    });
  },
  deleteRecords: (ids) => {
    set({ records: get().records.filter((r) => !ids.includes(r.id)) });
  },
}));
