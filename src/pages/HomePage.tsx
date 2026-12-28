import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  ArrowRight,
  Users,
  Zap,
  FileCheck,
  Activity,
  FileSpreadsheet,
  ClipboardCheck,
  CheckCircle2,
  Award,
  Send,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/client/authService.ts';

const HomePage: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const dashboardPath = user ? authService.getDashboardPath(user.roles) : '/login';

  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 1, y: 0 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as any } },
  };

  const features = [
    {
      title: 'Digital No-Dues Process',
      description: 'Replace manual paper forms with a centralized, fully auditable online clearance workflow.',
      icon: FileCheck,
      color: 'bg-brand-50 text-brand-600',
    },
    {
      title: 'Parallel Approvals',
      description: 'Library, Finance, Transport, and Faculty review requests simultaneously to eliminate bottlenecks.',
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Real-Time Tracking',
      description: 'Students and administrators monitor approval progress and department remarks live.',
      icon: Activity,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Excel Bulk Processing',
      description: 'Import student clearances and faculty assignments in bulk via structured Excel templates.',
      icon: FileSpreadsheet,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Submit Request',
      description: 'Students initiate an exam or exit clearance request for an active academic session.',
      icon: Send,
    },
    {
      step: '02',
      title: 'Department Verification',
      description: 'Faculty, Library, Finance, and Transport approve or flag pending dues in parallel.',
      icon: ClipboardCheck,
    },
    {
      step: '03',
      title: 'HOD & Principal Sign-Off',
      description: 'Once department dues are cleared, the HOD and Principal complete final review.',
      icon: CheckCircle2,
    },
    {
      step: '04',
      title: 'PDF Certificate Issued',
      description: 'Download a verified digital No-Due Clearance Certificate automatically generated via PDF.',
      icon: Award,
    },
  ];

  const roles = [
    { name: 'Student', desc: 'Submit requests, track status, and download clearance certificates.' },
    { name: 'Faculty & Staff', desc: 'Review dues for Library, Finance, Transport, or subjects—individually or via Excel.' },
    { name: 'HOD', desc: 'Manage sessions, enroll students, assign faculty roles, and grant departmental sign-off.' },
    { name: 'Principal & Admin', desc: 'Monitor institution-wide clearances, manage user accounts, and configure settings.' },
  ];

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-brand-100 selection:text-brand-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-200">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-black text-2xl tracking-tighter text-gray-900 font-display leading-none block">
                ADCMS
              </span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hidden sm:block">
                Dues Clearance Portal
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-10">
            <a href="#features" className="text-sm font-bold text-gray-500 hover:text-brand-600 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-bold text-gray-500 hover:text-brand-600 transition-colors">
              How It Works
            </a>
            <a href="#about" className="text-sm font-bold text-gray-500 hover:text-brand-600 transition-colors">
              Role Portals
            </a>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center justify-center gap-2 rounded-xl font-bold bg-brand-600 text-white hover:bg-brand-700 px-5 py-3 text-sm min-h-[44px] shadow-soft shadow-brand-200 transition-all"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  aria-label="Logout"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl font-bold border border-gray-200 bg-white text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-100 px-4 py-3 text-sm min-h-[44px] transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="relative z-10 inline-flex items-center justify-center gap-2 rounded-xl font-bold bg-brand-600 text-white hover:bg-brand-700 px-5 py-3 text-sm min-h-[44px] shadow-soft shadow-brand-200 transition-all"
              >
                Portal Login
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-36 pb-20 lg:pt-48 lg:pb-28 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-50 rounded-full blur-[120px] opacity-70" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-50 rounded-full blur-[120px] opacity-70" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-xs font-black uppercase tracking-widest mb-8"
            >
              <Zap className="w-3.5 h-3.5 fill-brand-600" />
              Automated Dues Clearance Management System
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-5xl lg:text-7xl font-black text-gray-900 leading-[0.95] tracking-tighter font-display mb-7"
            >
              Campus Clearance{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">
                Simplified.
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-lg sm:text-xl text-gray-500 font-medium max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Streamline student no-dues approvals across Library, Finance, Transport, Faculty, HOD, and Principal
              from one secure, paperless platform.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                to={isAuthenticated ? dashboardPath : '/login'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl font-bold bg-brand-600 text-white hover:bg-brand-700 px-10 py-4 text-base min-h-[48px] shadow-soft shadow-brand-200 transition-all"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Launch Portal'}
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#how-it-works"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl font-bold border-2 border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300 px-10 py-4 text-base min-h-[48px] transition-all"
              >
                Explore Workflow
              </a>
            </motion.div>

            {/* Key Highlights */}
            <motion.div
              variants={itemVariants}
              className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 pt-10 border-t border-gray-100"
            >
              {[
                { label: 'Role Dashboards', value: '5 Portals' },
                { label: 'Clearance Mode', value: 'Parallel' },
                { label: 'Authentication', value: 'JWT + bcrypt' },
                { label: 'Certificates', value: 'Auto PDF' },
              ].map((stat, idx) => (
                <div key={idx} className="text-center">
                  <p className="text-2xl sm:text-3xl font-black text-gray-900 font-display">{stat.value}</p>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gray-50/70 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-5xl font-black text-gray-900 tracking-tight font-display mb-4">
              Built for Modern Institutions
            </h2>
            <p className="text-lg text-gray-500 font-medium">
              Everything required to replace manual paper clearance with an efficient, auditable workflow.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -6 }}
                className="bg-white p-8 rounded-3xl border border-gray-100 shadow-soft group transition-all"
              >
                <div
                  className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}
                >
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-3 font-display">{feature.title}</h3>
                <p className="text-sm text-gray-500 font-medium leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-5xl font-black text-gray-900 tracking-tight font-display mb-4">
              4-Step Clearance Workflow
            </h2>
            <p className="text-lg text-gray-500 font-medium">
              From initial submission to verified PDF certificate without standing in department queues.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((item) => (
              <div
                key={item.step}
                className="relative p-8 rounded-3xl bg-gray-50/70 border border-gray-100 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-black tracking-widest text-brand-600 bg-brand-50 px-3 py-1.5 rounded-full">
                      STEP {item.step}
                    </span>
                    <item.icon className="w-5 h-5 text-brand-600" />
                  </div>
                  <h3 className="text-xl font-black text-gray-900 mb-3 font-display">{item.title}</h3>
                  <p className="text-sm text-gray-500 font-medium leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Portals Section */}
      <section id="about" className="py-24 bg-gray-50/70 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <h2 className="text-3xl lg:text-5xl font-black text-gray-900 tracking-tight font-display mb-5">
                Dedicated Role-Based Access
              </h2>
              <p className="text-lg text-gray-500 font-medium leading-relaxed mb-8">
                Every stakeholder sees only the actions and records relevant to their responsibility, enforced by
                server-side RBAC and JWT authentication.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl font-bold bg-brand-600 text-white hover:bg-brand-700 px-8 py-4 text-base min-h-[48px] shadow-soft shadow-brand-200 transition-all"
              >
                Try Demo Accounts
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-5">
              {roles.map((role) => (
                <div key={role.name} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft">
                  <h3 className="text-lg font-black text-gray-900 font-display mb-2">{role.name}</h3>
                  <p className="text-sm text-gray-500 font-medium leading-relaxed">{role.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-14 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-200">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-xl tracking-tighter text-gray-900 font-display">ADCMS</span>
            </div>

            <div className="flex flex-wrap justify-center gap-6">
              <a href="#features" className="text-sm font-bold text-gray-400 hover:text-brand-600 transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-sm font-bold text-gray-400 hover:text-brand-600 transition-colors">
                Workflow
              </a>
              <a href="#about" className="text-sm font-bold text-gray-400 hover:text-brand-600 transition-colors">
                Role Portals
              </a>
              <Link to="/login" className="text-sm font-bold text-gray-400 hover:text-brand-600 transition-colors">
                Portal Login
              </Link>
            </div>

            <p className="text-sm font-bold text-gray-400">
              &copy; {new Date().getFullYear()} ADCMS &middot; Automated Dues Clearance Management System
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
