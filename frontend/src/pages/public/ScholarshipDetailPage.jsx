import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Building2,
  BookOpen,
  Award,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { getScholarshipById, getRequirementsByScholarshipId } from '@/services/api';
import { formatDate, cn } from '@/lib/utils';
import AnimatedBackground from '@/components/public/AnimatedBackground';
import ScholarshipOfficialBanner from '@/components/public/ScholarshipOfficialBanner';
import ScrollFloat from '@/components/ui/ScrollFloat';

export default function ScholarshipDetailPage() {
  const { id } = useParams();
  const [scholarship, setScholarship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: 'instant' });

    const loadDetail = async () => {
      if (active) {
        await Promise.resolve();
      }
      try {
        if (active) {
          setLoading(true);
          setError(null);
        }
        const data = await getScholarshipById(id);

        let reqList = [];
        try {
          const reqData = await getRequirementsByScholarshipId(id);
          reqList = Array.isArray(reqData) ? reqData : reqData ? [reqData] : [];
        } catch (reqErr) {
          console.warn('Persyaratan tidak ditemukan untuk beasiswa ini', reqErr);
        }

        if (!active) return;

        if (data) {
          const combinedReqs =
            data.persyaratan && data.persyaratan.length > 0 ? data.persyaratan : reqList;

          setScholarship({
            ...data,
            persyaratan: combinedReqs,
          });
        } else {
          setScholarship(null);
        }
      } catch (err) {
        console.error('Gagal mengambil detail beasiswa:', err);
        if (!active) return;
        if (err?.response?.status === 404) {
          setScholarship(null);
        } else {
          setError('Gagal memuat rincian program beasiswa. Periksa koneksi Anda lalu coba lagi.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetail();
    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="py-24 flex justify-center items-center min-h-[60vh] bg-slate-50"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-600">Memuat rincian program beasiswa...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="py-24 text-center max-w-md mx-auto px-4 bg-slate-50">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Gagal Memuat Rincian Beasiswa</h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-2">{error}</p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="px-4 py-2 rounded-xl bg-[#00478f] text-white text-xs font-bold hover:bg-[#003366] transition-colors"
          >
            Coba Lagi
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!scholarship) {
    return (
      <div className="py-24 text-center max-w-md mx-auto px-4 bg-slate-50">
        <h1 className="text-xl font-bold text-slate-900">Program Beasiswa Tidak Ditemukan</h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-2">
          Program beasiswa ini belum diterbitkan atau tautan yang Anda buka sudah tidak berlaku.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00478f] text-white text-xs font-bold hover:bg-[#003366] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    );
  }

  const regStatus =
    scholarship.status_pendaftaran || (scholarship.status === 'active' ? 'dibuka' : 'ditutup');

  const rawDeskripsi = scholarship.deskripsi || '';
  const [mainDescription, rawStepsSection] = rawDeskripsi.includes('CARA DAFTAR:')
    ? rawDeskripsi.split('CARA DAFTAR:')
    : [rawDeskripsi, ''];

  const registrationSteps = rawStepsSection
    ? rawStepsSection
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => /^\d+\.\s+/.test(line))
      .map((line) => line.replace(/^\d+\.\s+/, '').trim())
    : [];

  const allReqs = scholarship.persyaratan || [];
  const hasCategorizedReqs = allReqs.some(
    (r) =>
      (r.nama_persyaratan || '').startsWith('Persyaratan Umum:') ||
      (r.nama_persyaratan || '').startsWith('Dokumen ')
  );

  const generalReqs = hasCategorizedReqs
    ? allReqs
      .filter((r) => !(r.nama_persyaratan || '').startsWith('Dokumen '))
      .map((r) => ({
        ...r,
        cleanText: (r.nama_persyaratan || '').replace(/^Persyaratan Umum:\s*/i, ''),
      }))
    : allReqs.map((r) => ({ ...r, cleanText: r.nama_persyaratan }));

  const documentReqs = hasCategorizedReqs
    ? allReqs
      .filter((r) => (r.nama_persyaratan || '').startsWith('Dokumen '))
      .map((r) => ({
        ...r,
        cleanText: (r.nama_persyaratan || '').replace(
          /^Dokumen\s+(Wajib|Pendukung|Lanjutan|Seleksi Internal):\s*/i,
          ''
        ),
      }))
    : [];

  return (
    <div className="relative pt-18 pb-12 sm:pt-22 sm:pb-16 min-h-screen bg-slate-50 text-slate-900">
      <AnimatedBackground />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        <ScrollFloat delay={0} yOffset={18}>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              title="Kembali ke Beranda"
              aria-label="Kembali ke Beranda"
              className="group flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 hover:border-[#00478f] hover:bg-[#00478f] text-slate-700 hover:text-white shadow-2xs transition-all duration-200 shrink-0"
            >
              <ArrowLeft
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              />
            </Link>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-slate-600 font-medium overflow-x-auto py-1"
            >
              <Link to="/" className="hover:text-[#00478f] transition-colors shrink-0">
                Beranda
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              <Link to="/#scholarships" className="hover:text-[#00478f] transition-colors shrink-0">
                Beasiswa
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              <span className="text-slate-900 font-bold truncate max-w-xs sm:max-w-md">
                {scholarship.nama_beasiswa || scholarship.judul}
              </span>
            </nav>
          </div>
        </ScrollFloat>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            <ScrollFloat delay={0.05} yOffset={26}>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                <div className="h-48 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center relative">
                  {scholarship.gambar || scholarship.url_gambar ? (
                    <img
                      src={scholarship.gambar || scholarship.url_gambar}
                      alt={scholarship.nama_beasiswa || scholarship.judul}
                      width="480"
                      height="192"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ScholarshipOfficialBanner scholarship={scholarship} className="w-full h-full" />
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">Status Pendaftaran:</span>
                  {regStatus === 'dibuka' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-600" />
                      Pendaftaran Dibuka
                    </span>
                  ) : regStatus === 'belum_dibuka' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-600" />
                      Segera Dibuka
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      Pendaftaran Ditutup
                    </span>
                  )}
                </div>
              </div>
            </ScrollFloat>

            <ScrollFloat delay={0.12} yOffset={26}>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
                  Mitra Penyelenggara
                </h2>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#00478f] border border-blue-100 flex items-center justify-center shrink-0">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {scholarship.penyedia_nama ||
                        scholarship.nama_penyelenggara ||
                        'Instansi Penyelenggara'}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">Mitra Resmi POLINELA</p>
                  </div>
                </div>

                {scholarship.url_sumber_resmi && (
                  <a
                    href={scholarship.url_sumber_resmi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#00478f] font-bold hover:underline pt-2 border-t border-slate-100 w-full"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Website Resmi Penyelenggara</span>
                  </a>
                )}
              </div>
            </ScrollFloat>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <ScrollFloat delay={0.08} yOffset={28}>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-4">
                {(scholarship.kategori_nama || scholarship.nama_kategori) && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-blue-50 text-[#00478f] text-xs font-bold uppercase tracking-wider border border-blue-200">
                      {scholarship.kategori_nama || scholarship.nama_kategori}
                    </span>
                  </div>
                )}

                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  {scholarship.nama_beasiswa || scholarship.judul}
                </h1>

                {scholarship.ringkasan && (
                  <p className="text-sm text-slate-700 leading-relaxed font-medium">
                    {scholarship.ringkasan}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-[#00478f] shrink-0" aria-hidden="true" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-600 block">
                        Tanggal Pembukaan
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {formatDate(scholarship.tanggal_buka)}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-rose-600 shrink-0" aria-hidden="true" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-600 block">
                        Batas Akhir (Deadline)
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {formatDate(scholarship.tanggal_tutup)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollFloat>

            <ScrollFloat delay={0.06} yOffset={28}>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#00478f]" aria-hidden="true" />
                  <span>Deskripsi & Ketentuan Program</span>
                </h2>
                <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {mainDescription.trim() || 'Tidak ada deskripsi rinci untuk beasiswa ini.'}
                </div>
              </div>
            </ScrollFloat>

            <ScrollFloat delay={0.06} yOffset={28}>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <Award className="h-4 w-4 text-[#00478f]" aria-hidden="true" />
                    <span>
                      {hasCategorizedReqs ? '1. Persyaratan Umum' : 'Syarat & Ketentuan Beasiswa'}
                    </span>
                  </h2>
                  <span className="text-xs font-bold text-slate-600">
                    {generalReqs.length} Butir
                  </span>
                </div>

                {generalReqs.length > 0 ? (
                  <div className="space-y-2.5">
                    {generalReqs.map((req, idx) => (
                      <ScrollFloat key={req.id || idx} delay={Math.min(idx * 0.04, 0.2)} yOffset={18}>
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-4.5 w-4.5 text-[#00478f] shrink-0 mt-0.5"
                            />
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-slate-900">
                                {req.cleanText}
                              </p>
                              <span className="text-[10px] text-slate-600 uppercase font-bold tracking-wider mt-0.5 block">
                                Jenis: {req.jenis_persyaratan || 'Umum'}
                              </span>
                            </div>
                          </div>

                          <span
                            className={cn(
                              'px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 border',
                              req.wajib
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            )}
                          >
                            {req.wajib ? 'Wajib' : 'Opsional'}
                          </span>
                        </div>
                      </ScrollFloat>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    Belum ada butir persyaratan khusus yang tercatat untuk beasiswa ini. Silakan periksa tautan resmi penyelenggara di bawah.
                  </div>
                )}
              </div>
            </ScrollFloat>

            {documentReqs.length > 0 && (
              <ScrollFloat delay={0.06} yOffset={28}>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-[#00478f]" aria-hidden="true" />
                      <span>2. Dokumen yang Harus Disiapkan</span>
                    </h2>
                    <span className="text-xs font-bold text-slate-600">
                      {documentReqs.length} Dokumen
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {documentReqs.map((req, idx) => (
                      <ScrollFloat key={req.id || idx} delay={Math.min(idx * 0.04, 0.2)} yOffset={18}>
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-4.5 w-4.5 text-[#00478f] shrink-0 mt-0.5"
                            />
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-slate-900">
                                {req.cleanText}
                              </p>
                              <span className="text-[10px] text-slate-600 uppercase font-bold tracking-wider mt-0.5 block">
                                Dokumen Pendaftaran • {req.jenis_persyaratan || 'Administrasi'}
                              </span>
                            </div>
                          </div>

                          <span
                            className={cn(
                              'px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 border',
                              req.wajib
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            )}
                          >
                            {req.wajib ? 'Wajib' : 'Opsional'}
                          </span>
                        </div>
                      </ScrollFloat>
                    ))}
                  </div>
                </div>
              </ScrollFloat>
            )}

            {registrationSteps.length > 0 && (
              <ScrollFloat delay={0.06} yOffset={28}>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#00478f]" aria-hidden="true" />
                      <span>Cara Daftar Beasiswa</span>
                    </h2>
                    <span className="text-xs font-bold text-slate-600">
                      {registrationSteps.length} Langkah
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {registrationSteps.map((stepText, idx) => (
                      <ScrollFloat key={idx} delay={Math.min(idx * 0.04, 0.2)} yOffset={18}>
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-4.5 w-4.5 text-[#00478f] shrink-0 mt-0.5"
                            />
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-slate-900">
                                {stepText}
                              </p>
                              <span className="text-[10px] text-slate-600 uppercase font-bold tracking-wider mt-0.5 block">
                                Tahap Pendaftaran Daring
                              </span>
                            </div>
                          </div>

                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 border bg-blue-50 text-[#00478f] border-blue-200">
                            Langkah {idx + 1}
                          </span>
                        </div>
                      </ScrollFloat>
                    ))}
                  </div>
                </div>
              </ScrollFloat>
            )}

            <ScrollFloat delay={0.06} yOffset={28}>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <ShieldCheck className="h-4 w-4 text-[#15803d] shrink-0" aria-hidden="true" />
                  <span>Pendaftaran diproses secara eksternal pada portal resmi penyelenggara.</span>
                </div>

                {scholarship.url_pendaftaran ? (
                  <a
                    href={scholarship.url_pendaftaran}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#00478f] hover:bg-[#003366] active:scale-[0.99] text-white text-sm font-bold shadow-xs transition-all"
                  >
                    <span>Kunjungi Situs Pendaftaran Resmi</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 rounded-xl bg-slate-100 text-slate-500 text-sm font-bold"
                  >
                    Tautan Pendaftaran Belum Tersedia
                  </button>
                )}
              </div>
            </ScrollFloat>
          </div>
        </div>
      </div>
    </div>
  );
}
