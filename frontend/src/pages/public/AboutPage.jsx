import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Globe,
  ClipboardCheck,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import AnimatedBackground from '@/components/public/AnimatedBackground';
import ScrollFloat from '@/components/ui/ScrollFloat';
import { getPublicSettings } from '@/services/api';

export default function AboutPage() {
  const prefersReducedMotion = useReducedMotion();
  const [settings, setSettings] = useState({});
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    getPublicSettings()
      .then((data) => setSettings(data || {}))
      .catch((err) => console.error('Failed to load settings in about page:', err));

    if (prefersReducedMotion) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setSplashDone(true);
    }, 850);

    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  const steps = [
    {
      num: '01',
      title: 'Pilih Kategori Pemerintah atau Non Pemerintah',
      desc: 'Gunakan pemilih kategori atau kolom pencarian di halaman Beranda untuk menyaring beasiswa yang sesuai dengan jenjang studi dan latar belakang Anda.',
    },
    {
      num: '02',
      title: 'Periksa Status dan Tenggat Pendaftaran',
      desc: 'Pantau label status pendaftaran (Dibuka, Segera Dibuka, atau Ditutup) beserta indikator sisa waktu pada kartu program dan papan pengumuman kampus.',
    },
    {
      num: '03',
      title: 'Pelajari Syarat Umum dan Daftar Dokumen Wajib',
      desc: 'Buka halaman detail beasiswa untuk memeriksa kualifikasi IPK, semester, surat keterangan, serta kelengkapan berkas administrasi yang dipersyaratkan.',
    },
    {
      num: '04',
      title: 'Lanjutkan Pendaftaran di Portal Resmi Penyelenggara',
      desc: 'Klik tombol menuju situs pendaftaran resmi milik kementerian, pemerintah daerah, yayasan, atau mitra industri untuk mengunggah berkas secara langsung.',
    },
  ];

  const showSplash = !prefersReducedMotion && !splashDone;
  const isReady = !showSplash;

  return (
    <div className="relative pt-24 pb-14 sm:pt-28 sm:pb-18 min-h-screen bg-slate-50 text-slate-900">
      <AnimatedBackground />

      <AnimatePresence>
        {showSplash && !prefersReducedMotion && (
          <motion.div
            key="about-splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="fixed inset-0 z-50 bg-white/96 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 select-none"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col items-center"
            >
              <div className="relative h-24 w-24 sm:h-28 sm:w-28 mb-4 flex items-center justify-center">
                <img
                  src={settings.url_logo || '/images/polinela-logo.png'}
                  alt=""
                  width="112"
                  height="112"
                  className="h-full w-full object-contain drop-shadow-xs"
                />
              </div>

              <div className="relative text-base sm:text-lg font-black tracking-wider text-[#00478f] uppercase">
                POLITEKNIK NEGERI LAMPUNG
              </div>
              <p className="relative text-xs font-bold tracking-[0.18em] text-slate-600 uppercase mt-1">
                SISTEM INFORMASI BEASISWA
              </p>

              <div className="relative w-44 h-1 bg-slate-200 rounded-full overflow-hidden mt-4">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'left' }}
                  className="h-full w-full bg-[#00478f] rounded-full"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <ScrollFloat as="header" ready={isReady} delay={0} yOffset={24} className="text-center space-y-2 pb-2">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#00478f]">
            Politeknik Negeri Lampung • Kemahasiswaan
          </p>
          <h1 className="text-2xl sm:text-4xl font-black text-[#003366] tracking-tight uppercase pt-0.5">
            Tentang Sistem Informasi Beasiswa
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium max-w-2xl mx-auto">
            Pusat informasi resmi peluang pendanaan studi, beasiswa pemerintah, dan beasiswa mitra industri bagi mahasiswa POLINELA.
          </p>
        </ScrollFloat>

        <ScrollFloat as="section" ready={isReady} delay={0.08} yOffset={28}>
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <div className="border-b-2 border-[#00478f] mb-5">
              <h2 className="inline-flex items-center gap-2 bg-[#00478f] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider px-4 py-2">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>PROFIL SISTEM INFORMASI BEASISWA</span>
              </h2>
            </div>

            <div className="space-y-4 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              <ScrollFloat ready={isReady} delay={0.14} yOffset={18}>
                <p>
                  <strong className="font-bold text-slate-900">
                    Sistem Informasi Beasiswa Politeknik Negeri Lampung
                  </strong>{' '}
                  {settings.tentang_website
                    ? settings.tentang_website
                        .replace(/ScholarHub POLINELA/gi, '')
                        .replace(/^website ini\s+/i, 'adalah portal resmi yang ')
                        .replace(/^adalah\s*/i, 'adalah ')
                    : 'adalah portal informasi terpadu yang dirancang untuk memfasilitasi mahasiswa POLINELA dalam memperoleh informasi valid, akurat, dan mutakhir mengenai berbagai program beasiswa pendidikan tinggi.'}
                </p>
              </ScrollFloat>
              <ScrollFloat ready={isReady} delay={0.2} yOffset={18}>
                <p>
                  Portal ini menghimpun program pendanaan pendidikan dari dua kelompok utama: beasiswa pemerintah (KIP Kuliah, ADiK, Beasiswa Unggulan, dan KJMU) serta beasiswa non-pemerintah dari lembaga negara, yayasan, BUMN, dan mitra industri agribisnis (Bank Indonesia GenBI, Karya Salemba Empat, BIDIKSIBA PT Bukit Asam, dan Louis Dreyfus Company).
                </p>
              </ScrollFloat>
            </div>
          </div>
        </ScrollFloat>

        <section aria-label="Tujuan Portal" className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <ScrollFloat ready={isReady} delay={0.06} yOffset={28} className="h-full">
            <div className="h-full bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between hover:border-[#00478f]/60 hover:-translate-y-0.5 transition-all duration-200">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#00478f] border border-blue-100 mb-4">
                  <Globe className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-2">
                  Pemerataan Akses Informasi
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Memastikan seluruh mahasiswa dari berbagai jurusan dan jenjang (D2, D3, dan Sarjana Terapan) memiliki akses informasi yang setara dan terbuka tanpa perlu membuat akun.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-[#00478f]">
                <CheckCircle2 className="h-4 w-4 text-[#15803d]" aria-hidden="true" />
                <span>Terbuka untuk Seluruh Mahasiswa POLINELA</span>
              </div>
            </div>
          </ScrollFloat>

          <ScrollFloat ready={isReady} delay={0.14} yOffset={28} className="h-full">
            <div className="h-full bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between hover:border-[#00478f]/60 hover:-translate-y-0.5 transition-all duration-200">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#00478f] border border-blue-100 mb-4">
                  <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-2">
                  Kejelasan Matriks Persyaratan
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Rincian persyaratan akademik, administrasi, dan berkas pendukung dicantumkan secara terstruktur agar mahasiswa dapat menyiapkan dokumen jauh sebelum tenggat waktu.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-[#00478f]">
                <CheckCircle2 className="h-4 w-4 text-[#15803d]" aria-hidden="true" />
                <span>Diverifikasi Bagian Kemahasiswaan</span>
              </div>
            </div>
          </ScrollFloat>
        </section>

        <ScrollFloat as="section" ready={isReady} delay={0.06} yOffset={30}>
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <div className="border-b-2 border-[#00478f] mb-6">
              <h2 className="inline-block bg-[#00478f] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider px-4 py-2">
                ALUR MEMANFAATKAN PORTAL
              </h2>
            </div>

            <ol className="space-y-5">
              {steps.map((step, index) => (
                <ScrollFloat
                  as="li"
                  key={step.num}
                  ready={isReady}
                  delay={index * 0.07}
                  yOffset={22}
                  className="flex items-start gap-4 p-4 rounded-xl bg-slate-50/70 border border-slate-200/70"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00478f] text-white text-xs font-black shrink-0 mt-0.5 shadow-2xs"
                  >
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </ScrollFloat>
              ))}
            </ol>
          </div>
        </ScrollFloat>
      </div>
    </div>
  );
}
