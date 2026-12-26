import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendDirection = 'up',
  accent = 'navy',
  onClick,
}) {
  const accents = {
    navy: 'bg-navy-50 text-navy-800 border-navy-100',
    teal: 'bg-teal-50 text-teal-700 border-teal-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    sky: 'bg-sky-50 text-sky-700 border-sky-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`surface-card p-5 text-left transition-all duration-150 ${
        onClick ? 'hover:border-slate-300 hover:shadow-card cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-600/20' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] font-bold uppercase tracking-wider text-slate-600">{title}</p>
          <p className="mt-2.5 font-display text-[38px] sm:text-[44px] font-extrabold tracking-tight text-slate-900 tabular-nums leading-none">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              accents[accent] || accents.navy
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3.5 flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
          <span className="text-[15px] text-slate-600 truncate">{subtitle}</span>
          {trend && (
            <span
              className={`inline-flex shrink-0 items-center gap-0.5 text-[14px] font-semibold ${
                trendDirection === 'down' ? 'text-rose-600' : 'text-teal-700'
              }`}
            >
              {trendDirection === 'down' ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowUpRight className="h-3.5 w-3.5" />
              )}
              {trend}
            </span>
          )}
        </div>
      )}
    </Wrapper>
  );
}
