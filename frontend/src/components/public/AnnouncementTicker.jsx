import { useState, useEffect } from 'react';
import { Megaphone, ExternalLink, X, Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { getPublicAnnouncements, getPublicSettings } from '@/services/api';

export default function AnnouncementTicker() {
  const [announcements, setAnnouncements] = useState([]);
  const [settings, setSettings] = useState({});
  const [isDismissed, setIsDismissed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        const [announcementsData, settingsData] = await Promise.all([
          getPublicAnnouncements(),
          getPublicSettings(),
        ]);
        if (isMounted) {
          setAnnouncements(announcementsData || []);
          setSettings(settingsData || {});
        }
      } catch (err) {
        console.error('Failed to load announcements ticker:', err);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const isEnabled = settings.pengumuman_bergerak_aktif !== false;
  if (!isEnabled || announcements.length === 0 || isDismissed) {
    return null;
  }

  const secondsPerItem = 18;
  const marqueeDuration = `${Math.max(22, announcements.length * secondsPerItem)}s`;
  const pausedState = isPaused || prefersReducedMotion;

  const renderMarqueeList = (copyIndex) => (
    <div
      key={copyIndex}
      aria-hidden={copyIndex > 0 ? 'true' : undefined}
      className="flex items-center space-x-12 px-6 shrink-0"
    >
      {announcements.map((item, idx) => (
        <div key={`${copyIndex}-${item.id}-${idx}`} className="inline-flex items-center gap-3 shrink-0">
          <span className="font-bold text-white tracking-wide">{item.judul}</span>
          {item.isi_pengumuman && (
            <>
              <span className="text-white/50 hidden sm:inline">:</span>
              <span className="text-white/90 font-normal hidden sm:inline max-w-md truncate">
                {item.isi_pengumuman}
              </span>
            </>
          )}
          {item.url_tujuan && (
            <a
              href={item.url_tujuan}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={copyIndex > 0 ? -1 : undefined}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 hover:bg-white/30 text-amber-200 text-[11px] font-bold underline transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <span>Info Lengkap</span>
              <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
            </a>
          )}
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-300 ml-6 inline-block" />
        </div>
      ))}
    </div>
  );

  return (
    <div
      className="relative z-40 bg-[#003366] text-white text-xs py-2 shadow-xs border-b border-white/15 overflow-hidden select-none"
      role="region"
      aria-label="Pengumuman Berjalan"
    >
      <div className="flex items-center w-full">
        <div className="flex items-center gap-2 pl-4 pr-3 py-0.5 bg-[#003366] z-20 shrink-0 border-r border-white/15">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#15803d] text-white text-[11px] font-extrabold tracking-wider uppercase shadow-2xs">
            <Megaphone className="h-3 w-3 text-white" aria-hidden="true" />
            <span>Pengumuman</span>
          </span>
        </div>

        <div className="flex-1 overflow-x-auto sm:overflow-hidden relative group">
          <div
            className="flex w-max hover:[animation-play-state:paused]"
            style={{
              animation: prefersReducedMotion
                ? 'none'
                : `footer-scroll-marquee ${marqueeDuration} linear infinite`,
              animationPlayState: pausedState ? 'paused' : 'running',
            }}
          >
            {renderMarqueeList(0)}
            {!prefersReducedMotion && renderMarqueeList(1)}
          </div>
        </div>

        <div className="pr-3.5 pl-2.5 py-0.5 bg-[#003366] z-20 shrink-0 border-l border-white/15 flex items-center gap-1.5">
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="inline-flex items-center justify-center p-1 rounded-md text-white/90 hover:text-white bg-white/10 hover:bg-white/20 transition-colors font-bold text-[11px]"
              title={isPaused ? 'Lanjutkan pengumuman' : 'Jeda pengumuman'}
              aria-label={isPaused ? 'Lanjutkan pengumuman berjalan' : 'Jeda pengumuman berjalan'}
              aria-pressed={isPaused}
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-white/90 hover:text-white bg-white/10 hover:bg-rose-600 transition-colors font-bold text-[11px]"
            title="Tutup pengumuman"
            aria-label="Tutup pengumuman"
          >
            <span className="hidden sm:inline">Tutup</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
