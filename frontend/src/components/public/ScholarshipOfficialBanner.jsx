export default function ScholarshipOfficialBanner({ scholarship, className = 'w-full h-full' }) {
  const title = (scholarship?.nama_beasiswa || scholarship?.judul || '').toLowerCase();
  const slug = (scholarship?.slug || '').toLowerCase();
  const key = `${title} ${slug}`;

  let logoSrc = '/images/polinela-logo.png';
  let logoAlt = 'Logo Resmi Beasiswa POLINELA';
  let orgLabel = 'Politeknik Negeri Lampung';
  let imgHeightClass = 'max-h-20 sm:max-h-22';

  if (key.includes('kip')) {
    logoSrc = '/images/logos/kip-k.png';
    logoAlt = 'Logo Resmi KIP Kuliah Kemdiktisaintek';
    orgLabel = 'Kemdiktisaintek RI';
    imgHeightClass = 'max-h-24 sm:max-h-26';
  } else if (key.includes('adik')) {
    logoSrc = '/images/logos/adik.png';
    logoAlt = 'Logo Resmi Beasiswa ADiK Kemdiktisaintek';
    orgLabel = 'Afirmasi Pendidikan Tinggi • Kemdiktisaintek';
    imgHeightClass = 'max-h-20 sm:max-h-22';
  } else if (key.includes('unggulan')) {
    logoSrc = '/images/logos/unggulan.png';
    logoAlt = 'Logo Resmi Beasiswa Unggulan';
    orgLabel = 'Beasiswa Unggulan • Kemendikdasmen';
    imgHeightClass = 'max-h-18 sm:max-h-20';
  } else if (key.includes('kjmu')) {
    logoSrc = '/images/logos/kjmu.svg';
    logoAlt = 'Lambang Resmi Provinsi DKI Jakarta (KJMU)';
    orgLabel = 'Pemprov DKI Jakarta • P4OP KJMU';
    imgHeightClass = 'max-h-20 sm:max-h-22';
  } else if (key.includes('bank indonesia') || key.includes('genbi')) {
    logoSrc = '/images/logos/bi.svg';
    logoAlt = 'Logo Resmi Bank Indonesia';
    orgLabel = 'Bank Sentral Republik Indonesia';
    imgHeightClass = 'max-h-14 sm:max-h-16';
  } else if (key.includes('kse') || key.includes('salemba')) {
    logoSrc = '/images/logos/kse.png';
    logoAlt = 'Logo Resmi Karya Salemba Empat (KSE Polinela)';
    orgLabel = 'Yayasan Karya Salemba Empat';
    imgHeightClass = 'max-h-20 sm:max-h-22';
  } else if (key.includes('bidiksiba') || key.includes('bukit asam')) {
    logoSrc = '/images/logos/bidiksiba.png';
    logoAlt = 'Logo Resmi PT Bukit Asam Tbk (BIDIKSIBA)';
    orgLabel = 'PT Bukit Asam Tbk • BIDIKSIBA';
    imgHeightClass = 'max-h-16 sm:max-h-18';
  } else if (key.includes('ldc') || key.includes('dreyfus')) {
    logoSrc = '/images/logos/ldc.svg';
    logoAlt = 'Logo Resmi Louis Dreyfus Company (LDC)';
    orgLabel = 'Louis Dreyfus Company';
    imgHeightClass = 'max-h-14 sm:max-h-16';
  }

  return (
    <div
      className={`relative overflow-hidden select-none bg-gradient-to-b from-slate-100/80 via-white to-blue-50/40 border-b border-slate-200/80 flex items-center justify-center p-4 ${className}`}
    >
      <div className="w-full h-full rounded-xl bg-white/85 border border-white/95 shadow-[0_4px_16px_-4px_rgba(0,43,92,0.06),inset_0_1px_1px_rgba(255,255,255,1)] flex flex-col items-center justify-center px-5 py-3">
        <img
          src={logoSrc}
          alt={logoAlt}
          width="140"
          height="80"
          className={`${imgHeightClass} max-w-[82%] w-auto object-contain transition-transform duration-300 group-hover:scale-105`}
          loading="lazy"
        />
        <span className="mt-1.5 text-[10px] font-bold text-slate-600 tracking-wider uppercase truncate max-w-full">
          {orgLabel}
        </span>
      </div>
    </div>
  );
}
