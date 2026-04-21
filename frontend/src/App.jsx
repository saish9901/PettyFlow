import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { EmployeeAuthProvider, useEmployeeAuth } from './context/EmployeeAuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import AttendancePage from './pages/AttendancePage';
import PayrollPage from './pages/PayrollPage';
import AdjustmentsPage from './pages/AdjustmentsPage';
import CompanySettingsPage from './pages/CompanySettingsPage';
import EmployeeLoginPage from './pages/employee/EmployeeLoginPage';
import EmployeeRegisterPage from './pages/employee/EmployeeRegisterPage';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';

// --- Admin guards ---
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen text-slate-400">Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
}
function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

// --- Employee guards ---
function EmpPrivateRoute({ children }) {
  const { employee, loading } = useEmployeeAuth();
  if (loading) return <div className="flex items-center justify-center h-screen text-slate-400">Loading...</div>;
  return employee ? children : <Navigate to="/employee/login" replace />;
}
function EmpPublicRoute({ children }) {
  const { employee, loading } = useEmployeeAuth();
  if (loading) return null;
  return employee ? <Navigate to="/employee/dashboard" replace /> : children;
}

const toastStyle = {
  style: {
    background: '#ffffff',
    color: '#000000',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '14px',
    fontFamily: "'Geist', system-ui, sans-serif",
    boxShadow: '0 1px 6px rgba(0,0,0,0.08)',
  },
  success: { iconTheme: { primary: '#16a34a', secondary: '#ffffff' } },
  error:   { iconTheme: { primary: '#dc2626', secondary: '#ffffff' } },
};

export default function App() {
  return (
    <AuthProvider>
      <EmployeeAuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={toastStyle} />
          <Routes>
            {/* Admin auth */}
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

            {/* Admin dashboard */}
            <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="employees" element={<EmployeesPage />} />
              <Route path="attendance" element={<AttendancePage />} />
              <Route path="adjustments" element={<AdjustmentsPage />} />
              <Route path="payroll" element={<PayrollPage />} />
              <Route path="settings" element={<CompanySettingsPage />} />
            </Route>

            {/* Employee portal */}
            <Route path="/employee/login" element={<EmpPublicRoute><EmployeeLoginPage /></EmpPublicRoute>} />
            <Route path="/employee/register" element={<EmpPublicRoute><EmployeeRegisterPage /></EmpPublicRoute>} />
            <Route path="/employee/dashboard" element={<EmpPrivateRoute><EmployeeDashboard /></EmpPrivateRoute>} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </EmployeeAuthProvider>
    </AuthProvider>
  );
}
