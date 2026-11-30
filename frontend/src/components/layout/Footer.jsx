import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Globe, ExternalLink, Lock, Phone } from 'lucide-react';
import { getPublicSettings } from '@/services/api';
import ScrollFloat from '@/components/ui/ScrollFloat';
import { resetWindowScrollInstant } from '@/lib/utils';

export default function Footer() {
  const [settings, setSettings] = useState({});

  useEffect(() => {
    let isMounted = true;
    getPublicSettings()
      .then((data) => {
        if (isMounted) setSettings(data || {});
      })
      .catch((e) => console.error('Failed to load settings in footer:', e));
    return () => {
      isMounted = false;
    };
  }, []);

  const currentYear = new Date().getFullYear();
  const emailKontak = settings.email_kontak || 'humas@polinela.ac.id';

  return (
    <footer className="bg-[#002b5c] text-white border-t-4 border-[#00478f] relative z-20 select-none">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 text-xs sm:text-sm">
        <ScrollFloat delay={0} yOffset={24} className="md:col-span-5 space-y-4">
          <Link to="/" className="inline-flex items-center gap-3.5 group">
            <div className="h-12 w-12 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <img
                src={settings.url_logo || '/images/polinela-logo.png'}
                alt="Logo Politeknik Negeri Lampung"
                width="36"
                height="36"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="text-sm sm:text-base font-black tracking-wide text-white uppercase leading-tight">
                POLITEKNIK NEGERI LAMPUNG
              </div>
              <div className="text-xs font-semibold text-blue-100 mt-0.5">
                Sistem Informasi Beasiswa Mahasiswa
              </div>
            </div>
          </Link>

          <p className="text-xs sm:text-[13px] text-blue-50/90 leading-relaxed max-w-md">
            Portal pusat informasi beasiswa bagi mahasiswa Politeknik Negeri Lampung untuk mengakses kesempatan studi, beasiswa prestasi, bantuan ekonomi, dan jejaring industri.
          </p>
        </ScrollFloat>

        <ScrollFloat delay={0.08} yOffset={24} className="md:col-span-4 space-y-3">
          <div className="border-b border-white/20 pb-2 mb-3">
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
              KONTAK & ALAMAT KAMPUS
            </h2>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-[13px] text-blue-50/95">
            <li className="flex items-start gap-2.5 leading-relaxed">
              <MapPin className="h-4 w-4 text-blue-200 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Jl. Soekarno Hatta No.10, Rajabasa Raya, Kec. Rajabasa, Kota Bandar Lampung, Lampung 35144
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-blue-200 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <div>
                  <span className="text-blue-100">Kerjasama: </span>
                  <a
                    href="mailto:setdir@polinela.ac.id"
                    className="font-semibold text-white hover:underline transition-colors"
                  >
                    setdir@polinela.ac.id
                  </a>
                </div>
                <div>
                  <span className="text-blue-100">Humas: </span>
                  <a
                    href={`mailto:${emailKontak}`}
                    className="font-semibold text-white hover:underline transition-colors"
                  >
                    {emailKontak}
                  </a>
                </div>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="h-4 w-4 text-blue-200 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <div>
                  <span className="text-blue-100">Telepon: </span>
                  <a href="tel:0721703995" className="font-semibold text-white hover:underline">
                    0721-703995
                  </a>
                </div>
                <div>
                  <span className="text-blue-100">Humas: </span>
                  <a
                    href="https://wa.me/6282178933860"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-white hover:underline"
                  >
                    0821-7893-3860
                  </a>
                </div>
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-blue-200 shrink-0" aria-hidden="true" />
              <a
                href="https://polinela.ac.id"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white hover:underline transition-colors"
              >
                polinela.ac.id
              </a>
            </li>
          </ul>
        </ScrollFloat>

        <ScrollFloat delay={0.16} yOffset={24} className="md:col-span-3 space-y-3">
          <div className="border-b border-white/20 pb-2 mb-3">
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
              TAUTAN PENTING
            </h2>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-[13px] text-blue-50/95 font-medium">
            <li>
              <a
                href="https://polinela.ac.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white hover:underline transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-blue-200 shrink-0" aria-hidden="true" />
                <span>Website Resmi Polinela</span>
              </a>
            </li>
            <li>
              <a
                href="https://kip-kuliah.kemdiktisaintek.go.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white hover:underline transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-blue-200 shrink-0" aria-hidden="true" />
                <span>Portal KIP Kuliah Kemdiktisaintek</span>
              </a>
            </li>
            <li>
              <a
                href="https://adik.kemdiktisaintek.go.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white hover:underline transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-blue-200 shrink-0" aria-hidden="true" />
                <span>Portal Beasiswa ADiK Kemdiktisaintek</span>
              </a>
            </li>
            <li>
              <a
                href="https://beasiswaunggulan.kemendikdasmen.go.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white hover:underline transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-blue-200 shrink-0" aria-hidden="true" />
                <span>Portal Beasiswa Unggulan</span>
              </a>
            </li>
            <li>
              <a
                href="https://ksepolinela.or.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white hover:underline transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-blue-200 shrink-0" aria-hidden="true" />
                <span>Portal KSE Polinela</span>
              </a>
            </li>
            <li>
              <Link
                to="/about"
                onClick={resetWindowScrollInstant}
                className="inline-flex items-center gap-2 hover:text-white hover:underline transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-blue-200 shrink-0" aria-hidden="true" />
                <span>Tentang Sistem Informasi Beasiswa</span>
              </Link>
            </li>
          </ul>
        </ScrollFloat>
      </div>

      <div className="bg-[#001f42] border-t border-white/15">
        <ScrollFloat delay={0.05} yOffset={14}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-100">
            <span>© {currentYear} Politeknik Negeri Lampung. Hak Cipta Dilindungi.</span>

            <Link
              to="/login"
              onClick={resetWindowScrollInstant}
              className="inline-flex items-center gap-1.5 text-white hover:underline font-semibold transition-colors"
            >
              <Lock className="h-3.5 w-3.5 text-blue-200" aria-hidden="true" />
              <span>Login Administrator</span>
            </Link>
          </div>
        </ScrollFloat>
      </div>
    </footer>
  );
}
