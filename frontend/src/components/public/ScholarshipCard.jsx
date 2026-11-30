import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import ScholarshipOfficialBanner from '@/components/public/ScholarshipOfficialBanner';

export default function ScholarshipCard({ scholarship }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  const regStatus =
    scholarship.status_pendaftaran || (scholarship.status === 'active' ? 'dibuka' : 'ditutup');
  const imgSrc = scholarship.gambar || scholarship.url_gambar || null;
  const titleText = scholarship.nama_beasiswa || scholarship.judul || 'Program Beasiswa';
  const providerText =
    scholarship.penyedia_nama || scholarship.nama_penyelenggara || 'Mitra Resmi POLINELA';

  const getDeadlineProgress = () => {
    if (!scholarship.tanggal_tutup) {
      return { label: null, percent: 0, barColor: 'bg-slate-300', textColor: 'text-slate-600' };
    }

    if (regStatus === 'ditutup') {
      return {
        label: 'Pendaftaran Berakhir',
        percent: 100,
        barColor: 'bg-slate-300',
        textColor: 'text-slate-600',
      };
    }

    const now = new Date();
    const closeDate = new Date(scholarship.tanggal_tutup);
    if (isNaN(closeDate.getTime())) {
      return { label: null, percent: 0, barColor: 'bg-slate-300', textColor: 'text-slate-600' };
    }

    const diffMs = closeDate - now;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    let percent = 45;
    if (scholarship.tanggal_buka) {
      const openDate = new Date(scholarship.tanggal_buka);
      if (!isNaN(openDate.getTime()) && closeDate > openDate) {
        const totalSpan = closeDate - openDate;
        const elapsed = now - openDate;
        percent = Math.min(96, Math.max(12, Math.round((elapsed / totalSpan) * 100)));
      }
    }

    if (diffDays <= 0) {
      return {
        label: 'Hari Terakhir',
        percent: 95,
        barColor: 'bg-rose-600',
        textColor: 'text-rose-700',
      };
    }

    if (diffDays <= 14) {
      return {
        label: `Sisa ${diffDays} Hari`,
        percent: Math.max(70, percent),
        barColor: 'bg-amber-600',
        textColor: 'text-amber-800',
      };
    }

    if (diffDays <= 45) {
      return {
        label: `Sisa ${diffDays} Hari`,
        percent,
        barColor: 'bg-[#00478f]',
        textColor: 'text-[#00478f]',
      };
    }

    const months = Math.floor(diffDays / 30);
    return {
      label: `Sisa ${months} Bulan`,
      percent: Math.min(35, percent),
      barColor: 'bg-[#00478f]',
      textColor: 'text-[#00478f]',
    };
  };

  const deadlineInfo = getDeadlineProgress();

  const renderBannerStatusPill = () => {
    if (regStatus === 'dibuka') {
      return (
        <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-full shadow-xs border border-emerald-200 text-[11px] font-extrabold text-emerald-800">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-600" />
          <span>Pendaftaran Dibuka</span>
        </span>
      );
    }
    if (regStatus === 'belum_dibuka') {
      return (
        <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-full shadow-xs border border-amber-200 text-[11px] font-extrabold text-amber-800">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-600" />
          <span>Segera Dibuka</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-full shadow-xs border border-slate-200 text-[11px] font-bold text-slate-700">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-slate-500" />
        <span>Pendaftaran Ditutup</span>
      </span>
    );
  };

  const handleCardKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navigate(`/scholarship/${scholarship.id}`);
    }
  };

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`Lihat detail ${titleText}`}
      onClick={() => navigate(`/scholarship/${scholarship.id}`)}
      onKeyDown={handleCardKeyDown}
      className="scholarship-card-interactive group overflow-hidden flex flex-col justify-between h-full bg-white rounded-xl border border-slate-200 shadow-xs select-none"
    >
      <div className="relative h-40 w-full bg-slate-50 overflow-hidden shrink-0">
        {imgSrc && !imgError ? (
          <>
            <img
              src={imgSrc}
              alt={titleText}
              width="480"
              height="160"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-slate-950/10 pointer-events-none" />
          </>
        ) : (
          <ScholarshipOfficialBanner scholarship={scholarship} className="w-full h-full" />
        )}

        <div className="absolute top-3 right-3 z-10">{renderBannerStatusPill()}</div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            <span className="truncate max-w-[190px]">{providerText}</span>
            {(scholarship.kategori_nama || scholarship.nama_kategori) && (
              <>
                <span aria-hidden="true" className="text-slate-400">
                  •
                </span>
                <span className="text-[#00478f] font-extrabold">
                  {scholarship.kategori_nama || scholarship.nama_kategori}
                </span>
              </>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug line-clamp-2 mb-2 group-hover:text-[#00478f] transition-colors">
            {titleText}
          </h3>

          {(scholarship.ringkasan || scholarship.deskripsi) && (
            <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed font-normal">
              {scholarship.ringkasan || scholarship.deskripsi}
            </p>
          )}
        </div>

        <div className="mt-auto pt-3.5 border-t border-slate-100 space-y-3">
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="text-slate-600">
                Tenggat: <strong className="text-slate-800">{formatDate(scholarship.tanggal_tutup)}</strong>
              </span>
              {deadlineInfo.label && (
                <span className={`font-extrabold ${deadlineInfo.textColor}`}>
                  {deadlineInfo.label}
                </span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 group-hover:brightness-110 ${deadlineInfo.barColor}`}
                style={{ width: `${deadlineInfo.percent}%` }}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Link
              to={`/scholarship/${scholarship.id}`}
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              className="card-detail-btn px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#00478f] inline-flex items-center gap-1.5"
            >
              <span>Baca Syarat</span>
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform duration-200"
              />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
