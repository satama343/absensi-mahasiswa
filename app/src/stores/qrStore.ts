import { create } from 'zustand';
import type { QRData, ValidationResult } from '@/types';
import { parseQRPayload } from '@/lib/qr';

interface QRState {
  activeQR: QRData | null;
  isExpired: boolean;
  timeRemaining: number;
  generateQR: (mataKuliah: string, pertemuan: number) => void;
  expireQR: () => void;
  tick: () => void;
  validateQR: (token: string) => ValidationResult;
}

function generateToken(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

export const useQRStore = create<QRState>((set, get) => ({
  activeQR: null,
  isExpired: false,
  timeRemaining: 0,
  generateQR: (mataKuliah, pertemuan) => {
    const now = Date.now();
    const token = generateToken();
    const qr: QRData = {
      id: `qr-${now}`,
      mataKuliah,
      pertemuan,
      token,
      createdAt: now,
      expiredAt: now + 5 * 60 * 1000,
    };
    set({ activeQR: qr, isExpired: false, timeRemaining: 300 });
  },
  expireQR: () => set({ isExpired: true, timeRemaining: 0 }),
  tick: () => {
    const { activeQR, isExpired } = get();
    if (!activeQR || isExpired) return;
    const remaining = Math.max(0, Math.floor((activeQR.expiredAt - Date.now()) / 1000));
    if (remaining <= 0) {
      set({ isExpired: true, timeRemaining: 0 });
    } else {
      set({ timeRemaining: remaining });
    }
  },
  validateQR: (tokenOrPayload) => {
    const { activeQR, isExpired } = get();
    const payload = parseQRPayload(tokenOrPayload);
    const scannedToken = payload?.token ?? tokenOrPayload;
    const now = Date.now();

    // Fallback untuk lintas perangkat: QR yang discan membawa payload lengkap,
    // jadi validasi masih bisa dilakukan meskipun tidak ada activeQR di device ini.
    if (!activeQR) {
      if (!payload) return { valid: false, reason: 'invalid_token' };
      if (now > payload.createdAt + 5 * 60 * 1000) return { valid: false, reason: 'expired' };
      const hour = new Date().getHours();
      if (hour < 7 || hour > 18) return { valid: false, reason: 'not_scheduled' };
      const minute = new Date().getMinutes();
      const isLate = hour > 8 || (hour === 8 && minute > 15);
      return {
        valid: true,
        mataKuliah: payload.mataKuliah,
        pertemuan: payload.pertemuan,
        status: isLate ? 'telat' : 'hadir',
        delayMinutes: isLate ? (hour - 8) * 60 + minute - 15 : 0,
      };
    }

    if (isExpired || now > activeQR.expiredAt) return { valid: false, reason: 'expired' };
    if (activeQR.token !== scannedToken) return { valid: false, reason: 'invalid_token' };
    const hour = new Date().getHours();
    if (hour < 7 || hour > 18) return { valid: false, reason: 'not_scheduled' };
    const minute = new Date().getMinutes();
    const isLate = hour > 8 || (hour === 8 && minute > 15);
    return {
      valid: true,
      mataKuliah: activeQR.mataKuliah,
      pertemuan: activeQR.pertemuan,
      status: isLate ? 'telat' : 'hadir',
      delayMinutes: isLate ? (hour - 8) * 60 + minute - 15 : 0,
    };
  },
}));
