import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  FilePlus, 
  ClipboardList, 
  Users, 
  Settings, 
  LogOut, 
  ShieldCheck,
  Calendar,
  UserPlus,
  FileText,
  CheckSquare,
  Upload,
  Menu,
  X,
  ChevronRight,
  Bell
} from 'lucide-react';
import { authService } from '../../services/client/authService.ts';
import { useAuthStore } from '../../store/authStore';

interface SidebarProps {
  roles: string[];
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ roles, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
    if (onClose) onClose();
  };

  const getLinks = () => {
    const baseLinks = [
      { name: 'Dashboard', path: authService.getDashboardPath(roles), icon: LayoutDashboard },
    ];

    const normalizedRoles = roles.map(r => r.toUpperCase());

    if (normalizedRoles.some(r => ['ADMIN', 'SUPER_ADMIN'].includes(r))) {
      return [
        ...baseLinks,
        { name: 'Manage Users', path: '/admin/users', icon: Users },
        { name: 'Sessions', path: '/admin/sessions', icon: Calendar },
        { name: 'System Settings', path: '/admin/settings', icon: Settings },
      ];
    }

    if (normalizedRoles.includes('PRINCIPAL')) {
      return [
        ...baseLinks,
        { name: 'Clearance Monitoring', path: '/principal/clearances', icon: FileText },
      ];
    }

    if (normalizedRoles.includes('HOD')) {
      return [
        ...baseLinks,
        { name: 'Manage Sessions', path: '/hod/sessions', icon: Calendar },
        { name: 'Enroll Students', path: '/hod/enroll', icon: UserPlus },
        { name: 'Assign Roles', path: '/hod/roles', icon: Users },
        { name: 'Final Approvals', path: '/hod/approvals', icon: CheckSquare },
      ];
    }

    if (normalizedRoles.some(r => ['FACULTY', 'DEPARTMENT', 'DEPT_STAFF', 'COORDINATOR', 'LIBRARY_STAFF', 'FINANCE_STAFF', 'TRANSPORT_STAFF'].includes(r))) {
      return [
        ...baseLinks,
        { name: 'Pending Approvals', path: '/faculty/approvals', icon: CheckSquare },
        { name: 'Bulk Upload', path: '/faculty/bulk-upload', icon: Upload },
      ];
    }

    if (normalizedRoles.includes('STUDENT')) {
      return [
        ...baseLinks,
        { name: 'My Requests', path: '/student/requests', icon: ClipboardList },
        { name: 'New Request', path: '/student/new-request', icon: FilePlus },
      ];
    }

    return baseLinks;
  };

  const links = getLinks();

  return (
    <div className="w-full bg-white flex flex-col h-full">
      <div className="p-8 flex items-center gap-3">
        <motion.div 
          whileHover={{ rotate: 5, scale: 1.05 }}
          className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-200"
        >
          <ShieldCheck className="w-6 h-6 text-white" />
        </motion.div>
        <span className="font-black text-2xl tracking-tighter text-gray-900 font-display">ADCMS</span>
      </div>
      
      <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto">
        {links.map((link, idx) => {
          const isActive = location.pathname === link.path;
          return (
            <motion.div
              key={link.path}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link
                to={link.path}
                onClick={onClose}
                className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-bold transition-all group active:scale-[0.98] ${
                  isActive 
                    ? 'bg-brand-600 text-white shadow-soft shadow-brand-200' 
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <link.icon className={`w-5 h-5 transition-colors ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-brand-500'}`} />
                  {link.name}
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-50">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all active:scale-95"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
};

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuthStore();
  const location = useLocation();
  
  if (!user) return null;

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'Overview';
    if (path.includes('requests')) return 'Requests';
    if (path.includes('approvals')) return 'Approvals';
    if (path.includes('sessions')) return 'Sessions';
    if (path.includes('users')) return 'Users';
    if (path.includes('settings')) return 'Settings';
    return 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-gray-50/50 overflow-hidden font-sans selection:bg-brand-100 selection:text-brand-900">
      
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 flex-shrink-0 border-r border-gray-100 bg-white">
        <Sidebar roles={user.roles} />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-gray-900/40 z-40 lg:hidden backdrop-blur-sm transition-all"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-white z-50 transform transition-transform duration-500 ease-in-out lg:hidden shadow-2xl
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar roles={user.roles} onClose={() => setIsMobileMenuOpen(false)} />
      </aside>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 backdrop-blur-xl border-b border-gray-100 h-16 sm:h-20 flex items-center justify-between px-4 lg:px-10 flex-shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3 sm:gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2.5 rounded-xl hover:bg-gray-100 text-gray-600 active:scale-95 transition-transform"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight leading-none font-display">{getPageTitle()}</h2>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1 hidden sm:block">
                {user.roles[0]?.replace('_', ' ') || 'User'} Portal
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 lg:gap-6">
            <button className="p-2.5 rounded-xl hover:bg-gray-50 text-gray-400 hover:text-brand-600 transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="h-8 w-px bg-gray-100 hidden sm:block"></div>
            
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="hidden md:block text-right">
                <p className="text-sm font-black text-gray-900 group-hover:text-brand-600 transition-colors">{user.firstName} {user.lastName}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{user.email}</p>
              </div>
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-black text-base sm:text-lg shadow-lg shadow-brand-200 ring-4 ring-brand-50 group-hover:scale-105 transition-transform">
                {user.firstName[0]}{user.lastName[0]}
              </div>
            </div>
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto p-4 lg:p-10 scroll-smooth bg-gray-50/30">
          <div className="max-w-7xl mx-auto">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 1, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
