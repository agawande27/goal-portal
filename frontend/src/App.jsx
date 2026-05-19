import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/index.css';

// Pages
import LoginPage from './pages/LoginPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import EmployeeGoalsPage from './pages/EmployeeGoalsPage';
import EmployeeCheckinsPage from './pages/EmployeeCheckinsPage';
import ManagerDashboard from './pages/ManagerDashboard';
import ApprovalPage from './pages/ApprovalPage';
import AdminDashboard from './pages/AdminDashboard';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRoles = [] }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requiredRoles.length > 0 && !requiredRoles.includes(user?.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

// Role-based redirect component
const RoleBasedRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  switch (user.role) {
    case 'ADMIN':
      return <Navigate to="/admin/dashboard" />;
    case 'MANAGER':
      return <Navigate to="/manager/dashboard" />;
    case 'EMPLOYEE':
      return <Navigate to="/employee/dashboard" />;
    default:
      return <Navigate to="/login" />;
  }
};

// Main App Component
const AppContent = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />

      {/* Default route - redirects based on role */}
      <Route
        path="/"
        element={isAuthenticated ? <RoleBasedRedirect /> : <Navigate to="/login" />}
      />

      {/* Employee Routes */}
      <Route
        path="/employee/dashboard"
        element={
          <ProtectedRoute requiredRoles={['EMPLOYEE', 'MANAGER', 'ADMIN']}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/goals"
        element={
          <ProtectedRoute requiredRoles={['EMPLOYEE']}>
            <EmployeeGoalsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/goals/:sheetId"
        element={
          <ProtectedRoute requiredRoles={['EMPLOYEE']}>
            <EmployeeGoalsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/check-ins"
        element={
          <ProtectedRoute requiredRoles={['EMPLOYEE']}>
            <EmployeeCheckinsPage />
          </ProtectedRoute>
        }
      />

      {/* Manager Routes */}
      <Route
        path="/manager/dashboard"
        element={
          <ProtectedRoute requiredRoles={['MANAGER', 'ADMIN']}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/approvals"
        element={
          <ProtectedRoute requiredRoles={['MANAGER', 'ADMIN']}>
            <ApprovalPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requiredRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Catch-all route */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

// Root App Component
const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </AuthProvider>
    </Router>
  );
};

export default App;
