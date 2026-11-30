import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { cn, getScholarshipLogoSrc, matchesScholarshipSearch } from '@/lib/utils';
import { useMobile } from '@/hooks/useMobile';
import { usePublicSearch } from '@/hooks/usePublicSearch';
import AnnouncementTicker from '@/components/public/AnnouncementTicker';
import { getPublicSettings } from '@/services/api';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const [siteSettings, setSiteSettings] = useState({});
  const desktopSearchRef = useRef(null);
  const desktopInputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useMobile();
  const prefersReducedMotion = useReducedMotion();

  const {
    searchQuery,
    setSearchQuery,
    submitSearchToHome,
    publicScholarships,
  } = usePublicSearch();

  useEffect(() => {
    getPublicSettings()
      .then((data) => setSiteSettings(data || {}))
      .catch((e) => console.error('Failed to load settings in navbar:', e));
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMobileMenuOpen(false);
      setIsSearchFocused(false);
      setHighlightedIdx(-1);
    }, 0);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(e.target)) {
        setIsSearchFocused(false);
        setHighlightedIdx(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen && !isSearchFocused) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsSearchFocused(false);
        setHighlightedIdx(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen, isSearchFocused]);

  const trimmedQuery = (searchQuery || '').trim();

  const matchedResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return publicScholarships.filter((s) => matchesScholarshipSearch(s, trimmedQuery));
  }, [publicScholarships, trimmedQuery]);

  const displayedResults = matchedResults.slice(0, 6);
  const showDropdown = !isMobile && isSearchFocused && trimmedQuery.length > 0;

  const handleInputChange = (val) => {
    setSearchQuery(val, { clearFilters: true });
    setIsSearchFocused(true);
    setHighlightedIdx(-1);
  };

  const handleClearSearch = () => {
    setSearchQuery('', { clearFilters: false });
    setHighlightedIdx(-1);
    desktopInputRef.current?.focus();
  };

  const handleSelectScholarship = (scholarshipId) => {
    setIsSearchFocused(false);
    setIsMobileMenuOpen(false);
    setHighlightedIdx(-1);
    navigate(`/scholarship/${scholarshipId}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (highlightedIdx >= 0 && displayedResults[highlightedIdx]) {
      handleSelectScholarship(displayedResults[highlightedIdx].id);
      return;
    }
    setIsSearchFocused(false);
    setIsMobileMenuOpen(false);
    setHighlightedIdx(-1);
    submitSearchToHome(searchQuery);
  };

  const handleSearchKeyDown = (e) => {
    if (!showDropdown || displayedResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % displayedResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev <= 0 ? displayedResults.length - 1 : prev - 1));
    }
  };

  const getStatusBadge = (s) => {
    const status = s.status_pendaftaran || (s.status === 'active' ? 'dibuka' : 'ditutup');
    if (status === 'dibuka') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold shrink-0">
          Dibuka
        </span>
      );
    }
    if (status === 'belum_dibuka') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold shrink-0">
          Segera
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold shrink-0">
        Ditutup
      </span>
    );
  };

  const navLinks = [
    { label: 'Beranda', path: '/' },
    { label: 'Tentang', path: '/about' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      <AnnouncementTicker />
      <div
        className={cn(
          'transition-all duration-300 px-4 sm:px-6 lg:px-8',
          isScrolled ? 'py-2.5' : 'py-4'
        )}
      >
        <motion.nav
          aria-label="Navigasi Utama"
          initial={prefersReducedMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 rounded-xl transition-shadow duration-200 border bg-white border-slate-200',
            isScrolled ? 'shadow-md' : 'shadow-sm'
          )}
        >
          <div className="flex h-14 items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-3 shrink-0 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-slate-200 group-hover:border-[#00478f] transition-colors shrink-0 p-1">
                <img
                  src={siteSettings.url_logo || '/images/polinela-logo.png'}
                  alt="Logo Politeknik Negeri Lampung"
                  width="32"
                  height="32"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[14px] sm:text-[15px] font-black text-[#00478f] leading-tight tracking-tight">
                  Sistem Informasi Beasiswa
                </span>
                <span className="text-[9px] font-extrabold text-slate-600 leading-none tracking-widest uppercase mt-0.5">
                  POLINELA
                </span>
              </div>
            </Link>

            {!isMobile && (
              <div ref={desktopSearchRef} className="relative flex-1 max-w-md mx-4">
                <form onSubmit={handleSearchSubmit} role="search">
                  <div className="relative group">
                    <label htmlFor="navbar-search-input" className="sr-only">
                      Cari beasiswa
                    </label>
                    <Search
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 group-focus-within:text-[#00478f] transition-colors duration-200 pointer-events-none"
                    />
                    <input
                      ref={desktopInputRef}
                      id="navbar-search-input"
                      type="text"
                      autoComplete="off"
                      value={searchQuery}
                      onFocus={() => setIsSearchFocused(true)}
                      onChange={(e) => handleInputChange(e.target.value)}
                      onKeyDown={handleSearchKeyDown}
                      placeholder="Cari beasiswa..."
                      aria-expanded={showDropdown}
                      aria-controls="navbar-search-results"
                      className="w-full h-9 pl-9.5 pr-8 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#00478f]/25 focus:border-[#00478f] transition-all duration-200"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        aria-label="Hapus kata kunci pencarian"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </form>

                <AnimatePresence>
                  {showDropdown && (
                    <motion.div
                      id="navbar-search-results"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden z-50"
                    >
                      <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-700 truncate">
                          Hasil untuk &ldquo;{trimmedQuery}&rdquo;
                        </span>
                        <span className="font-extrabold text-[#00478f] shrink-0 ml-2">
                          {matchedResults.length} program
                        </span>
                      </div>

                      {displayedResults.length > 0 ? (
                        <>
                          <ul role="listbox" aria-label="Hasil pencarian beasiswa" className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                            {displayedResults.map((item, idx) => {
                              const isHighlighted = idx === highlightedIdx;
                              const title = item.nama_beasiswa || item.judul;
                              const provider =
                                item.nama_penyelenggara ||
                                item.nama_penyedia ||
                                item.penyedia_nama ||
                                'Mitra POLINELA';
                              const category = item.nama_kategori || item.kategori_nama || '';

                              return (
                                <li key={item.id} role="option" aria-selected={isHighlighted}>
                                  <button
                                    type="button"
                                    onClick={() => handleSelectScholarship(item.id)}
                                    onMouseEnter={() => setHighlightedIdx(idx)}
                                    className={cn(
                                      'w-full px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors',
                                      isHighlighted ? 'bg-blue-50/90' : 'bg-white hover:bg-slate-50'
                                    )}
                                  >
                                    <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
                                      <img
                                        src={getScholarshipLogoSrc(item)}
                                        alt=""
                                        width="28"
                                        height="28"
                                        className="max-h-full max-w-full object-contain"
                                      />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="text-xs font-bold text-slate-900 truncate">
                                        {title}
                                      </p>
                                      <p className="text-[11px] text-slate-600 truncate mt-0.5">
                                        {provider}
                                        {category ? ` • ${category}` : ''}
                                      </p>
                                    </div>
                                    {getStatusBadge(item)}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>

                          <div className="p-2 bg-slate-50 border-t border-slate-200">
                            <button
                              type="button"
                              onClick={handleSearchSubmit}
                              className="w-full py-1.5 px-3 rounded-lg bg-[#00478f] hover:bg-[#003366] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <span>Lihat {matchedResults.length} hasil di Daftar Beasiswa</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="px-4 py-5 text-center space-y-2">
                          <p className="text-xs font-semibold text-slate-700">
                            Tidak ditemukan beasiswa untuk kata kunci &ldquo;{trimmedQuery}&rdquo;.
                          </p>
                          <button
                            type="button"
                            onClick={handleClearSearch}
                            className="text-[11px] font-bold text-[#00478f] hover:underline"
                          >
                            Hapus pencarian
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              {!isMobile && (
                <div className="flex items-center gap-1">
                  {navLinks.map((link) => {
                    const active = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'px-3.5 py-2 text-xs font-bold rounded-lg transition-all duration-200 active:scale-[0.98]',
                          active
                            ? 'text-[#00478f] bg-blue-50/90 border border-[#00478f]/40'
                            : 'text-slate-700 hover:text-[#00478f] hover:bg-slate-100 border border-transparent'
                        )}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              )}

              {isMobile && (
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="inline-flex items-center gap-1.5 min-h-11 min-w-11 justify-center px-2.5 rounded-lg text-slate-700 hover:text-[#00478f] hover:bg-slate-100 border border-slate-200 transition-colors"
                  aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                  aria-expanded={isMobileMenuOpen}
                  aria-controls="mobile-nav-panel"
                >
                  {isMobileMenuOpen ? (
                    <X className="h-4.5 w-4.5" aria-hidden="true" />
                  ) : (
                    <Menu className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                  <span className="text-xs font-bold">Menu</span>
                </button>
              )}
            </div>
          </div>
        </motion.nav>

        <AnimatePresence>
          {isMobile && isMobileMenuOpen && (
            <motion.div
              id="mobile-nav-panel"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2.5 mx-auto max-w-7xl rounded-2xl bg-white border border-slate-200 shadow-lg overflow-hidden"
            >
              <div className="px-4 py-4 space-y-3">
                <form onSubmit={handleSearchSubmit} role="search" className="space-y-2">
                  <div className="relative">
                    <label htmlFor="mobile-navbar-search" className="sr-only">
                      Cari beasiswa
                    </label>
                    <Search
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
                    />
                    <input
                      id="mobile-navbar-search"
                      type="text"
                      autoComplete="off"
                      value={searchQuery}
                      onChange={(e) => handleInputChange(e.target.value)}
                      placeholder="Cari beasiswa..."
                      className="w-full h-11 pl-10 pr-9 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#00478f]/25 focus:border-[#00478f] transition-all"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        aria-label="Hapus kata kunci pencarian"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-slate-800"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {trimmedQuery && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 divide-y divide-slate-200 max-h-56 overflow-y-auto">
                      {displayedResults.length > 0 ? (
                        displayedResults.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectScholarship(item.id)}
                            className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-white transition-colors"
                          >
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {item.nama_beasiswa || item.judul}
                            </span>
                            {getStatusBadge(item)}
                          </button>
                        ))
                      ) : (
                        <p className="px-3 py-2.5 text-xs text-slate-600 text-center">
                          Tidak ada beasiswa untuk &ldquo;{trimmedQuery}&rdquo;.
                        </p>
                      )}
                    </div>
                  )}
                </form>

                <div className="space-y-1.5">
                  {navLinks.map((link) => {
                    const active = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center min-h-11 px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all border',
                          active
                            ? 'text-[#00478f] bg-blue-50 border-[#00478f]/40 shadow-2xs'
                            : 'text-slate-700 border-transparent hover:text-[#00478f] hover:bg-slate-50'
                        )}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
