import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Search,
  RotateCcw,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import ScholarshipGrid from '@/components/public/ScholarshipGrid';
import AnnouncementSidebar from '@/components/public/AnnouncementSidebar';
import CategoryCard from '@/components/public/CategoryCard';
import ScrollFloat from '@/components/ui/ScrollFloat';

const SUB_CATEGORIES_MAP = {
  pemerintah: [
    { id: 'kip-k', number: '1', label: 'KIP-K', fullName: 'Kartu Indonesia Pintar Kuliah', keyword: 'kip', logo: '/images/logos/kip-k.png' },
    { id: 'adik', number: '2', label: 'ADIK', fullName: 'Afirmasi Pendidikan Tinggi', keyword: 'adik', logo: '/images/logos/adik.png' },
    { id: 'unggulan', number: '3', label: 'BEASISWA UNGGULAN', fullName: 'Kemendikdasmen RI', keyword: 'unggulan', logo: '/images/logos/unggulan.png' },
    { id: 'kjmu', number: '4', label: 'KJMU', fullName: 'Kartu Jakarta Mahasiswa Unggul', keyword: 'kjmu', logo: '/images/logos/kjmu.svg' },
  ],
  non_pemerintah: [
    { id: 'bi', number: '1', label: 'BANK INDONESIA', fullName: 'Komunitas GenBI POLINELA', keyword: 'bank indonesia', logo: '/images/logos/bi.svg' },
    { id: 'kse', number: '2', label: 'KSE', fullName: 'Karya Salemba Empat', keyword: 'kse', logo: '/images/logos/kse.png' },
    { id: 'bidiksiba', number: '3', label: 'BIDIKSIBA', fullName: 'PT Bukit Asam Tbk', keyword: 'bidiksiba', logo: '/images/logos/bidiksiba.png' },
    { id: 'ldc', number: '4', label: 'LDC', fullName: 'Louis Dreyfus Company', keyword: 'ldc', logo: '/images/logos/ldc.svg' },
  ],
};

export default function Hero({
  searchQuery,
  setSearchQuery,
  selectedStatus = 'semua',
  setSelectedStatus,
  sortOption = 'terbaru',
  setSortOption,
  selectedCategory,
  setSelectedCategory,
  selectedSubCategory,
  setSelectedSubCategory,
  categories = [],
  scholarships = [],
  announcements = [],
  loading = false,
  error = null,
  onRetry,
  isFiltering = false,
  onResetFilters,
}) {
  const prefersReducedMotion = useReducedMotion();

  const handleCategoryToggle = (category) => {
    setSelectedSubCategory?.(null);
    setSelectedCategory?.((prev) => (prev?.id === category.id ? null : category));
  };

  const getActiveSubCategories = () => {
    if (!selectedCategory) return [];
    const nameKey = (selectedCategory.nama_kategori || '').toLowerCase();
    if (nameKey.includes('non')) {
      return SUB_CATEGORIES_MAP.non_pemerintah;
    }
    if (nameKey.includes('pemerintah')) {
      return SUB_CATEGORIES_MAP.pemerintah;
    }
    return [];
  };

  const activeSubCategories = getActiveSubCategories();
  const trimmedSearch = (searchQuery || '').trim();

  return (
    <section
      id="scholarships"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-20 min-h-[580px]"
    >
      <div className="absolute inset-x-0 top-0 h-[410px] sm:h-[450px] z-0 overflow-hidden bg-[#001f42]">
        <motion.img
          src="/images/polinela-campus.jpg"
          alt="Gedung Kampus Politeknik Negeri Lampung"
          width="1600"
          height="600"
          fetchPriority="high"
          decoding="async"
          initial={prefersReducedMotion ? false : { scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#001f42]/82 via-[#002b5c]/78 to-slate-50" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex flex-col items-center text-center mb-6">
          <ScrollFloat delay={0} yOffset={18}>
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#001f42]/80 border border-white/30 text-white text-xs font-bold mb-4 shadow-xs">
              <div className="h-5 w-5 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0">
                <img
                  src="/images/polinela-logo.png"
                  alt=""
                  width="18"
                  height="18"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="tracking-wide text-white font-extrabold uppercase text-[11px]">
                Politeknik Negeri Lampung • Portal Beasiswa Resmi
              </span>
            </div>
          </ScrollFloat>

          <ScrollFloat delay={0.07} yOffset={24}>
            <h1
              id="hero-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight max-w-3xl drop-shadow-xs"
            >
              Daftar Program Beasiswa
            </h1>
          </ScrollFloat>

          <ScrollFloat delay={0.14} yOffset={20}>
            <p className="text-xs sm:text-sm lg:text-base text-white/95 mt-2.5 max-w-2xl font-medium drop-shadow-2xs">
              Daftar lengkap program beasiswa resmi yang tersedia bagi mahasiswa Politeknik Negeri Lampung beserta pengumuman terbaru.
            </p>
          </ScrollFloat>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div id="daftar-beasiswa-panel" className="lg:col-span-8 space-y-6 scroll-mt-28">
            <ScrollFloat delay={0.1} yOffset={28}>
              <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
                <div className="border-b-2 border-[#00478f] pb-0 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="inline-flex items-center gap-2 bg-[#00478f] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider px-4 py-2 self-start">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    <span>DAFTAR PROGRAM BEASISWA</span>
                    <span className="ml-1 px-2 py-0.5 rounded-full bg-white/20 text-[11px]">
                      {scholarships.length}
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="Filter status pendaftaran"
                    className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 mb-2"
                  >
                    {[
                      { id: 'semua', label: 'Semua' },
                      { id: 'dibuka', label: 'Dibuka' },
                      { id: 'belum_dibuka', label: 'Segera' },
                      { id: 'ditutup', label: 'Ditutup' },
                    ].map((s) => {
                      const active = selectedStatus === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedStatus?.(s.id)}
                          className={`min-h-8 px-3 py-1 rounded-md text-xs font-bold transition-all ${
                            active
                              ? 'bg-[#00478f] text-white shadow-2xs'
                              : 'text-slate-700 hover:text-[#00478f] hover:bg-white'
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {trimmedSearch && (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-blue-50/80 border border-blue-200 text-xs">
                    <span className="text-slate-700 font-medium truncate">
                      Menampilkan hasil pencarian untuk{' '}
                      <strong className="font-extrabold text-[#00478f]">
                        &ldquo;{trimmedSearch}&rdquo;
                      </strong>{' '}
                      ({scholarships.length} program)
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery?.('')}
                      className="inline-flex items-center gap-1 font-bold text-[#00478f] hover:underline shrink-0"
                    >
                      <span>Hapus</span>
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {categories.length > 0 && (
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                        Pilih Kategori Beasiswa:
                      </span>
                      {(selectedCategory || selectedSubCategory) && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory?.(null);
                            setSelectedSubCategory?.(null);
                          }}
                          className="text-xs font-bold text-[#00478f] hover:underline"
                        >
                          Tampilkan Semua Kategori ✕
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 max-w-md mx-auto gap-6 sm:gap-12 py-1">
                      {categories.map((cat, idx) => (
                        <ScrollFloat key={cat.id} delay={0.14 + idx * 0.08} yOffset={20}>
                          <CategoryCard
                            category={cat}
                            isSelected={selectedCategory?.id === cat.id}
                            onClick={handleCategoryToggle}
                            compact
                          />
                        </ScrollFloat>
                      ))}
                    </div>

                    <AnimatePresence mode="wait">
                      {selectedCategory && activeSubCategories.length > 0 && (
                        <motion.div
                          key={selectedCategory.id}
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                          className="mt-4 pt-3.5 border-t border-slate-100"
                        >
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {activeSubCategories.map((sub) => {
                              const isSubActive = selectedSubCategory?.id === sub.id;
                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  aria-pressed={isSubActive}
                                  onClick={() =>
                                    setSelectedSubCategory?.((prev) =>
                                      prev?.id === sub.id ? null : sub
                                    )
                                  }
                                  className={`group flex flex-col items-center justify-center text-center p-3 rounded-xl border transition-all duration-200 ${
                                    isSubActive
                                      ? 'bg-[#00478f] text-white border-2 border-[#002b5c] shadow-sm'
                                      : 'bg-slate-50/70 text-slate-800 border-slate-200 hover:border-[#00478f] hover:bg-blue-50/40 hover:shadow-2xs'
                                  }`}
                                >
                                  <div className="w-9 h-9 rounded-lg bg-white border border-slate-200/90 p-1.5 flex items-center justify-center shrink-0 mb-2 shadow-2xs">
                                    <img
                                      src={sub.logo}
                                      alt={sub.label}
                                      width="24"
                                      height="24"
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                  <div className="flex items-center justify-center gap-1 max-w-full">
                                    <span
                                      className={`text-xs font-black truncate ${
                                        isSubActive
                                          ? 'text-white'
                                          : 'text-slate-800 group-hover:text-[#00478f]'
                                      }`}
                                    >
                                      {sub.number}. {sub.label}
                                    </span>
                                    {isSubActive && (
                                      <CheckCircle2
                                        aria-hidden="true"
                                        className="h-3 w-3 text-amber-300 shrink-0"
                                      />
                                    )}
                                  </div>
                                  <p
                                    className={`text-[10px] truncate font-medium mt-0.5 max-w-full ${
                                      isSubActive ? 'text-blue-100' : 'text-slate-600'
                                    }`}
                                  >
                                    {sub.fullName}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="relative w-full sm:w-72">
                    <label htmlFor="hero-scholarship-search" className="sr-only">
                      Cari nama beasiswa, mitra, atau syarat
                    </label>
                    <Search
                      aria-hidden="true"
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 pointer-events-none"
                    />
                    <input
                      id="hero-scholarship-search"
                      type="text"
                      autoComplete="off"
                      value={searchQuery || ''}
                      onChange={(e) => setSearchQuery?.(e.target.value)}
                      placeholder="Cari nama beasiswa, mitra, atau syarat..."
                      className="w-full h-10 pl-9 pr-8 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00478f]/25 focus:border-[#00478f] transition-all"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery?.('')}
                        aria-label="Hapus kata kunci pencarian"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <label
                      htmlFor="hero-scholarship-sort"
                      className="text-xs text-slate-600 font-semibold hidden sm:inline"
                    >
                      Urutkan:
                    </label>
                    <select
                      id="hero-scholarship-sort"
                      aria-label="Urutkan daftar beasiswa"
                      value={sortOption}
                      onChange={(e) => setSortOption?.(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#00478f]/25 focus:border-[#00478f] w-full sm:w-auto"
                    >
                      <option value="terbaru">Terbaru Ditambahkan</option>
                      <option value="deadline">Batas Waktu Terdekat</option>
                      <option value="az">Nama Beasiswa (A-Z)</option>
                    </select>

                    {isFiltering && (
                      <button
                        type="button"
                        onClick={onResetFilters}
                        className="inline-flex items-center gap-1 h-10 px-3 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors shrink-0"
                        title="Reset Filter"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </ScrollFloat>

            {loading ? (
              <div
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
                role="status"
                aria-live="polite"
              >
                <span className="sr-only">Memuat daftar program beasiswa...</span>
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 animate-pulse"
                  >
                    <div className="h-28 w-full bg-slate-100 rounded-xl" />
                    <div className="h-4 bg-slate-100 rounded w-1/3" />
                    <div className="h-5 bg-slate-100 rounded w-4/5" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <ScrollFloat yOffset={24}>
                <div
                  role="alert"
                  className="flex flex-col items-center justify-center py-14 px-6 text-center bg-white rounded-2xl border border-rose-200 shadow-xs"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-3">
                    <AlertCircle className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1">
                    Gagal Memuat Daftar Beasiswa
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mb-4">
                    {error}
                  </p>
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="px-4 py-2 rounded-xl bg-[#00478f] hover:bg-[#003366] text-white text-xs font-bold transition-colors"
                    >
                      Muat Ulang Data
                    </button>
                  )}
                </div>
              </ScrollFloat>
            ) : (
              <ScholarshipGrid
                scholarships={scholarships}
                columns={2}
                onResetFilters={isFiltering ? onResetFilters : undefined}
              />
            )}
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <AnnouncementSidebar announcements={announcements} loading={loading} />
          </div>
        </div>
      </div>
    </section>
  );
}
