import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, User, ExternalLink, Megaphone, X, Eye } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import ScrollFloat from '@/components/ui/ScrollFloat';

export default function AnnouncementSidebar({ announcements = [], loading = false }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!selectedItem) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem]);

  const formatShortDate = (dateStr) => {
    if (!dateStr) return 'Terbaru';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Terbaru';
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  };

  return (
    <>
      <ScrollFloat as="aside" delay={0.14} yOffset={28}>
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-5 sm:p-6 text-slate-900">
          <div className="border-b-2 border-[#00478f] mb-6 flex items-end justify-between">
            <div className="inline-flex items-center gap-2 bg-[#00478f] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider px-4 py-2">
              <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PENGUMUMAN</span>
            </div>
            {announcements.length > 0 && (
              <span className="text-[11px] font-bold text-slate-600 pb-1.5">
                {announcements.length} Info
              </span>
            )}
          </div>

          {loading ? (
            <div className="space-y-6" role="status" aria-live="polite">
              <span className="sr-only">Memuat daftar pengumuman terbaru...</span>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="space-y-2.5 animate-pulse pb-5 border-b border-slate-100 last:border-0 last:pb-0"
                >
                  <div className="h-5 w-24 bg-slate-100 rounded" />
                  <div className="h-5 w-full bg-slate-100 rounded" />
                  <div className="h-3.5 w-40 bg-slate-100 rounded" />
                  <div className="h-12 w-full bg-slate-100 rounded" />
                </div>
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-600">
              Belum ada pengumuman aktif saat ini. Pantau kembali halaman ini menjelang periode pembukaan beasiswa.
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 space-y-2">
              {announcements.map((item, idx) => {
                const displayDate = formatShortDate(item.mulai_tayang || item.dibuat_pada);
                const authorName = item.pembuat_nama || 'Humas POLINELA';

                return (
                  <ScrollFloat
                    key={item.id}
                    delay={Math.min(idx * 0.06, 0.24)}
                    yOffset={22}
                  >
                    <article
                      role="button"
                      tabIndex={0}
                      aria-label={`Baca detail pengumuman: ${item.judul}`}
                      onClick={() => setSelectedItem(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedItem(item);
                        }
                      }}
                      className="announcement-item-interactive p-3 -mx-2 group select-none"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-block bg-[#15803d] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-xs tracking-wide">
                          Pengumuman
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 group-hover:text-[#00478f] group-hover:translate-x-0.5 transition-all">
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Baca Detail</span>
                        </span>
                      </div>

                      <h3 className="text-base sm:text-[17px] font-bold text-slate-900 leading-snug mb-2">
                        <span className="announcement-title-underline">{item.judul}</span>
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-medium mb-2.5">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                          <span>{displayDate}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                          <span>{authorName}</span>
                        </span>
                      </div>

                      {item.isi_pengumuman && (
                        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                          {item.isi_pengumuman}
                        </p>
                      )}

                      {item.url_tujuan && (
                        <a
                          href={item.url_tujuan}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 mt-2.5 text-xs font-bold text-[#00478f] hover:underline"
                        >
                          <span>Buka Tautan Terkait</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </article>
                  </ScrollFloat>
                );
              })}
            </div>
          )}
        </div>
      </ScrollFloat>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedItem && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="announcement-modal-title"
                onClick={() => setSelectedItem(null)}
                className="fixed inset-0 z-[99999] isolate flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
              >
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900"
                >
                  <div className="bg-[#002b5c] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#00478f]">
                    <div className="flex items-center gap-2">
                      <span className="inline-block bg-[#15803d] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-xs uppercase tracking-wider">
                        Pengumuman Resmi
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedItem(null)}
                      className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/15 transition-colors"
                      aria-label="Tutup dialog pengumuman"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="p-6 space-y-4">
                    <h3
                      id="announcement-modal-title"
                      className="text-lg sm:text-xl font-black text-slate-900 leading-snug"
                    >
                      {selectedItem.judul}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-semibold pb-3 border-b border-slate-100">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#00478f]" aria-hidden="true" />
                        <span>
                          {formatShortDate(selectedItem.mulai_tayang || selectedItem.dibuat_pada)}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[#00478f]" aria-hidden="true" />
                        <span>{selectedItem.pembuat_nama || 'Humas POLINELA'}</span>
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {selectedItem.isi_pengumuman}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(null)}
                        className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        Tutup
                      </button>
                      {selectedItem.url_tujuan && (
                        <a
                          href={selectedItem.url_tujuan}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00478f] hover:bg-[#003366] text-white text-xs font-bold shadow-xs transition-colors"
                        >
                          <span>Kunjungi Tautan Resmi</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
