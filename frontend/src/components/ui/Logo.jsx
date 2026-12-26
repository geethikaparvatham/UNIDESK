import React from 'react';

export function Logo({ variant = 'light', compact = false, className = '' }) {
  const isDarkSurface = variant === 'dark';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width="44"
        height="44"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="unideskBrandGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect
          width="40"
          height="40"
          rx="11"
          fill={isDarkSurface ? '#1E3A8A' : 'url(#unideskBrandGrad)'}
        />
        <rect
          x="0.75"
          y="0.75"
          width="38.5"
          height="38.5"
          rx="10.25"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.5"
        />
        {/* Academic Mortarboard */}
        <path
          d="M9 17L20 10.8L31 17L20 23.2L9 17Z"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M13.5 19.6V24.6C13.5 26.2 16.4 28 20 28C23.6 28 26.5 26.2 26.5 24.6V19.6"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Support / Resolution Check Badge */}
        <circle
          cx="30"
          cy="26.5"
          r="5.2"
          fill="#FFFFFF"
          stroke="#4F46E5"
          strokeWidth="1.5"
        />
        <path
          d="M27.7 26.6L29.25 28.15L32.3 25.1"
          stroke="#2563EB"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display text-[28px] font-extrabold tracking-tight ${
              isDarkSurface ? 'text-white' : 'text-[#111827]'
            }`}
          >
            Uni
            <span
              className={
                isDarkSurface
                  ? 'text-indigo-300'
                  : 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] bg-clip-text text-transparent'
              }
            >
              Desk
            </span>
          </span>
          <span
            className={`text-[13px] font-bold tracking-[0.08em] uppercase mt-1 ${
              isDarkSurface ? 'text-slate-300' : 'text-[#4F46E5]'
            }`}
          >
            Complaint Portal
          </span>
        </div>
      )}
    </div>
  );
}
