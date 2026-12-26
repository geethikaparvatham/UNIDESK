import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { Logo } from '../../components/ui/Logo.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <Link to="/" className="mb-8">
        <Logo variant="light" />
      </Link>
      <div className="surface-card max-w-md w-full p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-800 border border-navy-100 mb-5">
          <Compass className="h-7 w-7" />
        </div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-teal-700">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          The UniDesk page you’re looking for doesn’t exist or may have moved.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link to="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link to="/track" className="btn-secondary">
            Track Complaint
          </Link>
        </div>
      </div>
    </div>
  );
}
