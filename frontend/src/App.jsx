import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminSidebar from './components/AdminSidebar';

import LandingPage from './pages/LandingPage';
import RoleSelectPage from './pages/RoleSelectPage';
import CitizenRegisterPage from './pages/CitizenRegisterPage';
import CitizenLoginPage from './pages/CitizenLoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminRegisterPage from './pages/AdminRegisterPage';
import TrackComplaintPage from './pages/TrackComplaintPage';
import PanchayatRankingsPage from './pages/PanchayatRankingsPage';

import CitizenDashboardPage from './pages/citizen/CitizenDashboardPage';
import SubmitComplaintPage from './pages/citizen/SubmitComplaintPage';
import CitizenComplaintDetailPage from './pages/citizen/CitizenComplaintDetailPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import AdminComplaintManagePage from './pages/admin/AdminComplaintManagePage';
import AdminDepartmentsOfficialsPage from './pages/admin/AdminDepartmentsOfficialsPage';
import AdminPanchayatsPage from './pages/admin/AdminPanchayatsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/select-role" element={<RoleSelectPage />} />
          <Route path="/track" element={<TrackComplaintPage />} />
          <Route path="/rankings" element={<PanchayatRankingsPage />} />
          <Route path="/citizen/register" element={<CitizenRegisterPage />} />
          <Route path="/citizen/login" element={<CitizenLoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/register" element={<AdminRegisterPage />} />

          {/* Citizen Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="CITIZEN" />}>
            <Route path="/citizen/dashboard" element={<CitizenDashboardPage />} />
            <Route path="/citizen/submit" element={<SubmitComplaintPage />} />
            <Route path="/citizen/complaints/:complaintCode" element={<CitizenComplaintDetailPage />} />
          </Route>

          {/* Admin / Village Official Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="ADMIN" />}>
            <Route element={<AdminSidebar />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/complaints" element={<AdminComplaintsPage />} />
              <Route path="/admin/complaints/:complaintCode" element={<AdminComplaintManagePage />} />
              <Route path="/admin/panchayats" element={<AdminPanchayatsPage />} />
              <Route path="/admin/departments" element={<AdminDepartmentsOfficialsPage />} />
              <Route path="/admin/reports" element={<AdminReportsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </LanguageProvider>
  );
}
