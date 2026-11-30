import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export function resetWindowScrollInstant() {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  const prevBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  root.scrollTop = 0;
  document.body.scrollTop = 0;
  requestAnimationFrame(() => {
    root.style.scrollBehavior = prevBehavior;
  });
}

export function getScholarshipLogoSrc(scholarship) {
  const title = (scholarship?.nama_beasiswa || scholarship?.judul || '').toLowerCase();
  const slug = (scholarship?.slug || '').toLowerCase();
  const key = `${title} ${slug}`;

  if (key.includes('kip')) return '/images/logos/kip-k.png';
  if (key.includes('adik')) return '/images/logos/adik.png';
  if (key.includes('unggulan')) return '/images/logos/unggulan.png';
  if (key.includes('kjmu')) return '/images/logos/kjmu.svg';
  if (key.includes('bank indonesia') || key.includes('genbi')) return '/images/logos/bi.svg';
  if (key.includes('kse') || key.includes('salemba')) return '/images/logos/kse.png';
  if (key.includes('bidiksiba') || key.includes('bukit asam')) return '/images/logos/bidiksiba.png';
  if (key.includes('ldc') || key.includes('dreyfus')) return '/images/logos/ldc.svg';
  return '/images/polinela-logo.png';
}

export function matchesScholarshipSearch(scholarship, rawQuery) {
  if (!rawQuery || !rawQuery.trim()) return true;
  const qNorm = rawQuery.toLowerCase().trim();

  const catName = (scholarship?.nama_kategori || scholarship?.kategori_nama || '').toLowerCase();
  if (qNorm === 'pemerintah' && catName.includes('non')) {
    return false;
  }

  const tokens = qNorm.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const regStatus =
    scholarship?.status_pendaftaran || (scholarship?.status === 'active' ? 'dibuka' : 'ditutup');
  const statusWords =
    regStatus === 'dibuka'
      ? 'dibuka buka aktif'
      : regStatus === 'belum_dibuka'
      ? 'segera belum dibuka'
      : 'ditutup tutup berakhir';

  const primaryText = [
    scholarship?.nama_beasiswa,
    scholarship?.judul,
    scholarship?.slug,
    scholarship?.nama_kategori,
    scholarship?.kategori_nama,
    scholarship?.nama_penyelenggara,
    scholarship?.nama_penyedia,
    scholarship?.penyedia_nama,
    (scholarship?.nama_beasiswa || scholarship?.judul || '').toLowerCase().includes('bank indonesia')
      ? 'bi genbi'
      : '',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const secondaryText = [
    scholarship?.ringkasan,
    scholarship?.deskripsi,
    scholarship?.dokumen_persyaratan,
    statusWords,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const primaryWords = primaryText.split(/[^a-z0-9]+/).filter(Boolean);
  const secondaryWords = secondaryText.split(/[^a-z0-9]+/).filter(Boolean);

  return tokens.every((token) => {
    if (token.length <= 3) {
      return (
        primaryWords.some((w) => w.startsWith(token)) ||
        secondaryWords.some((w) => w === token)
      );
    }
    return primaryText.includes(token) || secondaryText.includes(token);
  });
}
