import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, Clock } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { Modal } from '../ui/Modal.jsx';

export function PublicFooter() {
  const { settings } = useData();
  const location = useLocation();
  const navigate = useNavigate();
  const [policyModal, setPolicyModal] = useState(null); // 'privacy' | 'terms' | null

  const handleAnchor = (hash) => {
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    } else {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer
      className="w-full bg-[#0F172A] text-slate-300"
      style={{ borderTop: '4px solid #4F46E5' }}
    >
      <div className="portal-container py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* UniDesk Branding & About */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                <img
                  src="/images/aurora-emblem.jpg"
                  alt={`${settings.universityName} Emblem`}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="leading-tight">
                <p className="font-display text-[26px] font-extrabold text-white">
                  Uni<span className="text-[#818CF8]">Desk</span>
                </p>
                <p className="text-[14px] font-semibold text-slate-200 mt-0.5">
                  {settings.universityName}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#A5B4FC] mt-0.5">
                  University Complaint Portal
                </p>
              </div>
            </div>
            <p className="text-[15px] leading-relaxed text-slate-300">
              UniDesk is a centralized digital platform designed to simplify university complaint
              management for students, faculty, staff, and administration.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-[12px] font-semibold text-indigo-200">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Protected & Confidential Portal
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-[15px] font-bold uppercase tracking-wider text-white mb-5 border-b border-white/15 pb-2.5">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-[15px]">
              {[
                { label: 'Home', hash: '#home' },
                { label: 'About UniDesk', hash: '#about' },
                { label: 'Complaint Categories', hash: '#categories' },
                { label: 'How It Works', hash: '#how-it-works' },
                { label: 'Contact', hash: '#contact' },
              ].map((item) => (
                <li key={item.hash}>
                  <button
                    type="button"
                    onClick={() => handleAnchor(item.hash)}
                    className="text-slate-300 hover:text-white transition-colors text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <Link
                  to="/login?role=student"
                  state={{ from: { pathname: '/student/submit' } }}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Submit a Complaint
                </Link>
              </li>
              <li>
                <Link to="/track" className="text-slate-300 hover:text-white transition-colors">
                  Track Your Complaint
                </Link>
              </li>
            </ul>
          </div>

          {/* Portal Access */}
          <div>
            <h4 className="font-display text-[15px] font-bold uppercase tracking-wider text-white mb-5 border-b border-white/15 pb-2.5">
              Portal Access
            </h4>
            <ul className="space-y-2.5 text-[15px]">
              <li>
                <Link
                  to="/login?role=student"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Student Login
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Student Registration
                </Link>
              </li>
              <li>
                <Link
                  to="/staff-login"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Staff Login
                </Link>
              </li>
              <li>
                <Link
                  to="/login?role=admin"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Admin Login
                </Link>
              </li>
              <li>
                <Link
                  to="/forgot-password"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Forgot Password
                </Link>
              </li>
            </ul>
          </div>

          {/* University & Contact Information */}
          <div>
            <h4 className="font-display text-[15px] font-bold uppercase tracking-wider text-white mb-5 border-b border-white/15 pb-2.5">
              Contact Information
            </h4>
            <ul className="space-y-3.5 text-[15px] leading-relaxed text-slate-300">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#818CF8] shrink-0 mt-0.5" />
                <span>
                  {settings.universityName}
                  <br />
                  {settings.officeLocation}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-[#818CF8] shrink-0" />
                <a href={`mailto:${settings.supportEmail}`} className="hover:text-white">
                  {settings.supportEmail}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-[#818CF8] shrink-0" />
                <span>{settings.supportPhone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-[#818CF8] shrink-0" />
                <span>Mon – Sat: 9:20 AM – 4:40 PM</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-slate-400">
          <p>Copyright © 2026 UniDesk · {settings.universityName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setPolicyModal('privacy')}
              className="text-slate-300 hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal('terms')}
              className="text-slate-300 hover:text-white transition-colors"
            >
              Terms and Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Privacy Policy / Terms & Conditions Modal */}
      <Modal
        open={Boolean(policyModal)}
        onClose={() => setPolicyModal(null)}
        title={policyModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
        subtitle={
          policyModal === 'privacy'
            ? 'How UniDesk protects your account and complaint privacy.'
            : 'Usage guidelines for the UniDesk University Complaint Portal.'
        }
        maxWidth="max-w-lg"
        footer={
          <button
            type="button"
            onClick={() => setPolicyModal(null)}
            className="btn-primary"
          >
            Close
          </button>
        }
      >
        {policyModal === 'privacy' ? (
          <div className="space-y-3.5 text-[15px] leading-relaxed text-[#475569]">
            <p>
              <strong className="text-[#111827]">Submitter Confidentiality:</strong> Your name,
              Registration ID, email, and contact number are hidden from Admin and Staff complaint
              views inside the application.
            </p>
            <p>
              <strong className="text-[#111827]">Account Security:</strong> Account passwords are
              securely hashed before storage and are never exposed in application responses.
            </p>
            <p>
              <strong className="text-[#111827]">Tracking Ownership:</strong> Only the original
              complaint submitter can access and track their own complaints after signing in.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5 text-[15px] leading-relaxed text-[#475569]">
            <p>
              <strong className="text-[#111827]">Authorized Access:</strong> Students may register
              publicly using their university details. Staff and Admin accounts are provisioned
              solely through authorized university setup.
            </p>
            <p>
              <strong className="text-[#111827]">Accurate Reporting:</strong> Please submit clear,
              factual details and relevant supporting attachments when raising academic or
              non-academic complaints.
            </p>
            <p>
              <strong className="text-[#111827]">Emergency Assistance:</strong> For urgent campus
              safety or medical emergencies, contact the Complaint Helpdesk directly at{' '}
              <strong className="text-[#111827]">{settings.supportPhone}</strong>.
            </p>
          </div>
        )}
      </Modal>
    </footer>
  );
}
