import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, Clock } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';

export function PublicFooter() {
  const { settings } = useData();

  return (
    <footer className="w-full bg-[#0F172A] text-slate-300 border-t-4 border-[#4F46E5]">
      <div className="portal-container py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-[70px] w-[70px] shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                <img
                  src="/images/aurora-emblem.jpg"
                  alt="Aurora Temple of Learning Emblem"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="leading-tight">
                <p className="font-display text-[28px] lg:text-[30px] font-extrabold text-white">
                  Uni<span className="text-[#818CF8]">Desk</span>
                </p>
                <p className="text-[17px] font-medium text-slate-200 mt-0.5">
                  {settings.universityName}
                </p>
                <p className="text-[14px] uppercase tracking-wider text-[#A5B4FC] mt-0.5">
                  Temple of Learning
                </p>
              </div>
            </div>
            <p className="text-[17px] leading-relaxed text-slate-300">
              Your Voice Matters. We Make It Count. Official complaint management and verified
              resolution portal for students, faculty, staff, and administration.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-1.5 text-[14px] font-medium text-indigo-200">
              <ShieldCheck className="h-4 w-4" />
              SGRC & Institutional Compliance
            </div>
          </div>

          <div>
            <h4 className="font-display text-[17px] font-bold uppercase tracking-wider text-white mb-5 border-b border-white/15 pb-2.5">
              Important Links
            </h4>
            <ul className="space-y-3 text-[17px] sm:text-[18px]">
              <li>
                <Link to="/#home" className="text-slate-300 hover:text-white transition-colors">
                  Portal Home
                </Link>
              </li>
              <li>
                <Link to="/#about" className="text-slate-300 hover:text-white transition-colors">
                  About UniDesk
                </Link>
              </li>
              <li>
                <Link
                  to="/login?role=student"
                  state={{ from: { pathname: '/student/submit' } }}
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Lodge Complaint
                </Link>
              </li>
              <li>
                <Link to="/track" className="text-slate-300 hover:text-white transition-colors">
                  Track Complaint Status
                </Link>
              </li>
              <li>
                <Link to="/#faqs" className="text-slate-300 hover:text-white transition-colors">
                  Read FAQs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-[17px] font-bold uppercase tracking-wider text-white mb-5 border-b border-white/15 pb-2.5">
              Portal Access
            </h4>
            <ul className="space-y-3 text-[17px] sm:text-[18px]">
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
                  to="/login?role=student"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  User Login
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
                  to="/#notifications"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Latest Notifications
                </Link>
              </li>
              <li>
                <Link
                  to="/forgot-password"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Password Recovery
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-[17px] font-bold uppercase tracking-wider text-white mb-5 border-b border-white/15 pb-2.5">
              Complaint Management Cell
            </h4>
            <ul className="space-y-4 text-[17px] leading-relaxed text-slate-300">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#818CF8] shrink-0 mt-1" />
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

        <div className="mt-14 pt-7 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[16px] text-slate-400">
          <p>
            © {new Date().getFullYear()} {settings.universityName} · UniDesk Complaint Management
            Online Portal. All rights reserved.
          </p>
          <p>Academic Year {settings.academicYear} · Official Institutional Portal</p>
        </div>
      </div>
    </footer>
  );
}
