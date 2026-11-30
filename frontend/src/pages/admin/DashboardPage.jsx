import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  FolderOpen,
  Building2,
  TrendingUp,
  Calendar,
  ArrowRight,
  Plus,
  Megaphone,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardCard from '@/components/admin/DashboardCard';
import { formatDate } from '@/lib/utils';
import {
  getDashboardStats,
  getDashboardRecent,
  getCategories,
  getAnnouncements,
  updateAnnouncement,
} from '@/services/api';
import { toast } from 'sonner';

export default function DashboardPage() {
  const [statsData, setStatsData] = useState({
    totalScholarships: 0,
    totalCategories: 0,
    totalProviders: 0,
    activeScholarships: 0,
  });
  const [recentScholarships, setRecentScholarships] = useState([]);
  const [categories, setCategories] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const [stats, recent, cats, anns] = await Promise.all([
          getDashboardStats(),
          getDashboardRecent(5),
          getCategories().catch(() => []),
          getAnnouncements().catch(() => []),
        ]);
        if (stats) setStatsData(stats);
        setRecentScholarships(recent || []);
        setCategories(cats || []);
        setAnnouncements(anns || []);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleToggleAnnouncement = async (item) => {
    const newActive = item.aktif ? 0 : 1;
    try {
      await updateAnnouncement(item.id, {
        judul: item.judul,
        isi_pengumuman: item.isi_pengumuman,
        url_tujuan: item.url_tujuan,
        aktif: newActive,
        urutan_tampil: item.urutan_tampil,
      });
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, aktif: Boolean(newActive) } : a))
      );
      toast.success(newActive ? 'Pengumuman diaktifkan' : 'Pengumuman dinonaktifkan');
    } catch (err) {
      toast.error('Gagal memperbarui status pengumuman');
    }
  };

  const stats = [
    {
      title: 'Total Beasiswa',
      value: statsData.totalScholarships,
      icon: GraduationCap,
      color: 'primary',
    },
    {
      title: 'Total Kategori',
      value: statsData.totalCategories,
      icon: FolderOpen,
      color: 'secondary',
    },
    {
      title: 'Mitra Penyedia',
      value: statsData.totalProviders,
      icon: Building2,
      color: 'warning',
    },
    {
      title: 'Beasiswa Aktif',
      value: statsData.activeScholarships,
      icon: TrendingUp,
      color: 'success',
    },
  ];

  const barColors = ['bg-[#002b5c]', 'bg-[#00478f]', 'bg-slate-600', 'bg-amber-600'];

  const getOfficialLogo = (scholarship) => {
    const k = `${scholarship.nama_beasiswa || scholarship.judul || ''} ${scholarship.slug || ''}`.toLowerCase();
    if (k.includes('kip')) return '/images/logos/kip-k.png';
    if (k.includes('adik')) return '/images/logos/adik.png';
    if (k.includes('unggulan')) return '/images/logos/unggulan.png';
    if (k.includes('kjmu')) return '/images/logos/kjmu.svg';
    if (k.includes('bank indonesia') || k.includes('genbi')) return '/images/logos/bi.svg';
    if (k.includes('kse') || k.includes('salemba')) return '/images/logos/kse.png';
    if (k.includes('bidiksiba') || k.includes('bukit asam')) return '/images/logos/bidiksiba.png';
    if (k.includes('ldc') || k.includes('dreyfus')) return '/images/logos/ldc.svg';
    return '/images/polinela-logo.png';
  };

  return (
    <div className="space-y-5">
      {/* 1. OPSI 3: Slim Official Institutional Header Strip (Navy + Gold Bottom Border) */}
      <div className="rounded-lg bg-[#002b5c] border-b-4 border-amber-400 px-5 py-4 text-white shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="hidden sm:flex h-11 w-11 rounded-md bg-white p-1.5 items-center justify-center shrink-0">
              <img
                src="/images/polinela-logo.png"
                alt="Logo POLINELA"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                Politeknik Negeri Lampung • Portal Administrator
              </p>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white mt-0.5">
                Selamat Datang, Administrator Sistem Informasi Beasiswa
              </h2>
              <p className="text-xs text-blue-100/85 mt-0.5">
                Kelola daftar program beasiswa, kategori mitra, rincian persyaratan, dan pengumuman portal resmi.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/admin/scholarships"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white hover:bg-blue-50 text-[#002b5c] text-xs font-extrabold transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Kelola Beasiswa</span>
            </Link>
            <Link
              to="/admin/announcements"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#00478f] hover:bg-blue-800 border border-white/20 text-white text-xs font-bold transition-colors"
            >
              <Megaphone className="h-3.5 w-3.5 text-amber-300" />
              <span>Buat Pengumuman</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {stats.map((stat, index) => (
          <DashboardCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
            index={index}
          />
        ))}
      </div>

      {/* 3. Two-Column Operational Panels (Same Content, Clean Institutional Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (8 cols): Recent Scholarships */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="lg:col-span-8 rounded-lg border border-slate-200 shadow-2xs overflow-hidden bg-white"
        >
          <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <div>
              <h2 className="text-xs sm:text-sm font-extrabold text-[#002b5c] tracking-wide uppercase">
                Program Beasiswa Terbaru
              </h2>
              <p className="text-[11px] font-medium text-slate-500">
                Daftar entri beasiswa yang terakhir diperbarui
              </p>
            </div>
            <Link
              to="/admin/scholarships"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#00478f] hover:bg-[#002b5c] text-white text-xs font-bold transition-colors"
            >
              <span>Kelola Semua</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="flex items-center justify-center p-12">
                <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            ) : recentScholarships.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                <GraduationCap className="h-10 w-10 text-slate-300 mb-2" />
                <p className="text-sm">Belum ada beasiswa yang terdaftar.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/70 text-slate-600">
                    <th className="px-5 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider">
                      Nama Beasiswa
                    </th>
                    <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider">
                      Batas Waktu
                    </th>
                    <th className="px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {recentScholarships.map((scholarship) => {
                    const isOpen =
                      scholarship.status_pendaftaran === 'dibuka' || scholarship.status === 'active';
                    return (
                      <tr
                        key={scholarship.id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-white border border-slate-200 p-1 shrink-0">
                              <img
                                src={scholarship.url_gambar || scholarship.gambar || getOfficialLogo(scholarship)}
                                alt={scholarship.nama_beasiswa || scholarship.judul}
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-slate-800 line-clamp-1 text-xs sm:text-sm">
                                {scholarship.nama_beasiswa || scholarship.judul}
                              </span>
                              <span className="text-[11px] text-slate-500 block line-clamp-1">
                                {scholarship.nama_penyedia || scholarship.penyedia_nama || 'Mitra Resmi'}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[#002b5c] text-[10px] font-bold uppercase tracking-wider border border-slate-200">
                            {scholarship.nama_kategori || scholarship.kategori_nama || 'Umum'}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            {formatDate(scholarship.tanggal_tutup)}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                              isOpen
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isOpen ? 'bg-emerald-600' : 'bg-rose-500'
                              }`}
                            />
                            {isOpen ? 'Dibuka' : 'Tutup'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </motion.div>

        {/* Right Column (4 cols): Distribusi Kategori & Pengumuman Tayang Widgets */}
        <div className="lg:col-span-4 space-y-5">
          {/* Widget 1: Distribusi Kategori */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-extrabold text-[#002b5c] uppercase tracking-wider">
                Distribusi Kategori
              </h3>
              <Link
                to="/admin/categories"
                className="text-xs font-bold text-[#00478f] hover:underline"
              >
                Atur →
              </Link>
            </div>

            <div className="p-4 space-y-3.5">
              {categories.map((cat, idx) => {
                const count =
                  cat.total_beasiswa !== undefined ? cat.total_beasiswa : cat.jumlah_beasiswa || 0;
                const total = Math.max(1, statsData.totalScholarships || 1);
                const pct = Math.min(100, Math.round((count / total) * 100));
                const barColor = barColors[idx % barColors.length];

                return (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">{cat.nama_kategori}</span>
                      <span className="font-bold text-[#002b5c] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[11px]">
                        {count} Program
                      </span>
                    </div>
                    <div className="h-2 w-full rounded bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded transition-all duration-500 ${barColor}`}
                        style={{ width: `${Math.max(count > 0 ? 15 : 4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Widget 2: Pengumuman Tayang (Quick Toggle) */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-extrabold text-[#002b5c] uppercase tracking-wider">
                Pengumuman Portal
              </h3>
              <Link
                to="/admin/announcements"
                className="text-xs font-bold text-[#00478f] hover:underline"
              >
                Kelola →
              </Link>
            </div>

            <div className="p-4">
              {announcements.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  Belum ada pengumuman yang dibuat.
                </p>
              ) : (
                <div className="divide-y divide-slate-200/80 space-y-2.5">
                  {announcements.slice(0, 4).map((ann) => (
                    <div key={ann.id} className="pt-2.5 first:pt-0 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 line-clamp-1">{ann.judul}</p>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {ann.isi_pengumuman}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleAnnouncement(ann)}
                        title="Klik untuk ubah status tayang"
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 cursor-pointer border transition-colors ${
                          ann.aktif
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {ann.aktif ? 'Tayang' : 'Nonaktif'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
