# Tech Spec — AttendX Dashboard Absensi

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^19.0 | UI framework |
| react-dom | ^19.0 | React DOM renderer |
| react-router-dom | ^7.0 | Client-side routing (6 halaman) |
| zustand | ^5.0 | State management global (auth, role, data) |
| recharts | ^2.15 | Bar chart kehadiran mingguan & per mata kuliah |
| framer-motion | ^12.0 | Animasi halaman, card stagger, counter, modal |
| lucide-react | ^0.468 | Ikon (ScanLine, CheckCircle, Clock, dll) |
| tailwindcss | ^4.0 | Styling utility |
| @tailwindcss/vite | ^4.0 | Tailwind Vite integration |
| typescript | ^5.7 | Type safety |
| @types/react | ^19.0 | React type definitions |
| @types/react-dom | ^19.0 | ReactDOM type definitions |
| vite | ^6.0 | Build tool |
| @vitejs/plugin-react | ^4.0 | Vite React plugin |

---

## Component Inventory

### Layout (shared across all pages)

| Component | Source | Notes |
|-----------|--------|-------|
| Sidebar | Custom | 260px fixed, menu items berbeda per role, collapse ke ikon-only @ tablet |
| MobileBottomNav | Custom | Muncul @ <768px, 4 tab |
| Topbar | Custom | Search (admin only), notif bell, user profile dropdown |
| DashboardLayout | Custom | Wraps Sidebar/Topbar/MobileBottomNav + main content area. Mengatur responsive behavior. |

### Reusable Components

| Component | Source | Used By |
|-----------|--------|---------|
| StatisticCard | Custom | Dashboard admin (4x), Dashboard mahasiswa (3x), Absensi admin ringkasan (4x) |
| TaskCard | Custom | Tugas page (grid), Dashboard mahasiswa tugas aktif |
| DataTable | Custom | Dashboard admin riwayat, Absensi tabel, Tugas riwayat scan |
| QRCodeCard | Custom | Dashboard admin (kolom kanan) |
| WelcomeBanner | Custom | Dashboard admin, Dashboard mahasiswa — gradient card dengan greeting |
| ToastNotification | Custom | Global — muncul setelah scan QR, login, dsb |
| ProgressRing | Custom | Dashboard mahasiswa tugas, Absensi mahasiswa ringkasan |
| Modal | Custom | Tugas (tambah/edit), Absensi (input manual, edit status) |
| SkeletonCard | Custom | Loading state kartu (shimmer) |
| SkeletonTable | Custom | Loading state tabel (5 baris shimmer) |
| StatusBadge | Custom | Hadir/Telat/Alpha/Izin — dipakai di tabel dan task card |
| EmptyState | Custom | Tampilan kosong (tugas, riwayat) |
| SearchableSelect | Custom | Input manual absensi (autocomplete mahasiswa) |

### Page Sections

**Login Page:**
- LoginCard — form dengan role selector, input focus ring, error state, loading spinner

**Dashboard Admin:**
- WelcomeBannerAdmin
- StatsRowAdmin — 4 StatisticCard
- MainContentGrid — 2 kolom: GrafikKehadiran + QRCodeGenerator
- RiwayatAbsensiTable — DataTable 5 baris

**Dashboard Mahasiswa:**
- WelcomeBannerMahasiswa
- StatusKehadiranRow — 3 kartu status
- ScanQRSection — kartu gradient dengan tombol ke halaman scan
- RiwayatPribadiTable — DataTable ringkas
- TugasAktifList — 3 TaskCard compact

**Scan QR Page:**
- ScannerContainer — FSM 7 state (Idle → Aktif → Terdeteksi → Berhasil/Gagal/Telat)
- CameraPreview — placeholder gradient / scanning overlay (corners + animated line)
- TipsCard — info card hijau muda
- RiwayatScanTable — DataTable compact

**Tugas Page:**
- TugasHeader — judul + tombol tambah (admin) / progress ring (mahasiswa)
- FilterBar — search + select MK + select minggu + status pills
- ProgressRingkasan — kartu gradient dengan progress ring (mahasiswa)
- TugasGrid — grid TaskCard
- TambahTugasModal — form 5 field

**Absensi Page:**
- AbsensiHeader — judul + export/input manual (admin)
- FilterBarAbsensi — 5 filter + tombol filter/reset (admin)
- RingkasanAbsensi — 4 mini stat cards (admin)
- TabelAbsensi — DataTable 20 baris + bulk action + pagination
- RiwayatPribadi — ringkasan 3 kartu + filter + tabel (mahasiswa)
- GrafikMK — horizontal bar chart per mata kuliah (mahasiswa)
- InputManualModal — searchable select + 6 field
- EditStatusModal — radio status + alasan

---

## Animation Implementation

| Animation | Library | Implementation | Complexity |
|-----------|---------|---------------|------------|
| Page load card stagger | framer-motion | `variants` dengan `staggerChildren: 0.08`, parent `initial/animate` | Medium |
| Skeleton shimmer | CSS | `@keyframes shimmer { translateX(-100%→100%) }` infinite, overlay pseudo-element | Low |
| Counter stat (0→nilai) | framer-motion | `useMotionValue` + `useTransform` + `animate`, spring ease-out 1s | Medium |
| QR card appear (scale+fade) | framer-motion | `initial={{ scale: 0.8, opacity: 0 }}` → `animate={{ scale: 1, opacity: 1 }}` | Low |
| Modal enter/exit | framer-motion | `AnimatePresence` + scale 0.95→1, opacity 0→1, 0.2s ease | Medium |
| Toast slide-in | framer-motion | `AnimatePresence`, translateX(100%→0), auto-dismiss 4s | Medium |
| Scanning line animation | CSS | `@keyframes scan` translateY(0→100%), 2s linear infinite | Low |
| Progress ring fill | framer-motion | `motion.circle` dengan `pathLength` animasi 0→value, 1s ease-out | Medium |
| Checkmark draw (scan success) | framer-motion | `motion.path` dengan `pathLength` 0→1, 0.5s | Medium |
| Hover card lift | CSS/Tailwind | `hover:translate-y-[-2px] hover:shadow-lg` transition 0.2s | Low |
| WelcomeBanner gradient subtle | CSS | Pseudo-element dengan dot pattern SVG, opacity 0.05 | Low |
| Sidebar collapse | CSS/Tailwind | `transition-all duration-300`, width 260→72px | Low |
| Mobile bottom nav | CSS | Fixed bottom, translateY slide-up on mount | Low |
| Chart tooltip | recharts | Built-in `<Tooltip>` component dengan custom styling | Low |

---

## State & Logic Plan

### Global State (Zustand)

**AuthStore:**
- `user: User | null` — data user yang login (nama, email, role, avatar, NIM untuk mahasiswa)
- `isAuthenticated: boolean`
- `login(role, email, password): void` — validate mock credentials, set user
- `logout(): void` — clear user, redirect login

**UIStore:**
- `toasts: Toast[]` — array notifikasi aktif
- `addToast(type, title, message): void`
- `removeToast(id): void`
- `sidebarCollapsed: boolean` — untuk tablet view
- `toggleSidebar(): void`
- `activeModal: string | null` — modal yang sedang terbuka
- `openModal(id): void`, `closeModal(): void`

### Data State (Zustand — mock data)

**AbsensiStore:**
- `records: AbsensiRecord[]` — 50+ record mock
- `addRecord(record): void` — setelah scan QR berhasil
- `updateRecord(id, data): void` — edit status manual
- `deleteRecords(ids): void` — bulk delete
- `getFilteredRecords(filters): AbsensiRecord[]` — filter by MK, pertemuan, status, tanggal, search

**TugasStore:**
- `tasks: Tugas[]` — 10 tugas mock
- `toggleTask(id): void` — tandai selesai/belum
- `addTask(task): void`
- `editTask(id, data): void`
- `deleteTask(id): void`
- `getFilteredTasks(filters): Tugas[]` — filter by MK, minggu, status, search
- `getProgress(): number` — persentase tugas selesai

**QRStore:**
- `activeQR: QRData | null` — QR yang sedang aktif
- `isExpired: boolean`
- `timeRemaining: number` — detik tersisa
- `generateQR(mk, pertemuan): void` — buat QR baru dengan token random 8 karakter
- `expireQR(): void` — set expired setelah 5 menit
- `validateQR(token): ValidationResult` — cek token valid, belum absen, dsb.

### Scan QR State Machine (lokal component)

7 state lokal di `useReducer`:
```
idle → activating → active → detected → validating →
  → success / failed (expired/already-attended/invalid) / late
```
- `idle`: camera off, placeholder
- `activating`: simulasi load kamera 1.5s
- `active`: camera "on", scanning frame animasi
- `detected**: QR "terlihat", border hijau, glow
- `validating`: spinner, cek ke QRStore.validateQR()
- `success/failed/late`: tampilkan hasil

### Chart Data

Data kehadiran mingguan (hardcoded mock):
- 7 hari, 3 dataset (Hadir/Telat/Alpha)
- Recharts `<BarChart>` dengan 3 `<Bar>` components
- Custom tooltip styling (dark bg, white text)

### Responsive Logic

- Tailwind breakpoints: `sm:640px md:768px lg:1024px xl:1280px`
- Sidebar: `hidden md:block` (mobile), `w-72` desktop, `w-18` tablet collapsed
- Mobile nav: `fixed bottom-0 md:hidden`
- Stat cards grid: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`
- Task grid: `grid-cols-1 lg:grid-cols-2`

---

## Other Key Decisions

### Mock Data Strategy
Seluruh data (absensi, tugas, mahasiswa, user) disimpan sebagai mock arrays di Zustand store. Tidak ada backend — semua CRUD operation mengupdate state lokal. Login memvalidasi terhadap daftar user mock hardcoded (2 akun: admin dan mahasiswa).

### Routing
React Router v7 dengan 6 route:
- `/login` — public
- `/dashboard` — layout + dashboard (role-based render)
- `/absensi` — layout + absensi
- `/tugas` — layout + tugas
- `/scan` — layout + scan QR
- `*` — redirect ke `/dashboard`

Protected route: redirect ke `/login` jika belum auth. Redirect ke `/dashboard` jika sudah auth dan akses `/login`.

### Role-based Rendering
Setiap halaman render konten berbeda berdasarkan `user.role` dari AuthStore. Dashboard, Absensi, dan Tugas memiliki 2 versi konten. Scan hanya untuk mahasiswa (redirect admin ke dashboard).

### No QR Code Image Generation
QR code ditampilkan sebagai placeholder SVG square pattern (simulasi QR visual). Tidak perlu library QR — fungsionalitas scan disimulasikan dengan tombol "Simulasikan Scan" di halaman Scan QR (karena tidak ada kamera nyata di environment browser).
