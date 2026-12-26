import React from 'react';

export function StatGridSkeleton({ count = 4 }) {
  return (
    <div
      className={`grid gap-4 sm:grid-cols-2 ${
        count >= 4 ? 'xl:grid-cols-4' : 'lg:grid-cols-3'
      }`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="surface-card p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-2.5 flex-1">
              <div className="h-3 w-24 rounded skeleton" />
              <div className="h-7 w-16 rounded skeleton" />
            </div>
            <div className="h-10 w-10 rounded-xl skeleton" />
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="h-3 w-32 rounded skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="surface-card overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
        <div className="h-9 w-64 rounded-lg skeleton" />
        <div className="flex gap-2">
          <div className="h-9 w-24 rounded-lg skeleton" />
          <div className="h-9 w-24 rounded-lg skeleton" />
        </div>
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center gap-4">
            <div className="h-4 w-28 rounded skeleton" />
            <div className="h-4 flex-1 rounded skeleton" />
            <div className="h-5 w-20 rounded-full skeleton hidden sm:block" />
            <div className="h-5 w-16 rounded-md skeleton hidden md:block" />
            <div className="h-5 w-20 rounded-full skeleton" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton({ height = 'h-72' }) {
  return (
    <div className="surface-card p-5">
      <div className="space-y-2 mb-5">
        <div className="h-4 w-40 rounded skeleton" />
        <div className="h-3 w-56 rounded skeleton" />
      </div>
      <div className={`${height} w-full rounded-xl skeleton`} />
    </div>
  );
}
