import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, LogIn, ShieldAlert, Lock, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import AnimatedBackground from '@/components/public/AnimatedBackground';

import { loginAdmin } from '@/services/api';

const MAX_LOGIN_ATTEMPTS = 3;

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  // Track failed attempts & lockout countdown
  const [attemptInfo, setAttemptInfo] = useState({
    count: 0,
    maxAttempts: MAX_LOGIN_ATTEMPTS,
    remainingAttempts: MAX_LOGIN_ATTEMPTS,
    isLocked: false,
  });
  const [lockCountdown, setLockCountdown] = useState(0);

  // Live countdown timer when account login is temporarily locked
  useEffect(() => {
    if (lockCountdown <= 0) return;

    const timer = setInterval(() => {
      setLockCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setAttemptInfo({
            count: 0,
            maxAttempts: MAX_LOGIN_ATTEMPTS,
            remainingAttempts: MAX_LOGIN_ATTEMPTS,
            isLocked: false,
          });
          toast.info('Masa penguncian selesai. Silakan coba masuk kembali.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lockCountdown]);

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lockCountdown > 0) return;
    setIsLoading(true);

    try {
      const response = await loginAdmin(formData.username, formData.password);
      if (response.success) {
        setAttemptInfo({
          count: 0,
          maxAttempts: MAX_LOGIN_ATTEMPTS,
          remainingAttempts: MAX_LOGIN_ATTEMPTS,
          isLocked: false,
        });
        setLockCountdown(0);
        localStorage.setItem('admin_logged_in', 'true');
        if (response.data) {
          localStorage.setItem('admin', JSON.stringify(response.data));
          if (response.data.token) {
            localStorage.setItem('token', response.data.token);
          }
        }
        toast.success('Masuk berhasil!');
        navigate('/admin');
      } else {
        toast.error(response.message || 'Respon dari server tidak valid.');
      }
    } catch (error) {
      const errData = error?.response?.data;
      const info = errData?.data;

      if (info && typeof info.count === 'number') {
        setAttemptInfo({
          count: info.count,
          maxAttempts: info.maxAttempts || MAX_LOGIN_ATTEMPTS,
          remainingAttempts: info.remainingAttempts ?? 0,
          isLocked: Boolean(info.isLocked),
        });
        if (info.isLocked && info.retryAfterSeconds > 0) {
          setLockCountdown(info.retryAfterSeconds);
        }
      } else {
        // Fallback client-side counter if server didn't send attempt metadata
        setAttemptInfo((prev) => {
          const nextCount = prev.count + 1;
          const locked = nextCount >= MAX_LOGIN_ATTEMPTS;
          if (locked) setLockCountdown(60);
          return {
            count: nextCount,
            maxAttempts: MAX_LOGIN_ATTEMPTS,
            remainingAttempts: Math.max(0, MAX_LOGIN_ATTEMPTS - nextCount),
            isLocked: locked,
          };
        });
      }

      toast.error(errData?.message || 'Username/Kata sandi salah');
    } finally {
      setIsLoading(false);
    }
  };

  const isLocked = lockCountdown > 0 || attemptInfo.isLocked;

  return (
    <div className="relative flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-12 overflow-hidden">
      <AnimatedBackground />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-sm"
      >
        <div className="glass-ios rounded-[32px] border-white/60 shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-8 sm:p-10">
          {/* Logo */}
          <div className="flex flex-col items-center mb-6">
            <div className="flex h-18 w-18 items-center justify-center rounded-2xl bg-white border border-slate-200/80 shadow-xs mb-4 p-2 shrink-0">
              <img
                src="/images/polinela-logo.png"
                alt="Logo Politeknik Negeri Lampung"
                className="h-full w-full object-contain"
              />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 text-glow">Portal Administrator</h1>
            <p className="text-[10px] font-black text-slate-400 mt-1.5 uppercase tracking-wider">Politeknik Negeri Lampung</p>
          </div>

          {/* Security Alert: Clean Error Message or Temporary Lockout Banner */}
          <AnimatePresence mode="wait">
            {isLocked ? (
              <motion.div
                key="locked-banner"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5 p-4 rounded-2xl bg-red-50 border-2 border-red-200 text-red-900 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-xl bg-red-600 text-white shrink-0 mt-0.5">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-red-700">
                      Akses Login Dikunci Sementara
                    </p>
                    <p className="text-[11px] text-red-600/90 font-medium mt-0.5 leading-relaxed">
                      Terlalu banyak percobaan gagal. Silakan tunggu hingga waktu tunggu selesai.
                    </p>
                  </div>
                </div>

                {/* Live Countdown Pill */}
                <div className="flex items-center justify-between bg-white/90 px-3 py-2 rounded-xl border border-red-200">
                  <span className="text-[11px] font-bold text-slate-600">
                    Coba lagi dalam:
                  </span>
                  <span className="text-sm font-black font-mono text-red-600 bg-red-50 px-2.5 py-0.5 rounded-lg border border-red-200">
                    {formatCountdown(lockCountdown)}
                  </span>
                </div>
              </motion.div>
            ) : attemptInfo.count > 0 ? (
              <motion.div
                key="warning-banner"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2.5"
              >
                <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                <span className="text-xs font-bold">
                  Username/Kata sandi salah
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-username" className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <input
                id="login-username"
                name="username"
                type="text"
                required
                disabled={isLocked || isLoading}
                value={formData.username}
                onChange={handleChange}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white/5 text-sm text-text placeholder:text-text-secondary focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary disabled:opacity-50 disabled:bg-slate-100 disabled:cursor-not-allowed transition-all duration-200"
                placeholder="Masukkan username"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={isLocked || isLoading}
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 pr-11 rounded-xl border border-slate-200 bg-white/5 text-sm text-text placeholder:text-text-secondary focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary disabled:opacity-50 disabled:bg-slate-100 disabled:cursor-not-allowed transition-all duration-200"
                  placeholder="Masukkan kata sandi"
                />
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 disabled:opacity-40 transition-colors"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isLocked}
              className={`w-full h-11 flex items-center justify-center gap-2 rounded-xl font-bold text-sm shadow-lg transition-all duration-200 ${
                isLocked
                  ? 'bg-red-600 text-white opacity-90 cursor-not-allowed shadow-red-600/20'
                  : 'bg-gradient-to-r from-primary to-primary-light hover:from-primary-dark hover:to-primary text-white shadow-primary/20 hover:scale-[1.01] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isLocked ? (
                <>
                  <ShieldAlert className="h-4 w-4" />
                  Terkunci ({formatCountdown(lockCountdown)})
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Masuk
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-wider mt-8">
          © {new Date().getFullYear()} Sistem Informasi Beasiswa POLINELA
        </p>
      </motion.div>
    </div>
  );
}
