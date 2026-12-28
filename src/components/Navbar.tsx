import React from 'react';
import { Link } from 'react-router-dom';
import { LogIn, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { authService } from '../services/client/authService.ts';
import { useAuthStore } from '../store/authStore';

const Navbar: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const dashboardPath = user ? authService.getDashboardPath(user.roles) : '/login';

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
            <span className="font-bold text-xl tracking-tight text-gray-900 hidden sm:block">
              Automated Dues Clearance
            </span>
            <span className="font-bold text-xl tracking-tight text-gray-900 sm:hidden">
              ADCM
            </span>
          </div>
          
          <div className="flex items-center">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
