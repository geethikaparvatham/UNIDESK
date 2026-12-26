import React from 'react';
import { getInitials } from '../../utils/formatters.js';

export function Avatar({ name, color = 'bg-navy-900 text-white', size = 'md', className = '' }) {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-16 w-16 text-lg',
  };

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold tracking-tight select-none ${
        sizes[size] || sizes.md
      } ${color} ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
