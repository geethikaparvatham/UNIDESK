export const COMPLAINT_SECTORS = ['Academic', 'Non-Academic'];

export const CATEGORIES_BY_SECTOR = {
  Academic: [
    'Faculty-related issues',
    'Examinations',
    'Internal marks',
    'Timetable',
    'Course-related issues',
    'Academic facilities',
  ],
  'Non-Academic': [
    'Hostel',
    'Transport',
    'Library',
    'Canteen',
    'Infrastructure',
    'Sanitation',
    'Campus facilities',
  ],
};

export const ALL_CATEGORIES = [
  ...CATEGORIES_BY_SECTOR.Academic,
  ...CATEGORIES_BY_SECTOR['Non-Academic'],
];

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'CSE - Core',
  'CSE - Gen AI',
  'CSE - Agentic AI',
  'CSE - AIML',
  'CSE - Data Science',
];

export const COURSES = [
  'B.Tech (Bachelor of Technology)',
  'M.Tech (Master of Technology)',
  'B.Sc (Honors)',
  'M.Sc (Postgraduate Science)',
  'BBA (Bachelor of Business Admin.)',
  'MBA (Master of Business Admin.)',
  'BCA (Computer Applications)',
  'MCA (Master of Computer Apps.)',
  'Ph.D. (Doctoral Research)',
];

export const YEARS_OF_STUDY = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate (Year 1)',
  'Postgraduate (Year 2)',
];

export const COMPLAINT_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const PRIORITY_ORDER = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

export const STATUS = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED_AWAITING: 'Resolved – Awaiting Verification',
  VERIFIED_CLOSED: 'Verified & Closed',
  REJECTED: 'Rejected',
  REOPENED: 'Reopened',
};

export const COMPLAINT_STATUSES = [
  STATUS.SUBMITTED,
  STATUS.UNDER_REVIEW,
  STATUS.ASSIGNED,
  STATUS.IN_PROGRESS,
  STATUS.RESOLVED_AWAITING,
  STATUS.VERIFIED_CLOSED,
  STATUS.REJECTED,
  STATUS.REOPENED,
];

export const MANAGEMENT_SETTABLE_STATUSES = [
  STATUS.UNDER_REVIEW,
  STATUS.ASSIGNED,
  STATUS.IN_PROGRESS,
  STATUS.VERIFIED_CLOSED,
  STATUS.REOPENED,
];

export const STATUS_COLORS = {
  Pending: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    dot: 'bg-indigo-500',
    hex: '#6366F1',
    short: 'Pending',
  },
  Submitted: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-500',
    hex: '#64748B',
    short: 'Submitted',
  },
  'Under Review': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    dot: 'bg-indigo-500',
    hex: '#6366F1',
    short: 'Under Review',
  },
  Assigned: {
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
    hex: '#0284C7',
    short: 'Assigned',
  },
  'In Progress': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
    hex: '#D97706',
    short: 'In Progress',
  },
  'Resolved – Awaiting Verification': {
    bg: 'bg-violet-50',
    text: 'text-violet-800',
    border: 'border-violet-200',
    dot: 'bg-violet-600',
    hex: '#7C3AED',
    short: 'Awaiting Verification',
  },
  Resolved: {
    bg: 'bg-teal-50',
    text: 'text-teal-800',
    border: 'border-teal-200',
    dot: 'bg-teal-600',
    hex: '#0D9488',
    short: 'Resolved',
  },
  'Verified & Closed': {
    bg: 'bg-teal-50',
    text: 'text-teal-800',
    border: 'border-teal-200',
    dot: 'bg-teal-600',
    hex: '#0D9488',
    short: 'Verified & Closed',
  },
  Rejected: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
    hex: '#E11D48',
    short: 'Rejected',
  },
  Reopened: {
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-200',
    dot: 'bg-orange-500',
    hex: '#EA580C',
    short: 'Reopened',
  },
};

export const PRIORITY_COLORS = {
  Low: {
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
  },
  Medium: {
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
  },
  High: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  Critical: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
};

export const AVATAR_PALETTES = [
  'bg-navy-900 text-white',
  'bg-teal-700 text-white',
  'bg-indigo-700 text-white',
  'bg-slate-700 text-white',
  'bg-sky-700 text-white',
  'bg-emerald-700 text-white',
];

export const MONTHLY_BASE_SERIES = [
  { month: 'Jul', Academic: 18, 'Non-Academic': 24, Verified: 36 },
  { month: 'Aug', Academic: 26, 'Non-Academic': 31, Verified: 49 },
  { month: 'Sep', Academic: 34, 'Non-Academic': 28, Verified: 54 },
  { month: 'Oct', Academic: 29, 'Non-Academic': 35, Verified: 57 },
  { month: 'Nov', Academic: 41, 'Non-Academic': 27, Verified: 61 },
  { month: 'Dec', Academic: 22, 'Non-Academic': 19, Verified: 34 },
];

export const DEMO_ACCOUNTS = [
  {
    role: 'student',
    label: 'Student',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@unidesk.edu',
    password: 'Student@123',
    subtitle: 'B.Tech CSE · Year 3',
  },
  {
    role: 'management',
    label: 'Management',
    name: 'Dr. Meera Nair',
    email: 'dr.meera.nair@unidesk.edu',
    password: 'Management@123',
    subtitle: 'Campus Resolution & Operations',
  },
  {
    role: 'admin',
    label: 'Admin',
    name: 'Dr. Rajesh Kulkarni',
    email: 'admin@unidesk.edu',
    password: 'Admin@123',
    subtitle: 'Dean of Complaint Monitoring',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Who can submit a complaint on UniDesk?',
    answer:
      'All currently enrolled undergraduate, postgraduate, and doctoral students with a verified university email address can register and submit academic or non-academic complaints through UniDesk.',
  },
  {
    question: 'How does Management prove a complaint is actually resolved?',
    answer:
      'Management cannot mark any complaint as resolved without uploading a mandatory resolution proof photo (JPG/PNG from gallery or mobile camera) along with detailed remarks. Every resolution enters Admin’s Verification Queue before it can be closed.',
  },
  {
    question: 'What happens if the resolution proof photo is insufficient?',
    answer:
      'Administrators inspect every uploaded photo and remark. If evidence is blurry, incomplete, or does not confirm the fix, Admin rejects the proof and reopens the complaint with actionable remarks for Management to resolve again.',
  },
  {
    question: 'Can I track my complaint without logging in?',
    answer:
      'Yes. You can use the public Track Complaint page with your UniDesk Complaint ID (for example, UDK-2026-1001) to view real-time status milestones and verification progress without exposing private student information.',
  },
  {
    question: 'What roles operate inside UniDesk?',
    answer:
      'UniDesk serves three primary roles: Students (submit, track, and inspect resolution proof), Management (handle all incoming complaints, upload mandatory proof, and resolve issues), and Admin (monitor performance, verify or reopen proofs, and govern analytics).',
  },
  {
    question: 'What image formats are supported for proof uploads?',
    answer:
      'Resolution proofs support JPG, JPEG, and PNG photos captured directly via mobile camera or selected from your device gallery. UniDesk automatically optimizes high-resolution photos for smooth browser storage and preview.',
  },
];
