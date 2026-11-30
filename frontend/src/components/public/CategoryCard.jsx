import { cn } from '@/lib/utils';

const CategoryOfficialLogo = ({ name, compact = false }) => {
  const key = (name || '').toLowerCase();
  const sizeClass = compact
    ? 'w-11 h-11 sm:w-12 sm:h-12 object-contain'
    : 'w-14 h-14 sm:w-16 sm:h-16 object-contain';

  if (key.includes('non') || key.includes('swasta') || key.includes('yayasan')) {
    return (
      <div className="grid grid-cols-2 gap-1 w-11 h-11 sm:w-12 sm:h-12 p-0.5 items-center justify-items-center">
        <img
          src="/images/logos/bi.svg"
          alt="Bank Indonesia"
          width="20"
          height="20"
          className="w-5 h-5 object-contain"
        />
        <img
          src="/images/logos/kse.png"
          alt="KSE"
          width="20"
          height="20"
          className="w-5 h-5 object-contain"
        />
        <img
          src="/images/logos/bidiksiba.png"
          alt="PT Bukit Asam"
          width="20"
          height="20"
          className="w-5 h-5 object-contain"
        />
        <img
          src="/images/logos/ldc.svg"
          alt="LDC"
          width="20"
          height="20"
          className="w-5 h-5 object-contain"
        />
      </div>
    );
  }

  if (key.includes('pemerintah')) {
    return (
      <img
        src="/images/logos/tutwuri.svg"
        alt="Lambang Resmi Tut Wuri Handayani"
        width="48"
        height="48"
        className={sizeClass}
      />
    );
  }

  return (
    <img
      src="/images/polinela-logo.png"
      alt="Logo Resmi POLINELA"
      width="48"
      height="48"
      className={sizeClass}
    />
  );
};

export default function CategoryCard({ category, isSelected, onClick, compact = false }) {
  const count =
    category.total_beasiswa !== undefined
      ? category.total_beasiswa
      : category.jumlah_beasiswa || 0;

  const orbSizeClass = compact
    ? 'w-20 h-20 sm:w-22 sm:h-22 p-2'
    : 'w-28 h-28 sm:w-32 sm:h-32 p-2.5';

  return (
    <button
      type="button"
      onClick={() => onClick?.(category)}
      aria-pressed={Boolean(isSelected)}
      className={cn(
        'glass-orb-button group relative flex flex-col items-center text-center w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-[#00478f] focus-visible:outline-offset-4',
        compact ? 'p-1.5' : 'p-2'
      )}
    >
      <div className={cn('relative', compact ? 'mb-2' : 'mb-3.5')}>
        <div
          className={cn(
            'glass-shine-sweep relative overflow-hidden rounded-full flex items-center justify-center transition-all duration-300',
            orbSizeClass,
            isSelected
              ? 'bg-gradient-to-br from-blue-100/95 via-white/90 to-blue-200/80 border-2 border-[#00478f] shadow-[0_14px_30px_-4px_rgba(0,71,143,0.32),inset_0_2px_4px_rgba(255,255,255,1)] ring-4 ring-blue-200/70'
              : 'bg-gradient-to-br from-blue-100/75 via-slate-100/70 to-blue-200/55 group-hover:from-blue-100/95 group-hover:to-blue-200/80 border-[1.5px] border-blue-300/85 group-hover:border-[#00478f] shadow-[0_8px_20px_-4px_rgba(0,51,102,0.16),inset_0_2px_3px_rgba(255,255,255,0.95)] group-hover:shadow-[0_16px_32px_-4px_rgba(0,71,143,0.26)]'
          )}
        >
          <div
            className={cn(
              'w-full h-full rounded-full flex items-center justify-center transition-all duration-300',
              isSelected
                ? 'bg-white border-[1.5px] border-[#00478f]/30 shadow-[inset_0_2px_6px_rgba(0,71,143,0.12)]'
                : 'bg-gradient-to-b from-white via-white/95 to-blue-50/70 border-[1.5px] border-white shadow-[0_4px_10px_rgba(0,51,102,0.12),inset_0_2px_4px_rgba(255,255,255,1)] group-hover:border-blue-200'
            )}
          >
            <div className="glass-orb-logo flex items-center justify-center">
              <CategoryOfficialLogo name={category.nama_kategori} compact={compact} />
            </div>
          </div>
        </div>

        <span
          className={cn(
            'absolute top-0 right-0 z-10 min-w-5 h-5 px-1.5 rounded-full text-[10px] font-extrabold flex items-center justify-center transition-all duration-300 pointer-events-none',
            isSelected
              ? 'bg-[#00478f] text-white border-2 border-white shadow-md scale-105'
              : 'bg-[#00478f] text-white border-2 border-white shadow-xs group-hover:scale-110'
          )}
        >
          {count}
        </span>
      </div>

      <h3
        className={cn(
          'text-xs font-black tracking-tight line-clamp-1 transition-colors',
          isSelected ? 'text-[#00478f]' : 'text-slate-800 group-hover:text-[#00478f]'
        )}
      >
        {category.nama_kategori}
      </h3>
      <p
        className={cn(
          'text-[10px] mt-0.5 font-bold uppercase tracking-wider transition-colors',
          isSelected ? 'text-[#00478f]' : 'text-slate-600 group-hover:text-slate-700'
        )}
      >
        {count} Program
      </p>
    </button>
  );
}
