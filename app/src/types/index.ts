export type UserRole = 'admin' | 'mahasiswa';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  nim?: string;
  kelas?: string;
}

export type AbsensiStatus = 'hadir' | 'telat' | 'alpha' | 'izin';

export interface AbsensiRecord {
  id: string;
  mahasiswaId: string;
  mahasiswaName: string;
  nim: string;
  kelas: string;
  mataKuliah: string;
  pertemuan: number;
  tanggal: string;
  jamMasuk: string | null;
  status: AbsensiStatus;
  keterangan?: string;
}

export interface Tugas {
  id: string;
  mataKuliah: string;
  judul: string;
  deskripsi: string;
  deadline: string;
  status: 'belum' | 'proses' | 'selesai';
  selesai: boolean;
  mahasiswaCount: number;
  progress: number;
}

export interface QRData {
  id: string;
  mataKuliah: string;
  pertemuan: number;
  token: string;
  createdAt: number;
  expiredAt: number;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

export type ScanState = 
  | 'idle' 
  | 'activating' 
  | 'active' 
  | 'detected' 
  | 'validating' 
  | 'success' 
  | 'failed' 
  | 'late';

export type ValidationResult = {
  valid: boolean;
  reason?: 'expired' | 'already_attended' | 'invalid_token' | 'not_scheduled';
  mataKuliah?: string;
  pertemuan?: number;
  status?: AbsensiStatus;
  delayMinutes?: number;
};
