import React from 'react';

export function PageHeader({ title, subtitle, badge, actions, className = '' }) {
  return (
    <div
      className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-7 ${className}`}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[34px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#111827] leading-tight">
            {title}
          </h1>
          {badge}
        </div>
        {subtitle && (
          <p className="mt-2 text-[18px] sm:text-[20px] text-[#475569] max-w-4xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
    </div>
  );
}
