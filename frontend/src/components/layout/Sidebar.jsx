import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  FolderOpen,
  Building2,
  ClipboardList,
  Users,
  Megaphone,
  Settings,
  History,
  BookOpen,
  LogOut,
  X,
} from 'lucide-react';
import { cn, resetWindowScrollInstant } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { logoutAdmin } from '@/services/api';
import { toast } from 'sonner';
import AdminGuideModal from '@/components/admin/AdminGuideModal';

const menuItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Beasiswa', path: '/admin/scholarships', icon: GraduationCap },
  { label: 'Kategori', path: '/admin/categories', icon: FolderOpen },
  { label: 'Penyedia', path: '/admin/providers', icon: Building2 },
  { label: 'Persyaratan', path: '/admin/requirements', icon: ClipboardList },
  { label: 'Pengumuman', path: '/admin/announcements', icon: Megaphone },
  { label: 'Administrator', path: '/admin/administrators', icon: Users, superAdminOnly: true },
  { label: 'Pengaturan Situs', path: '/admin/settings', icon: Settings, superAdminOnly: true },
  { label: 'Log Aktivitas', path: '/admin/logs', icon: History, superAdminOnly: true },
];

export default function Sidebar({ isOpen, onClose }) {
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch (e) {
      console.error('Logout API failed:', e);
    }
    localStorage.removeItem('admin_logged_in');
    localStorage.removeItem('admin');
    localStorage.removeItem('token');
    resetWindowScrollInstant();
    toast.success('Berhasil keluar dari sistem administrator');
    navigate('/', { replace: true });
  };

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const sidebarContent = (
    <div className="flex h-full w-full flex-col bg-[#002b5c] text-white border-r border-blue-900/40 select-none">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <Link to="/admin" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-white/20 shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0 p-1">
            <img
              src="/images/polinela-logo.png"
              alt="Logo POLINELA"
              width="32"
              height="32"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[12px] font-black text-white leading-tight group-hover:text-amber-300 transition-colors duration-200">
              Sistem Informasi Beasiswa
            </span>
            <span className="text-[8.5px] font-extrabold text-amber-300 leading-none tracking-widest uppercase mt-1">
              POLINELA ADMIN
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={onClose}
          className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-lg text-blue-200 hover:text-white hover:bg-white/10 lg:hidden transition-colors"
          aria-label="Tutup menu samping"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Menu Administrator" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-semibold transition-colors duration-150 border-l-3',
                active
                  ? 'text-white bg-[#00478f] border-l-amber-400 font-bold'
                  : 'text-blue-100/90 border-l-transparent hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon
                aria-hidden="true"
                className={cn('h-4 w-4 shrink-0', active ? 'text-amber-300' : 'text-blue-200')}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-3 pt-1">
        <button
          type="button"
          onClick={() => {
            onClose?.();
            setIsGuideOpen(true);
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white hover:bg-blue-50 active:scale-[0.98] text-[#00478f] text-xs font-extrabold shadow-sm transition-all duration-200"
        >
          <BookOpen className="h-4 w-4 text-[#00478f] shrink-0" aria-hidden="true" />
          <span>Panduan Administrator</span>
        </button>
      </div>

      <div className="px-3 py-4 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-200 hover:text-white hover:bg-rose-500/25 border border-transparent hover:border-rose-400/30 transition-all duration-200"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span>Keluar Sistem</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-[260px]">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[260px] lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AdminGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </>
  );
}
