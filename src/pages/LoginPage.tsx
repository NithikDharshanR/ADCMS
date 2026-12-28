import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  ArrowLeft,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  UserCheck,
} from 'lucide-react';
import { authService } from '../services/client/authService.ts';
import { Card } from '../components/ui/Card.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Input } from '../components/ui/Input.tsx';
import { Alert } from '../components/ui/Alert.tsx';
import { toast } from 'sonner';
import { useAuthStore } from '../store/authStore';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  { label: 'Student A', role: 'Student', email: 'student.a@college.edu' },
  { label: 'Faculty CS1', role: 'Faculty', email: 'faculty.cs1@college.edu' },
  { label: 'Library', role: 'Staff', email: 'library.staff@college.edu' },
  { label: 'Finance', role: 'Staff', email: 'finance.staff@college.edu' },
  { label: 'Transport', role: 'Staff', email: 'transport.staff@college.edu' },
  { label: 'HOD CS', role: 'HOD', email: 'hod.cs@college.edu' },
  { label: 'Principal', role: 'Principal', email: 'principal@college.edu' },
  { label: 'Admin', role: 'Admin', email: 'admin@college.edu' },
];

const DEMO_PASSWORD = 'Password@123';

const LoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showDemo, setShowDemo] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuthStore();

  const queryParams = new URLSearchParams(location.search);
  const isExpired = queryParams.get('expired') === 'true';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(authService.getDashboardPath(user.roles), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const fillDemoAccount = (email: string, label: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', DEMO_PASSWORD, { shouldValidate: true });
    setError(null);
    toast.info(`Filled credentials for ${label}`);
  };

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login(data.email, data.password);
      toast.success('Welcome back, ' + response.user.firstName + '!');
      const dashboardPath = authService.getDashboardPath(response.user.roles);
      navigate(dashboardPath, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-100/50 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100/50 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        />
      </div>

      <motion.div
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="w-full max-w-md space-y-6"
      >
        {/* Logo & Header */}
        <div className="text-center space-y-4">
          <Link to="/" className="inline-block">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 4 }}
              className="inline-flex w-16 h-16 bg-brand-600 rounded-2xl items-center justify-center shadow-2xl shadow-brand-200 ring-8 ring-brand-50"
            >
              <ShieldCheck className="w-9 h-9 text-white" />
            </motion.div>
          </Link>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight font-display">ADCMS Portal</h1>
            <p className="text-gray-500 font-medium mt-1">Sign in to access your dues clearance dashboard</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {isExpired && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Alert variant="warning" title="Session Expired">
                Your session has expired. Please login again to continue.
              </Alert>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Alert variant="danger" title="Login Failed" onClose={() => setError(null)}>
                {error}
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="shadow-2xl shadow-gray-200/50 border-none p-2" variant="glass">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="name@college.edu"
              {...register('email')}
              error={errors.email?.message}
              leftIcon={<Mail className="w-5 h-5" />}
              autoComplete="email"
              disabled={isLoading}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-bold text-gray-700">Password</label>
                <button
                  type="button"
                  onClick={() => toast.info('Contact your system administrator to reset your password.')}
                  className="text-xs font-black text-brand-600 hover:text-brand-700 uppercase tracking-wider"
                >
                  Forgot Password?
                </button>
              </div>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password')}
                error={errors.password?.message}
                leftIcon={<Lock className="w-5 h-5" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                autoComplete="current-password"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              variant="brand"
              size="lg"
              className="w-full"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-5 h-5" />}
            >
              Sign In to Portal
            </Button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setShowDemo(!showDemo)}
              className="w-full flex items-center justify-between text-xs font-black text-gray-500 uppercase tracking-wider hover:text-brand-600 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-brand-600" />
                Quick Demo Accounts
              </span>
              {showDemo ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            <AnimatePresence>
              {showDemo && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    {DEMO_ACCOUNTS.map((acct) => (
                      <button
                        key={acct.email}
                        type="button"
                        onClick={() => fillDemoAccount(acct.email, acct.label)}
                        className="text-left px-3 py-2 rounded-xl bg-gray-50 hover:bg-brand-50 border border-gray-100 hover:border-brand-200 transition-all"
                      >
                        <p className="text-xs font-bold text-gray-900 leading-tight">{acct.label}</p>
                        <p className="text-[10px] font-semibold text-gray-400">{acct.role}</p>
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-center text-gray-400 font-medium mt-2.5">
                    Default password: <code className="font-bold text-gray-600">{DEMO_PASSWORD}</code>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-gray-500 font-bold hover:text-brand-600 transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Home
            </Link>
          </div>
        </Card>

        {/* Footer Security Badges */}
        <div className="flex items-center justify-center gap-8 pt-2">
          <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            JWT Authenticated
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            Role-Based Access
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
