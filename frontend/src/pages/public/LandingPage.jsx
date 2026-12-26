import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  HelpCircle,
  ShieldCheck,
  Lock,
  Eye,
  Zap,
  CheckCircle2,
  BellRing,
  BookOpen,
  Building2,
  FilePlus2,
  ClipboardCheck,
  Camera,
  UserCheck,
  ChevronDown,
  MapPin,
  Mail,
  Phone,
  Clock,
  Send,
  Users,
  CalendarClock,
  GraduationCap,
  Home,
  Bus,
  Library,
  Utensils,
  Wrench,
  Sparkles,
  FileText,
  ExternalLink,
  SearchCheck,
} from 'lucide-react';
import { COMPLAINT_STATUSES, FAQ_ITEMS } from '../../data/constants.js';
import { OFFICIAL_NOTICES } from '../../data/mockData.js';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { StatusBadge } from '../../components/ui/Badges.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

const HIGHLIGHTS = [
  {
    title: 'Fast Resolution',
    desc: 'Priority triage and clear departmental ownership keep academic and campus complaints moving quickly.',
    icon: Zap,
  },
  {
    title: '100% Confidential',
    desc: 'Role-scoped privacy protects student identity, attachments, and formal complaint correspondence.',
    icon: Lock,
  },
  {
    title: 'Live Tracking',
    desc: 'Follow every stage in real time using your unique Complaint Tracking ID from any device.',
    icon: Eye,
  },
  {
    title: 'Resolution Verification',
    desc: 'Management uploads mandatory proof photos verified by Admin before any ticket is closed.',
    icon: ShieldCheck,
  },
];

const ACADEMIC_CATS = [
  { name: 'Faculty-Related Issues', desc: 'Teaching quality, evaluation delays, or classroom concerns.', icon: Users },
  { name: 'Examination Issues', desc: 'Hall tickets, seating, schedule clashes, or exam conduct.', icon: ClipboardCheck },
  { name: 'Internal Marks', desc: 'Continuous assessment audits and rubric score discrepancies.', icon: FilePlus2 },
  { name: 'Timetable', desc: 'Lab batch overlaps, lecture room shifts, or schedule errors.', icon: CalendarClock },
  { name: 'Course-Related Issues', desc: 'Elective registration, syllabus completion, or attendance sync.', icon: BookOpen },
  { name: 'Academic Facilities', desc: 'Laboratories, projectors, fume hoods, and instructional AV.', icon: GraduationCap },
];

const NON_ACADEMIC_CATS = [
  { name: 'Hostel', desc: 'Water pressure, Wi-Fi stability, electrical, and room welfare.', icon: Home },
  { name: 'Transport', desc: 'Campus shuttle punctuality, route updates, and parking.', icon: Bus },
  { name: 'Library', desc: 'Reading room hours, journal proxy access, and resources.', icon: Library },
  { name: 'Canteen', desc: 'Hygiene inspections, RO water chillers, and dining queues.', icon: Utensils },
  { name: 'Infrastructure', desc: 'AC chillers, power sockets, structural leaks, and classrooms.', icon: Wrench },
  { name: 'Sanitation & Campus Facilities', desc: 'Washroom upkeep, waste clearance, walkways, and lighting.', icon: Sparkles },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Student Registers & Signs In',
    desc: 'Register with your university Registration ID, Full Name, Gmail ID, and Contact Number.',
  },
  {
    step: '02',
    title: 'Select One Concerned Faculty / Sir',
    desc: 'Choose exactly one concerned faculty member. Your message goes privately only to them.',
  },
  {
    step: '03',
    title: 'Anonymous Delivery',
    desc: 'Your identity is never shown to the faculty member. After submitting, you see “Submission received.”',
  },
  {
    step: '04',
    title: 'Direct Faculty Action',
    desc: 'That faculty reviews and resolves your complaint directly — no admin escalation required.',
  },
];

export function LandingPage() {
  useDocumentTitle('Complaint Management Online Portal');
  const { publicStats, settings } = useData();
  const { isAuthenticated, currentUser, getDashboardPath } = useAuth();
  const { toast } = useToast();

  const [openFaq, setOpenFaq] = useState(0);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [inquiry, setInquiry] = useState({ name: '', email: '', subject: '', message: '' });

  const stats = publicStats;

  // Always prompt sign-in when clicking Lodge Complaint (never jump straight to dashboard)
  const lodgePath = '/login?role=student';
  const lodgeState = { from: { pathname: '/student/submit' } };

  const handleReadFaqs = () => {
    document.querySelector('#faqs')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquirySubmit = (e) => {
    e.preventDefault();
    if (!inquiry.name.trim() || !inquiry.email.trim() || !inquiry.message.trim()) {
      toast.error('Incomplete inquiry', 'Please fill in your name, email, and message.');
      return;
    }
    toast.success(
      'Support message received',
      'Thank you. The Student Complaint Cell will respond within 1 working day.'
    );
    setInquiry({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="w-full bg-white text-[#111827]">
      {/* 1. FULL-WIDTH HERO — 60–64px Desktop H1, 26–28px Tagline, 20–21px Description */}
      <section
        id="home"
        className="relative w-full overflow-hidden border-b border-[#E2E8F8] bg-gradient-to-br from-[#F3F6FF] via-[#F7F5FF] to-[#EBF0FF]"
      >
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#2563EB]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-[420px] w-[420px] rounded-full bg-[#7C3AED]/10 blur-3xl" />

        <div className="portal-container relative py-14 sm:py-20 lg:py-24 xl:py-28">
          <div className="grid gap-10 lg:grid-cols-[1.02fr_1.08fr] lg:gap-14 xl:gap-16 items-center">
            {/* Left Column */}
            <div className="space-y-7">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#C7D2FE] bg-white px-5 py-2.5 text-[15px] sm:text-[16px] font-semibold text-[#3730A3] shadow-sm">
                <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0" />
                {settings.universityName} · Student Complaint Cell
              </div>

              <div className="space-y-4">
                <h1 className="font-display text-[38px] sm:text-[52px] lg:text-[60px] xl:text-[64px] font-extrabold tracking-[-0.025em] text-[#111827] leading-[1.07]">
                  Complaint Management Online Portal
                </h1>
                <p className="font-display text-[23px] sm:text-[26px] lg:text-[28px] font-bold tracking-tight bg-gradient-to-r from-[#2563EB] to-[#7C3AED] bg-clip-text text-transparent">
                  Your Voice Matters. We Make It Count.
                </p>
              </div>

              <p className="text-[18px] sm:text-[19px] lg:text-[21px] leading-relaxed text-[#475569] max-w-3xl">
                Empowering students, faculty, and staff with a transparent, efficient, and
                accountable mechanism for complaint resolution at Aurora Deemed to be University.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row gap-4">
                <Link
                  to={lodgePath}
                  state={lodgeState}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-9 py-4 text-[17px] sm:text-[18px] font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-[#1D4ED8] hover:to-[#6D28D9] active:translate-y-[0.5px]"
                >
                  Lodge Complaint
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <button
                  type="button"
                  onClick={handleReadFaqs}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-9 py-4 text-[17px] sm:text-[18px] font-semibold text-[#1E293B] shadow-sm transition-all hover:border-[#6366F1] hover:bg-[#F5F7FF] hover:text-[#2563EB]"
                >
                  <HelpCircle className="h-5 w-5 text-[#4F46E5]" />
                  Read FAQs
                </button>
              </div>

              <div className="pt-3 grid grid-cols-2 sm:flex sm:flex-wrap gap-x-7 gap-y-3 text-[16px] sm:text-[17px] font-medium text-[#475569]">
                {[
                  'Fast Resolution',
                  '100% Confidential',
                  'Live Tracking',
                  'Verified Closure',
                ].map((label) => (
                  <span key={label} className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-[#2563EB] shrink-0" />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Column: Large Landscape University Campus Photo */}
            <div className="w-full">
              <div className="overflow-hidden rounded-3xl border border-white bg-white p-2.5 sm:p-3 shadow-[0_24px_60px_-15px_rgba(37,99,235,0.22)]">
                <img
                  src="/images/aurora-campus.jpg"
                  alt="Aurora Deemed to be University campus main building"
                  className="w-full h-auto block rounded-2xl object-cover aspect-[16/10]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PORTAL HIGHLIGHTS */}
      <section className="w-full bg-white py-16 sm:py-20 border-b border-slate-100">
        <div className="portal-container">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E2E8F8] bg-white p-7 shadow-[0_4px_20px_-6px_rgba(37,99,235,0.08)] transition-all hover:border-[#C7D2FE] hover:shadow-[0_10px_28px_-8px_rgba(37,99,235,0.14)]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#EEF2FF] to-[#F3E8FF] text-[#4F46E5] mb-5">
                    <Icon className="h-7 w-7" strokeWidth={2} />
                  </div>
                  <h2 className="font-display text-[22px] sm:text-[24px] font-bold text-[#111827] leading-snug">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 text-[17px] sm:text-[18px] leading-relaxed text-[#475569]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. LATEST NOTIFICATIONS & LIVE PORTAL STATISTICS */}
      <section id="notifications" className="w-full bg-white py-16 sm:py-24">
        <div className="portal-container">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr] items-start">
            {/* Official Notice Board */}
            <div className="rounded-2xl border border-[#E2E8F8] bg-white overflow-hidden shadow-[0_4px_20px_-8px_rgba(15,23,42,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F8] bg-[#F8FAFF] px-6 sm:px-7 py-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white shadow-sm">
                    <BellRing className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[42px] font-bold tracking-tight text-[#111827] leading-tight">
                      Latest Notifications
                    </h2>
                    <p className="text-[17px] sm:text-[18px] text-[#475569] mt-0.5">
                      Official updates from the Student Complaint Cell
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#EEF2FF] border border-[#C7D2FE] px-4 py-1.5 text-[14px] font-bold text-[#3730A3]">
                  AY {settings.academicYear}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {OFFICIAL_NOTICES.map((notice) => (
                  <button
                    key={notice.id}
                    type="button"
                    onClick={() => setSelectedNotice(notice)}
                    className="flex w-full items-start justify-between gap-4 px-6 sm:px-7 py-5 text-left transition-colors hover:bg-[#F8FAFF] group"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-md bg-[#EEF2FF] border border-[#C7D2FE] px-2.5 py-0.5 text-[13px] font-bold uppercase tracking-wider text-[#3730A3]">
                          {notice.tag}
                        </span>
                        <span className="text-[15px] text-[#64748B] tabular-nums">
                          {notice.date}
                        </span>
                      </div>
                      <h3 className="font-display text-[22px] sm:text-[23px] font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors leading-snug">
                        {notice.title}
                      </h3>
                      <p className="text-[17px] sm:text-[18px] text-[#475569] line-clamp-2 leading-relaxed">
                        {notice.summary}
                      </p>
                    </div>
                    <ExternalLink className="h-5 w-5 text-slate-300 group-hover:text-[#2563EB] shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>

            {/* Live Portal Statistics */}
            <div className="rounded-2xl border border-[#C7D2FE] bg-white overflow-hidden shadow-[0_8px_30px_-10px_rgba(79,70,229,0.18)]">
              <div className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-6 sm:px-7 py-5 text-white">
                <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[42px] font-bold tracking-tight leading-tight">
                  Portal Statistics
                </h2>
                <p className="text-[17px] sm:text-[18px] text-indigo-100 mt-1">
                  Live resolution transparency snapshot
                </p>
              </div>

              <div className="grid grid-cols-2 gap-px bg-[#E2E8F8]">
                {[
                  { label: 'Total Received', val: stats.total, sub: 'Academic & Campus' },
                  { label: 'Under Review', val: stats.underReview, sub: 'Active workflow' },
                  { label: 'Resolved', val: stats.resolvedTotal, sub: `${stats.awaitingVerification} awaiting check` },
                  { label: 'Verified & Closed', val: stats.verifiedClosed, sub: 'Admin approved' },
                ].map((s) => (
                  <div key={s.label} className="bg-white p-6 sm:p-7">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#64748B]">
                      {s.label}
                    </p>
                    <p className="mt-2 font-display text-[40px] sm:text-[44px] lg:text-[46px] font-extrabold text-[#111827] tabular-nums leading-none">
                      {s.val}
                    </p>
                    <p className="mt-2 text-[16px] font-medium text-[#2563EB]">{s.sub}</p>
                  </div>
                ))}
              </div>

              <div className="p-6 sm:p-7 bg-[#F8FAFF] border-t border-[#E2E8F8] space-y-4">
                <div className="flex items-center justify-between text-[16px]">
                  <span className="text-[#334155] font-medium">Resolution Proof Compliance</span>
                  <span className="font-bold text-[#4F46E5] tabular-nums">100%</span>
                </div>
                <div className="h-3 rounded-full bg-[#E2E8F8] overflow-hidden">
                  <div className="h-full w-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED]" />
                </div>
                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <Link
                    to="/track"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3.5 text-[16px] sm:text-[17px] font-semibold text-white shadow-sm hover:from-[#1D4ED8] hover:to-[#6D28D9]"
                  >
                    <SearchCheck className="h-5 w-5" />
                    Track Complaint
                  </Link>
                  <Link
                    to={lodgePath}
                    state={lodgeState}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#C7D2FE] bg-white px-5 py-3.5 text-[16px] sm:text-[17px] font-semibold text-[#3730A3] hover:bg-[#EEF2FF]"
                  >
                    Lodge New
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ABOUT UNIDESK */}
      <section id="about" className="w-full border-y border-[#E2E8F8] bg-[#F5F7FF] py-16 sm:py-24">
        <div className="portal-container">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-5">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[#E2E8F8] bg-white p-2 shadow-sm">
                  <img
                    src="/images/aurora-emblem.jpg"
                    alt="Aurora Temple of Learning crest"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-[15px] font-bold uppercase tracking-wider text-[#4F46E5]">
                    About the Portal
                  </p>
                  <h2 className="font-display text-[34px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#111827] leading-tight mt-0.5">
                    About UniDesk
                  </h2>
                </div>
              </div>

              <p className="text-[18px] sm:text-[19px] lg:text-[20px] leading-relaxed text-[#475569]">
                The <strong>UniDesk Complaint Management Online Portal</strong> at{' '}
                <strong>{settings.universityName}</strong> provides a formal, digital mechanism to
                address concerns related to examinations, academic delivery, evaluation fairness,
                campus infrastructure, hostel welfare, and student services.
              </p>

              <p className="text-[18px] sm:text-[19px] lg:text-[20px] leading-relaxed text-[#475569]">
                Every submission receives a unique tracking ID, is handled directly by responsible
                staff and management teams, and requires photographic resolution proof verified by
                administration before closure.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 pt-1">
                <div className="rounded-xl border border-[#E2E8F8] bg-white p-6">
                  <p className="text-[16px] font-bold uppercase tracking-wider text-[#2563EB] mb-2">
                    Formal Scope
                  </p>
                  <p className="text-[16px] sm:text-[17px] text-[#475569] leading-relaxed">
                    Academic and non-academic complaints involving university rules, assessments,
                    services, or facility standards.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F8] bg-white p-6">
                  <p className="text-[16px] font-bold uppercase tracking-wider text-[#7C3AED] mb-2">
                    Verified Closure
                  </p>
                  <p className="text-[16px] sm:text-[17px] text-[#475569] leading-relaxed">
                    Every resolved ticket requires proof photo verification by Admin before being
                    marked Verified & Closed.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white bg-white p-7 sm:p-8 shadow-[0_12px_36px_-12px_rgba(37,99,235,0.12)] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <img
                  src="/images/aurora-wordmark.jpg"
                  alt="Aurora Deemed to be University wordmark"
                  className="h-12 sm:h-14 w-auto object-contain"
                />
                <span className="rounded-full bg-[#EEF2FF] px-4 py-1.5 text-[14px] font-bold text-[#3730A3] whitespace-nowrap">
                  SGRC Active
                </span>
              </div>
              <div className="grid grid-cols-2 gap-5 text-center">
                <div className="rounded-xl bg-[#F8FAFF] border border-[#E2E8F8] p-6">
                  <p className="font-display text-[36px] sm:text-[40px] font-extrabold text-[#2563EB] tabular-nums leading-none">
                    24h
                  </p>
                  <p className="text-[16px] font-medium text-[#475569] mt-2">Initial Review</p>
                </div>
                <div className="rounded-xl bg-[#F8F5FF] border border-[#E9D5FF] p-6">
                  <p className="font-display text-[36px] sm:text-[40px] font-extrabold text-[#7C3AED] tabular-nums leading-none">
                    5 Days
                  </p>
                  <p className="text-[16px] font-medium text-[#475569] mt-2">Target Resolution</p>
                </div>
              </div>
              <p className="text-[17px] text-[#475569] leading-relaxed">
                Dedicated portals serve <strong>Students & Users</strong>,{' '}
                <strong>Staff & Management Teams</strong>, and{' '}
                <strong>University Administrators</strong> with complete accountability.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. COMPLAINT CATEGORIES */}
      <section id="categories" className="w-full bg-white py-16 sm:py-24">
        <div className="portal-container">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-[15px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
              Complaint Sectors
            </p>
            <h2 className="font-display text-[34px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#111827] leading-tight">
              Complaint Categories
            </h2>
            <p className="mt-3 text-[18px] sm:text-[20px] text-[#475569]">
              Categorized intake routes every concern directly to the right department.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2 max-w-6xl mx-auto">
            <div className="rounded-2xl border border-[#C7D2FE] bg-white overflow-hidden shadow-sm">
              <div className="flex items-center justify-between bg-[#2563EB] px-7 py-5 text-white">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-6 w-6" />
                  <h3 className="font-display text-[23px] font-bold">Academic Complaints</h3>
                </div>
                <span className="text-[15px] font-medium text-blue-100">6 Categories</span>
              </div>
              <div className="divide-y divide-slate-100">
                {ACADEMIC_CATS.map((c) => {
                  const Icon = c.icon;
                  return (
                    <div key={c.name} className="flex items-start gap-4 px-7 py-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#2563EB]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-[22px] sm:text-[23px] font-bold text-[#111827] leading-snug">
                          {c.name}
                        </p>
                        <p className="text-[17px] sm:text-[18px] text-[#475569] mt-0.5 leading-relaxed">
                          {c.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DDD6FE] bg-white overflow-hidden shadow-sm">
              <div className="flex items-center justify-between bg-[#7C3AED] px-7 py-5 text-white">
                <div className="flex items-center gap-3">
                  <Building2 className="h-6 w-6" />
                  <h3 className="font-display text-[23px] font-bold">Non-Academic Complaints</h3>
                </div>
                <span className="text-[15px] font-medium text-purple-100">7 Categories</span>
              </div>
              <div className="divide-y divide-slate-100">
                {NON_ACADEMIC_CATS.map((c) => {
                  const Icon = c.icon;
                  return (
                    <div key={c.name} className="flex items-start gap-4 px-7 py-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#7C3AED]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-[22px] sm:text-[23px] font-bold text-[#111827] leading-snug">
                          {c.name}
                        </p>
                        <p className="text-[17px] sm:text-[18px] text-[#475569] mt-0.5 leading-relaxed">
                          {c.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="w-full border-y border-[#E2E8F8] bg-[#F5F7FF] py-16 sm:py-24">
        <div className="portal-container">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-[15px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
              Redressal Flow
            </p>
            <h2 className="font-display text-[34px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#111827] leading-tight">
              How It Works
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-[#E2E8F8] bg-white p-6 shadow-sm flex flex-col"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-[16px] font-bold text-white font-mono mb-5">
                  {s.step}
                </span>
                <h3 className="font-display text-[22px] font-bold text-[#111827] leading-snug">
                  {s.title}
                </h3>
                <p className="mt-2.5 text-[17px] sm:text-[18px] leading-relaxed text-[#475569]">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. COMPLAINT RESOLUTION PROCESS */}
      <section className="w-full bg-white py-16 sm:py-24">
        <div className="portal-container">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-[15px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
              Direct & Confidential
            </p>
            <h2 className="font-display text-[34px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#111827] leading-tight">
              Complaint Resolution Process
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 max-w-5xl mx-auto mb-10">
            {[
              {
                role: 'Student / User Portal',
                icon: FileText,
                border: 'border-t-[#2563EB]',
                points: [
                  'Register with university Registration ID, Name, Gmail, and Phone',
                  'Select only ONE concerned faculty member / sir per complaint',
                  'Submit anonymously — your name and ID are never revealed',
                  'See clean confirmation: “Submission received.”',
                ],
              },
              {
                role: 'Concerned Faculty / Sir',
                icon: UserCheck,
                border: 'border-t-[#7C3AED]',
                points: [
                  'Receives only complaints addressed directly to them',
                  'Cannot see who submitted the complaint (Anonymous Student)',
                  'Reviews issue, posts remarks, and updates progress privately',
                  'Resolves and closes directly — no admin escalation required',
                ],
              },
            ].map((col) => {
              const Icon = col.icon;
              return (
                <div
                  key={col.role}
                  className={`rounded-2xl border border-[#E2E8F8] bg-white p-8 shadow-sm border-t-4 ${col.border}`}
                >
                  <div className="flex items-center gap-3.5 mb-5">
                    <Icon className="h-7 w-7 text-[#2563EB]" />
                    <h3 className="font-display text-[22px] font-bold text-[#111827]">
                      {col.role}
                    </h3>
                  </div>
                  <ul className="space-y-3.5 text-[16px] sm:text-[17px] text-[#475569] leading-relaxed">
                    {col.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-5 w-5 text-[#4F46E5] shrink-0 mt-1" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#E2E8F8] bg-[#F8FAFF] p-7 text-center">
            <p className="text-[15px] font-bold uppercase tracking-wider text-[#475569] mb-4">
              Standardized 8-Stage Status Lifecycle
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {COMPLAINT_STATUSES.map((s) => (
                <StatusBadge key={s} status={s} size="md" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section id="faqs" className="w-full border-y border-[#E2E8F8] bg-[#F5F7FF] py-16 sm:py-24">
        <div className="portal-container">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-[15px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
                Help & Policy
              </p>
              <h2 className="font-display text-[34px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#111827] leading-tight">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3.5">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.question}
                    className={`rounded-2xl border transition-colors bg-white ${
                      isOpen ? 'border-[#818CF8] shadow-sm' : 'border-[#E2E8F8]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-7 py-5 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="font-display text-[20px] sm:text-[22px] font-bold text-[#111827] leading-snug">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-6 w-6 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180 text-[#2563EB]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-7 pb-6 text-[17px] sm:text-[18px] leading-relaxed text-[#475569] animate-fade-in">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. CONTACT US */}
      <section id="contact" className="w-full bg-white py-16 sm:py-24">
        <div className="portal-container">
          <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="space-y-6">
              <div>
                <p className="text-[15px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
                  Support Desk
                </p>
                <h2 className="font-display text-[34px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-tight text-[#111827] leading-tight">
                  Contact Us
                </h2>
                <p className="mt-3 text-[18px] sm:text-[20px] text-[#475569] leading-relaxed">
                  Need assistance submitting a formal complaint or checking status? Reach out to
                  the Student Complaint Cell directly.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { icon: MapPin, label: 'Office Address', val: `${settings.universityName}, ${settings.officeLocation}` },
                  { icon: Mail, label: 'Official Email', val: settings.supportEmail },
                  { icon: Phone, label: 'Helpline Number', val: settings.supportPhone },
                  { icon: Clock, label: 'Office Hours', val: 'Monday – Saturday · 9:20 AM to 4:40 PM' },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className="flex items-start gap-4 rounded-xl border border-[#E2E8F8] bg-[#F8FAFF] p-5"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-[14px] font-bold uppercase tracking-wider text-[#64748B]">
                          {row.label}
                        </p>
                        <p className="text-[17px] font-medium text-[#111827] mt-0.5 leading-snug">
                          {row.val}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleInquirySubmit}
              className="rounded-2xl border border-[#E2E8F8] bg-white p-7 sm:p-9 shadow-sm space-y-5"
            >
              <div>
                <h3 className="font-display text-[24px] font-bold text-[#111827]">
                  Send a Support Inquiry
                </h3>
                <p className="text-[16px] sm:text-[17px] text-[#475569] mt-1">
                  For formal complaints requiring ID tracking, please use{' '}
                  <Link
                    to={lodgePath}
                    state={lodgeState}
                    className="font-semibold text-[#2563EB] hover:underline"
                  >
                    Lodge Complaint
                  </Link>
                  .
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label-text">Your Name</label>
                  <input
                    type="text"
                    value={inquiry.name}
                    onChange={(e) => setInquiry((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Full name"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Email Address</label>
                  <input
                    type="email"
                    value={inquiry.email}
                    onChange={(e) => setInquiry((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@aurora.edu.in"
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Subject</label>
                <input
                  type="text"
                  value={inquiry.subject}
                  onChange={(e) => setInquiry((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="General portal query"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Message</label>
                <textarea
                  rows={4}
                  value={inquiry.message}
                  onChange={(e) => setInquiry((p) => ({ ...p, message: e.target.value }))}
                  placeholder="How can our support cell assist you?"
                  className="input-field resize-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-8 py-3.5 text-[17px] font-semibold text-white shadow-md shadow-indigo-500/20 hover:from-[#1D4ED8] hover:to-[#6D28D9]"
              >
                <Send className="h-5 w-5" />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Notice Reader Modal */}
      <Modal
        open={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title || 'Notification'}
        subtitle={selectedNotice ? `${selectedNotice.tag} · ${selectedNotice.date}` : ''}
        maxWidth="max-w-xl"
        footer={
          <button
            type="button"
            onClick={() => setSelectedNotice(null)}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-6 py-2.5 text-[16px] font-semibold text-white"
          >
            Close Notice
          </button>
        }
      >
        <p className="text-[17px] leading-relaxed text-[#334155]">{selectedNotice?.body}</p>
      </Modal>
    </div>
  );
}
