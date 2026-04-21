import { create } from 'zustand';
import type { Toast } from '@/types';

interface UIState {
  toasts: Toast[];
  sidebarCollapsed: boolean;
  activeModal: string | null;
  addToast: (type: Toast['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;
  toggleSidebar: () => void;
  openModal: (id: string) => void;
  closeModal: () => void;
}

let toastIdCounter = 0;

export const useUIStore = create<UIState>((set, get) => ({
  toasts: [],
  sidebarCollapsed: false,
  activeModal: null,
  addToast: (type, title, message) => {
    const id = `toast-${++toastIdCounter}`;
    const toast: Toast = { id, type, title, message };
    set({ toasts: [...get().toasts, toast] });
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },
  removeToast: (id) => {
    set({ toasts: get().toasts.filter((t) => t.id !== id) });
  },
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  openModal: (id) => set({ activeModal: id }),
  closeModal: () => set({ activeModal: null }),
}));
