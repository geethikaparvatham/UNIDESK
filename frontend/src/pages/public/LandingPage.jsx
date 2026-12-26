import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Lock,
  Eye,
  BookOpen,
  Building2,
  FilePlus2,
  ClipboardCheck,
  UserCheck,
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
  SearchCheck,
  LogIn,
  Layers,
  CheckCircle2,
  BellRing,
} from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

const ACADEMIC_CATEGORIES = [
  { name: 'Faculty-Related Issues', desc: 'Teaching, classroom concerns, or academic guidance.', icon: Users },
  { name: 'Examination Issues', desc: 'Schedules, hall tickets, or examination conduct.', icon: ClipboardCheck },
  { name: 'Internal Marks', desc: 'Assessment queries and internal score reviews.', icon: FilePlus2 },
  { name: 'Timetable', desc: 'Class overlaps, room allocations, or schedule errors.', icon: CalendarClock },
  { name: 'Course-Related Issues', desc: 'Syllabus progress, electives, or attendance records.', icon: BookOpen },
  { name: 'Academic Facilities', desc: 'Laboratories, projectors, and instructional equipment.', icon: GraduationCap },
];

const NON_ACADEMIC_CATEGORIES = [
  { name: 'Hostel', desc: 'Room maintenance, Wi-Fi, water, and residence concerns.', icon: Home },
  { name: 'Transport', desc: 'Bus routes, shuttle timings, and campus parking.', icon: Bus },
  { name: 'Library', desc: 'Reading rooms, book availability, and digital access.', icon: Library },
  { name: 'Canteen', desc: 'Food quality, hygiene standards, and drinking water.', icon: Utensils },
  { name: 'Infrastructure', desc: 'Power, lighting, classrooms, and structural repairs.', icon: Wrench },
  { name: 'Sanitation and Campus Facilities', desc: 'Washrooms, cleanliness, walkways, and campus upkeep.', icon: Sparkles },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: 'Step 1',
    title: 'Register / Login',
    desc: 'Users access the application using their authorized accounts.',
    icon: LogIn,
    accent: '#2563EB',
    bg: '#EEF2FF',
  },
  {
    step: 'Step 2',
    title: 'Submit Complaint',
    desc: 'Students and Staff select a complaint category and provide the necessary details.',
    icon: FilePlus2,
    accent: '#4F46E5',
    bg: '#EEF2FF',
  },
  {
    step: 'Step 3',
    title: 'Admin Review and Assignment',
    desc: 'Admin reviews complaints and assigns them to appropriate staff members.',
    icon: UserCheck,
    accent: '#6366F1',
    bg: '#EEF2FF',
  },
  {
    step: 'Step 4',
    title: 'Complaint Resolution',
    desc: 'Assigned staff investigate the issue, update its status, and upload resolution proof.',
    icon: CheckCircle2,
    accent: '#7C3AED',
    bg: '#F3E8FF',
  },
  {
    step: 'Step 5',
    title: 'Track Progress',
    desc: 'The original complaint submitter can track the complaint status.',
    icon: SearchCheck,
    accent: '#2563EB',
    bg: '#EEF2FF',
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Confidentiality',
    desc: 'Submitter identity is hidden from Admin and Staff application views.',
    icon: Lock,
    accent: '#2563EB',
    bg: '#EEF2FF',
  },
  {
    title: 'Time-Based Tracking',
    desc: 'Complaints have defined due dates.',
    icon: Clock,
    accent: '#4F46E5',
    bg: '#EEF2FF',
  },
  {
    title: 'Status Updates',
    desc: 'Users can track complaint progress.',
    icon: BellRing,
    accent: '#7C3AED',
    bg: '#F3E8FF',
  },
  {
    title: 'Organized Management',
    desc: 'Complaints are assigned to responsible staff members.',
    icon: Layers,
    accent: '#2563EB',
    bg: '#EEF2FF',
  },
];

export function LandingPage() {
  useDocumentTitle('UniDesk – University Complaint Management System');
  const { settings } = useData();
  const { isAuthenticated, currentUser, getDashboardPath } = useAuth();
  const { toast } = useToast();

  const [inquiry, setInquiry] = useState({ name: '', email: '', subject: '', message: '' });

  // Preserve existing auth-gated flows
  const submitPath = '/login?role=student';
  const submitState = { from: { pathname: '/student/submit' } };
  const getStartedPath = isAuthenticated ? getDashboardPath(currentUser.role) : '/register';

  const handleInquirySubmit = (e) => {
    e.preventDefault();
    if (!inquiry.name.trim() || !inquiry.email.trim() || !inquiry.message.trim()) {
      toast.error('Incomplete inquiry', 'Please fill in your name, email, and message.');
      return;
    }
    toast.success(
      'Support message received',
      'Thank you. The Student Complaint Cell will respond during office hours.'
    );
    setInquiry({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="w-full bg-white text-[#111827]">
      {/* 1. HERO SECTION — Pure campus photo on the left, white card on the right */}
      <section
        id="home"
        className="w-full border-b border-[#E2E8F8] bg-[#F5F7FF] py-10 sm:py-14 lg:py-16"
      >
        <div className="portal-container">
          <div className="unidesk-hero-split">
            {/* Left: Full pure, untinted university campus photo */}
            <div
              className="overflow-hidden rounded-3xl border border-[#E2E8F8] bg-white p-2"
              style={{ boxShadow: '0 20px 50px -16px rgba(15, 23, 42, 0.16)' }}
            >
              <img
                src="/images/aurora-campus.jpg"
                alt={`${settings.universityName} campus`}
                className="w-full h-auto block rounded-2xl object-cover aspect-[16/10]"
                style={{ objectPosition: 'left center' }}
              />
            </div>

            {/* Right: Crisp white card */}
            <div
              className="rounded-3xl bg-white border border-[#E2E8F8] space-y-5"
              style={{
                padding: 'clamp(1.75rem, 3vw, 2.5rem)',
                boxShadow: '0 20px 50px -15px rgba(37, 99, 235, 0.14)',
              }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C7D2FE] bg-[#F5F7FF] px-4 py-1.5 text-[13px] font-semibold text-[#3730A3]">
                <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0" />
                {settings.universityName}
              </div>

              <div className="space-y-2.5">
                <h1
                  className="font-display font-extrabold tracking-tight text-[#111827]"
                  style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', lineHeight: 1.08 }}
                >
                  Your Voice. Our Responsibility.
                </h1>
                <p
                  className="font-display font-bold tracking-tight text-[#4F46E5]"
                  style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.3rem)', lineHeight: 1.35 }}
                >
                  UniDesk – University Complaint Management System
                </p>
              </div>

              <p
                className="leading-relaxed text-[#334155]"
                style={{ fontSize: 'clamp(0.98rem, 1.15vw, 1.08rem)' }}
              >
                A centralized digital platform to submit, track, and manage university-related
                complaints efficiently.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to={submitPath}
                  state={submitState}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3 text-[15px] font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-[#1D4ED8] hover:to-[#6D28D9] whitespace-nowrap"
                >
                  Submit a Complaint
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <Link
                  to="/track"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[15px] font-semibold text-[#1E293B] shadow-sm transition-all hover:border-[#6366F1] hover:bg-[#F5F7FF] hover:text-[#2563EB] whitespace-nowrap"
                >
                  <SearchCheck className="h-4 w-4 text-[#4F46E5] shrink-0" />
                  Track Your Complaint
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT UNIDESK */}
      <section id="about" className="w-full bg-white py-16 sm:py-24 border-b border-slate-100">
        <div className="portal-container">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C7D2FE] bg-[#F5F7FF] px-3.5 py-1.5 text-[13px] font-bold uppercase tracking-wider text-[#4F46E5]">
                <ShieldCheck className="h-4 w-4" />
                About the Platform
              </div>

              <h2 className="font-display text-[32px] sm:text-[40px] font-extrabold tracking-tight text-[#111827] leading-tight">
                About UniDesk
              </h2>

              <p className="text-[17px] sm:text-[18px] leading-relaxed text-[#475569]">
                UniDesk is a centralized digital platform designed to simplify university complaint
                management. It allows students and faculty members to report academic and
                non-academic issues and track their progress through an organized system.
              </p>

              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                {[
                  {
                    icon: BookOpen,
                    title: 'Academic & Campus',
                    desc: 'Structured categories for coursework, exams, hostel, and campus facilities.',
                    color: '#2563EB',
                    bg: '#EEF2FF',
                  },
                  {
                    icon: Eye,
                    title: 'Organized Tracking',
                    desc: 'Every submission receives a unique ID with clear status and due-date tracking.',
                    color: '#7C3AED',
                    bg: '#F3E8FF',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="unidesk-card-hover rounded-2xl border border-[#E2E8F8] bg-[#F8FAFF] p-5"
                    >
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-xl mb-3"
                        style={{ backgroundColor: item.bg, color: item.color }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-display text-[17px] font-bold text-[#111827]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] sm:text-[15px] leading-relaxed text-[#475569]">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Visual Card */}
            <div
              className="rounded-3xl border border-[#E2E8F8] bg-white p-3"
              style={{ boxShadow: '0 20px 50px -16px rgba(37, 99, 235, 0.16)', padding: '14px' }}
            >
              <div className="overflow-hidden rounded-2xl">
                <img
                  src="/images/aurora-students.jpg"
                  alt={`Students at ${settings.universityName}`}
                  className="w-full h-auto block object-cover aspect-[16/10]"
                />
              </div>
              <div className="flex items-center gap-3.5 px-3 pt-4 pb-2.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F8] bg-white p-1 shadow-sm">
                  <img
                    src="/images/aurora-emblem.jpg"
                    alt={`${settings.universityName} emblem`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[16px] font-bold text-[#111827] truncate">
                    {settings.universityName}
                  </p>
                  <p className="text-[13px] text-[#475569]">
                    Dedicated portal for students, faculty, staff, and administration
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMPLAINT CATEGORIES */}
      <section
        id="categories"
        className="w-full border-b border-[#E2E8F8] bg-[#F5F7FF] py-16 sm:py-24"
      >
        <div className="portal-container">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[13px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
              Categorized Intake
            </p>
            <h2 className="font-display text-[32px] sm:text-[40px] font-extrabold tracking-tight text-[#111827] leading-tight">
              Complaint Categories
            </h2>
            <p className="mt-3 text-[17px] text-[#475569]">
              Every complaint is stored and routed according to its selected main category.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2 max-w-6xl mx-auto">
            {/* Academic Complaints Card */}
            <div
              className="unidesk-card-hover rounded-3xl border border-[#C7D2FE] bg-white overflow-hidden"
              style={{ boxShadow: '0 10px 30px -12px rgba(37, 99, 235, 0.12)' }}
            >
              <div className="overflow-hidden" style={{ aspectRatio: '16 / 9' }}>
                <img
                  src="/images/category-academic.jpg"
                  alt="University lecture hall for academic complaints"
                  className="h-full w-full object-cover block"
                />
              </div>
              <div
                className="px-6 py-4 flex items-center justify-between gap-3 text-white"
                style={{ backgroundColor: '#2563EB' }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.18)' }}
                  >
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-[20px] sm:text-[22px] font-bold leading-tight">
                      Academic Complaints
                    </h3>
                    <p className="text-[13px] text-blue-100">6 sub-categories</p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {ACADEMIC_CATEGORIES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.name} className="flex items-start gap-3.5 px-6 py-4">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl mt-0.5"
                        style={{ backgroundColor: '#EEF2FF', color: '#2563EB' }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-[16px] sm:text-[17px] font-bold text-[#111827]">
                          {item.name}
                        </p>
                        <p className="text-[14px] text-[#475569] mt-0.5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Non-Academic Complaints Card */}
            <div
              className="unidesk-card-hover rounded-3xl border border-[#DDD6FE] bg-white overflow-hidden"
              style={{ boxShadow: '0 10px 30px -12px rgba(124, 58, 237, 0.12)' }}
            >
              <div className="overflow-hidden" style={{ aspectRatio: '16 / 9' }}>
                <img
                  src="/images/category-non-academic.jpg"
                  alt="University campus courtyard for non-academic complaints"
                  className="h-full w-full object-cover block"
                />
              </div>
              <div
                className="px-6 py-4 flex items-center justify-between gap-3 text-white"
                style={{ backgroundColor: '#7C3AED' }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.18)' }}
                  >
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-[20px] sm:text-[22px] font-bold leading-tight">
                      Non-Academic Complaints
                    </h3>
                    <p className="text-[13px] text-purple-100">6 sub-categories</p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {NON_ACADEMIC_CATEGORIES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.name} className="flex items-start gap-3.5 px-6 py-4">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl mt-0.5"
                        style={{ backgroundColor: '#F3E8FF', color: '#7C3AED' }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-[16px] sm:text-[17px] font-bold text-[#111827]">
                          {item.name}
                        </p>
                        <p className="text-[14px] text-[#475569] mt-0.5 leading-relaxed">
                          {item.desc}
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

      {/* 4. HOW IT WORKS (5 Steps with Icons & Connecting Arrows) */}
      <section id="how-it-works" className="w-full bg-white py-16 sm:py-24 border-b border-slate-100">
        <div className="portal-container">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-[13px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
              Simple Process
            </p>
            <h2 className="font-display text-[32px] sm:text-[40px] font-extrabold tracking-tight text-[#111827] leading-tight">
              How It Works
            </h2>
            <p className="mt-3 text-[17px] text-[#475569]">
              A structured five-step workflow from complaint submission through verified resolution.
            </p>
          </div>

          <div className="unidesk-steps-rows">
            {[HOW_IT_WORKS_STEPS.slice(0, 3), HOW_IT_WORKS_STEPS.slice(3)].map((rowSteps, rowIdx) => {
              const offset = rowIdx === 0 ? 0 : 3;
              return (
                <div key={rowIdx} className="unidesk-steps-row">
                  {rowSteps.map((item, idxInRow) => {
                    const Icon = item.icon;
                    const stepNum = offset + idxInRow + 1;
                    const isFirstInRow = idxInRow === 0;
                    const isLastInRow = idxInRow === rowSteps.length - 1;
                    return (
                      <div key={item.step} className="unidesk-step-item">
                        {/* Numbered Step Node + Connecting Line & Arrow (Desktop, per row) */}
                        <div
                          className="relative flex w-full items-center justify-center mb-4"
                          style={{ height: '40px' }}
                        >
                          {!isFirstInRow && (
                            <span
                              aria-hidden="true"
                              className="unidesk-step-connector absolute"
                              style={{
                                left: '-18px',
                                right: 'calc(50% + 22px)',
                                height: '2px',
                                backgroundColor: '#C7D2FE',
                              }}
                            />
                          )}
                          {!isLastInRow && (
                            <span
                              aria-hidden="true"
                              className="unidesk-step-connector absolute"
                              style={{
                                left: 'calc(50% + 22px)',
                                right: '-18px',
                                height: '2px',
                                backgroundColor: '#C7D2FE',
                              }}
                            />
                          )}
                          <span
                            className="relative z-10 flex items-center justify-center rounded-full text-white font-display font-bold shadow-md"
                            style={{
                              width: '40px',
                              height: '40px',
                              fontSize: '15px',
                              background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
                              boxShadow: '0 6px 16px -4px rgba(79, 70, 229, 0.4)',
                            }}
                          >
                            {stepNum}
                          </span>
                          {!isLastInRow && (
                            <span
                              aria-hidden="true"
                              className="unidesk-step-connector absolute z-10 rounded-full bg-white border border-[#C7D2FE] text-[#4F46E5]"
                              style={{
                                width: '24px',
                                height: '24px',
                                right: '-30px',
                                top: '8px',
                              }}
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>

                        {/* Equal-Height Step Card */}
                        <div
                          className="unidesk-card-hover flex flex-col items-center text-center w-full flex-1 rounded-2xl bg-white border border-[#E2E8F8] shadow-sm"
                          style={{
                            padding: '26px 22px',
                            borderTop: `3px solid ${item.accent}`,
                          }}
                        >
                          <span
                            className="flex h-12 w-12 items-center justify-center rounded-xl shrink-0 mb-3"
                            style={{ backgroundColor: item.bg, color: item.accent }}
                          >
                            <Icon className="h-6 w-6" />
                          </span>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-1">
                            {item.step}
                          </span>
                          <h3 className="font-display text-[17px] font-bold text-[#111827] leading-snug mb-2">
                            {item.title}
                          </h3>
                          <p className="text-[14px] leading-relaxed text-[#475569]">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE UNIDESK? */}
      <section
        id="features"
        className="w-full border-b border-[#E2E8F8] bg-[#F5F7FF] py-16 sm:py-24"
      >
        <div className="portal-container">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[13px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
              Platform Strengths
            </p>
            <h2 className="font-display text-[32px] sm:text-[40px] font-extrabold tracking-tight text-[#111827] leading-tight">
              Why Choose UniDesk?
            </h2>
            <p className="mt-3 text-[17px] text-[#475569]">
              Built for secure, transparent, and accountable campus complaint resolution.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 max-w-4xl mx-auto">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="unidesk-card-hover rounded-2xl border border-[#E2E8F8] bg-white p-7 shadow-sm"
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl mb-5"
                    style={{ backgroundColor: item.bg, color: item.accent }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-[20px] font-bold text-[#111827] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] sm:text-[16px] leading-relaxed text-[#475569]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CALL-TO-ACTION STRIP (Compact & Subtle) */}
      <section className="w-full bg-white py-8 sm:py-10">
        <div className="portal-container">
          <div
            className="mx-auto rounded-2xl"
            style={{
              maxWidth: '760px',
              padding: '18px 24px',
              background: 'linear-gradient(120deg, #EEF2FF 0%, #F5F3FF 100%)',
              border: '1px solid #C7D2FE',
              borderLeft: '4px solid #4F46E5',
              boxShadow: '0 8px 22px -12px rgba(79, 70, 229, 0.2)',
            }}
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-0.5 text-left">
                <h2
                  className="font-display font-bold tracking-tight text-[#111827] leading-snug"
                  style={{ fontSize: '18px' }}
                >
                  Have an Issue? We Are Here to Help.
                </h2>
                <p className="text-[14px] text-[#475569] leading-relaxed">
                  Share your concerns through UniDesk and follow the progress until resolution.
                </p>
              </div>
              <Link
                to={getStartedPath}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-2 text-[14px] font-semibold text-white shadow-sm transition-all hover:from-[#1D4ED8] hover:to-[#6D28D9] whitespace-nowrap"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CONTACT SECTION */}
      <section
        id="contact"
        className="w-full border-t border-[#E2E8F8] bg-[#F8FAFF] py-14 sm:py-20"
      >
        <div className="portal-container">
          <div
            className="grid gap-6 lg:grid-cols-2 items-start"
            style={{ maxWidth: '940px', marginLeft: 'auto', marginRight: 'auto' }}
          >
            <div className="space-y-4">
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#4F46E5] mb-1.5">
                  Support Desk
                </p>
                <h2 className="font-display text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#111827] leading-tight">
                  Contact Us
                </h2>
                <p className="mt-2 text-[14px] sm:text-[15px] text-[#475569] leading-relaxed">
                  Need assistance submitting a complaint or checking your account? Reach out to the
                  Student Complaint Cell directly.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    icon: MapPin,
                    label: 'Office Address',
                    val: `${settings.universityName}, ${settings.officeLocation}`,
                  },
                  { icon: Mail, label: 'Official Email', val: settings.supportEmail },
                  { icon: Phone, label: 'Helpline Number', val: settings.supportPhone },
                  { icon: Clock, label: 'Office Hours', val: 'Monday – Saturday · 9:20 AM to 4:40 PM' },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className="flex items-start gap-3 rounded-xl border border-[#E2E8F8] bg-white shadow-sm"
                      style={{ padding: '12px 14px' }}
                    >
                      <div
                        className="flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white"
                        style={{ width: '36px', height: '36px' }}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                          {row.label}
                        </p>
                        <p className="text-[14px] font-medium text-[#111827] mt-0.5 leading-snug">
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
              className="rounded-2xl border border-[#E2E8F8] bg-white shadow-sm space-y-3.5"
              style={{ padding: '22px' }}
            >
              <div>
                <h3 className="font-display text-[22px] font-bold text-[#111827]">
                  Send a Support Inquiry
                </h3>
                <p className="text-[15px] text-[#475569] mt-1">
                  For formal complaints requiring ID tracking, please use{' '}
                  <Link
                    to={submitPath}
                    state={submitState}
                    className="font-semibold text-[#2563EB] hover:underline"
                  >
                    Submit a Complaint
                  </Link>
                  .
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="label-text">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={inquiry.name}
                    onChange={(e) => setInquiry((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Full name"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="label-text">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={inquiry.email}
                    onChange={(e) => setInquiry((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-subject" className="label-text">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={inquiry.subject}
                  onChange={(e) => setInquiry((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="General portal query"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="label-text">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  value={inquiry.message}
                  onChange={(e) => setInquiry((p) => ({ ...p, message: e.target.value }))}
                  placeholder="How can our support cell assist you?"
                  className="input-field resize-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-7 py-3 text-[16px] font-semibold text-white shadow-md shadow-indigo-500/20 hover:from-[#1D4ED8] hover:to-[#6D28D9]"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
