import { cn } from '@/lib/utils';

export default function DashboardCard({ title, value, icon: Icon, color = 'primary' }) {
  const colorClasses = {
    primary: {
      bg: 'bg-slate-100 text-[#002b5c] border border-slate-200',
      accent: 'border-l-4 border-l-[#002b5c]',
    },
    secondary: {
      bg: 'bg-blue-50 text-[#00478f] border border-blue-200/80',
      accent: 'border-l-4 border-l-[#00478f]',
    },
    warning: {
      bg: 'bg-amber-50 text-amber-800 border border-amber-200/80',
      accent: 'border-l-4 border-l-amber-500',
    },
    success: {
      bg: 'bg-emerald-50 text-emerald-800 border border-emerald-200/80',
      accent: 'border-l-4 border-l-emerald-700',
    },
  };

  const colors = colorClasses[color] || colorClasses.primary;

  return (
    <div
      className={cn(
        'bg-white rounded-lg border border-slate-200 px-4 py-4 shadow-2xs transition-colors hover:border-slate-300',
        colors.accent
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1 tracking-tight">{value}</p>
        </div>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-md shrink-0', colors.bg)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
