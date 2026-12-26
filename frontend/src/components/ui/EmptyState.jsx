import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'There are no items matching your current view or filter criteria.',
  action,
  compact = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-10 px-4' : 'py-16 px-6'
      }`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 border border-slate-200/80 text-slate-400 mb-4">
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </div>
      <h3 className="font-display text-[20px] font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-[16px] text-slate-500 leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
