import React, { useEffect } from 'react';
import { X, Download } from 'lucide-react';

export function ImageLightbox({ open, onClose, imageUrl, title = 'Proof Image', subtitle = '' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || !imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-navy-950/90 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="mb-3 flex w-full max-w-4xl items-center justify-between gap-4 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="font-display text-sm sm:text-base font-bold truncate">{title}</p>
          {subtitle && <p className="text-xs text-slate-300 truncate">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={imageUrl}
            download={title.replace(/\s+/g, '-').toLowerCase()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Close image preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className="flex max-h-[82vh] w-full max-w-4xl items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-2 shadow-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageUrl}
          alt={title}
          className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain"
        />
      </div>
    </div>
  );
}
