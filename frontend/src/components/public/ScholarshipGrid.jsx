import ScholarshipCard from './ScholarshipCard';
import ScrollFloat from '@/components/ui/ScrollFloat';
import { SearchX } from 'lucide-react';

export default function ScholarshipGrid({ scholarships, columns = 3, onResetFilters }) {
  if (!scholarships || scholarships.length === 0) {
    return (
      <ScrollFloat yOffset={24}>
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 mb-4">
            <SearchX className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Tidak Ada Program Beasiswa yang Cocok
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md">
            Tidak ditemukan program beasiswa yang sesuai dengan kata kunci atau filter kategori saat ini. Silakan ubah kata kunci atau tampilkan kembali seluruh program.
          </p>
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 px-4 py-2 rounded-xl bg-[#00478f] hover:bg-[#003366] text-white text-xs font-bold transition-colors"
            >
              Reset Filter Pencarian
            </button>
          )}
        </div>
      </ScrollFloat>
    );
  }

  const gridColsClass =
    columns === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className={`grid ${gridColsClass} gap-5 sm:gap-6`}>
      {scholarships.map((scholarship, index) => (
        <ScrollFloat
          key={scholarship.id}
          delay={(index % columns) * 0.08}
          yOffset={28}
          className="h-full"
        >
          <ScholarshipCard scholarship={scholarship} index={index} />
        </ScrollFloat>
      ))}
    </div>
  );
}
