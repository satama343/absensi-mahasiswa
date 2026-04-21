import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { ScanQR } from '@/pages/ScanQR';
import { Tugas } from '@/pages/Tugas';
import { Absensi } from '@/pages/Absensi';
import { DashboardLayout } from '@/components/DashboardLayout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          }
        />
        <Route
          path="/scan"
          element={
            <DashboardLayout>
              <ScanQR />
            </DashboardLayout>
          }
        />
        <Route
          path="/tugas"
          element={
            <DashboardLayout>
              <Tugas />
            </DashboardLayout>
          }
        />
        <Route
          path="/absensi"
          element={
            <DashboardLayout>
              <Absensi />
            </DashboardLayout>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
