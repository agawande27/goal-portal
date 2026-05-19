import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Menu, X, LogOut, Home, Target, CheckCircle2, BarChart3,
  Settings, Users, FileText, Clock
} from 'lucide-react';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/employee/dashboard', label: 'Dashboard', icon: Home, roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'] },
    { path: '/employee/goals', label: 'My Goals', icon: Target, roles: ['EMPLOYEE'] },
    { path: '/employee/check-ins', label: 'Check-ins', icon: CheckCircle2, roles: ['EMPLOYEE'] },
    { path: '/manager/dashboard', label: 'Team Dashboard', icon: BarChart3, roles: ['MANAGER', 'ADMIN'] },
    { path: '/manager/approvals', label: 'Approvals', icon: FileText, roles: ['MANAGER', 'ADMIN'] },
    { path: '/manager/team', label: 'Team', icon: Users, roles: ['MANAGER', 'ADMIN'] },
    { path: '/admin/dashboard', label: 'Admin Dashboard', icon: BarChart3, roles: ['ADMIN'] },
    { path: '/admin/cycles', label: 'Manage Cycles', icon: Clock, roles: ['ADMIN'] },
    { path: '/admin/users', label: 'Users', icon: Users, roles: ['ADMIN'] },
    { path: '/admin/audit-logs', label: 'Audit Logs', icon: FileText, roles: ['ADMIN'] },
  ];

  const filteredMenu = menuItems.filter((item) => item.roles.includes(user?.role));

  const isActive = (path) => location.pathname.startsWith(path.split('/')[1]);

  return (
    <div className="flex h-screen bg-light">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-dark text-white transition-all duration-300 hidden md:flex flex-col`}
      >
        {/* Logo Section */}
        <div className="h-16 px-4 flex items-center border-b border-gray-700">
          <div className={`${sidebarOpen ? '' : 'flex justify-center w-full'}`}>
            <Target className="w-8 h-8 text-blue-400" />
            {sidebarOpen && <span className="ml-3 font-bold text-lg">GoalPortal</span>}
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto py-4">
          {filteredMenu.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
                  active ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
                }`}
                title={!sidebarOpen ? item.label : ''}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="text-sm">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="border-t border-gray-700 p-4">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 flex items-center gap-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm"
          >
            <LogOut className="w-4 h-4" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shadow-sm">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-dark hidden md:inline-flex"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Mobile menu button */}
          <button className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu className="w-6 h-6 text-dark" />
          </button>

          {/* Right side profile & logout */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-dark">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-500">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="ml-4 px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
