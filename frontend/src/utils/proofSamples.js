// Crisp SVG inspection proof graphics encoded as data URIs so every seeded proof
// photo works offline, renders sharp on retina displays, and stays light in localStorage.
function makeSvgProof({
  badge,
  title,
  subtitle,
  location,
  timestamp,
  inspector,
  accent = '#0D9488',
  bgTop = '#0F2442',
  bgBottom = '#1E3A5F',
  metrics = [],
  visualType = 'checklist',
}) {
  const safe = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const visualGraphic =
    visualType === 'projector'
      ? `
        <rect x="420" y="96" width="220" height="140" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        <rect x="438" y="114" width="184" height="92" rx="8" fill="#0D9488" fill-opacity="0.25" stroke="#5EEAD4" stroke-width="1.5"/>
        <text x="530" y="156" text-anchor="middle" fill="#FFFFFF" font-family="Arial,sans-serif" font-weight="700" font-size="16">4K HDMI SIGNAL OK</text>
        <text x="530" y="178" text-anchor="middle" fill="#99F6E4" font-family="Arial,sans-serif" font-size="11">3840 × 2160 · 60Hz Stable</text>
        <circle cx="530" cy="222" r="5" fill="#34D399"/>
      `
      : visualType === 'sanitation'
      ? `
        <rect x="420" y="96" width="220" height="140" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        <circle cx="530" cy="154" r="38" fill="#0D9488" fill-opacity="0.25" stroke="#5EEAD4" stroke-width="2"/>
        <path d="M512 155 L525 168 L550 142" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text x="530" y="216" text-anchor="middle" fill="#CCFBF1" font-family="Arial,sans-serif" font-weight="700" font-size="12">INSPECTION PASSED</text>
      `
      : visualType === 'network'
      ? `
        <rect x="420" y="96" width="220" height="140" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        <rect x="442" y="182" width="24" height="32" rx="4" fill="#2DD4BF"/>
        <rect x="478" y="164" width="24" height="50" rx="4" fill="#2DD4BF"/>
        <rect x="514" y="144" width="24" height="70" rx="4" fill="#14B8A6"/>
        <rect x="550" y="128" width="24" height="86" rx="4" fill="#5EEAD4"/>
        <rect x="586" y="116" width="24" height="98" rx="4" fill="#99F6E4"/>
        <text x="530" y="229" text-anchor="middle" fill="#E2E8F0" font-family="Arial,sans-serif" font-size="10">SIGNAL -42 dBm · 0% LOSS</text>
      `
      : visualType === 'electrical'
      ? `
        <rect x="420" y="96" width="220" height="140" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        <rect x="454" y="122" width="66" height="88" rx="10" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
        <rect x="540" y="122" width="66" height="88" rx="10" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
        <circle cx="487" cy="150" r="6" fill="#34D399"/>
        <rect x="472" y="170" width="30" height="14" rx="4" fill="#475569"/>
        <circle cx="573" cy="150" r="6" fill="#34D399"/>
        <rect x="558" y="170" width="30" height="14" rx="4" fill="#475569"/>
        <text x="530" y="228" text-anchor="middle" fill="#CCFBF1" font-family="Arial,sans-serif" font-weight="700" font-size="11">230V LOAD TEST VERIFIED</text>
      `
      : visualType === 'document'
      ? `
        <rect x="434" y="96" width="192" height="140" rx="12" fill="#FFFFFF" fill-opacity="0.96"/>
        <rect x="454" y="118" width="102" height="10" rx="3" fill="#0B1F3A"/>
        <rect x="454" y="138" width="150" height="6" rx="3" fill="#CBD5E1"/>
        <rect x="454" y="152" width="136" height="6" rx="3" fill="#CBD5E1"/>
        <rect x="454" y="172" width="152" height="22" rx="5" fill="#F0FDFA" stroke="#99F6E4"/>
        <text x="530" y="187" text-anchor="middle" fill="#0F766E" font-family="Arial,sans-serif" font-weight="700" font-size="11">RECORDS RECONCILED</text>
        <rect x="454" y="206" width="90" height="8" rx="3" fill="#94A3B8"/>
      `
      : `
        <rect x="420" y="96" width="220" height="140" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
        <path d="M454 134 L466 146 L486 124" stroke="#5EEAD4" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <rect x="502" y="130" width="110" height="10" rx="4" fill="#E2E8F0"/>
        <path d="M454 170 L466 182 L486 160" stroke="#5EEAD4" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <rect x="502" y="166" width="92" height="10" rx="4" fill="#E2E8F0"/>
        <path d="M454 206 L466 218 L486 196" stroke="#5EEAD4" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <rect x="502" y="202" width="102" height="10" rx="4" fill="#E2E8F0"/>
      `;

  const metricBoxes = metrics
    .slice(0, 3)
    .map(
      (m, i) => `
      <g transform="translate(${40 + i * 198}, 274)">
        <rect width="184" height="58" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.16)"/>
        <text x="14" y="22" fill="#94A3B8" font-family="Arial,sans-serif" font-size="10" font-weight="700">${safe(m.label.toUpperCase())}</text>
        <text x="14" y="44" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="14" font-weight="700">${safe(m.value)}</text>
      </g>`
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="390" viewBox="0 0 680 390">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBottom}"/>
      </linearGradient>
    </defs>
    <rect width="680" height="390" fill="url(#bg)"/>
    <g opacity="0.06" stroke="#FFFFFF" stroke-width="1">
      <line x1="0" y1="64" x2="680" y2="64"/>
      <line x1="0" y1="128" x2="680" y2="128"/>
      <line x1="0" y1="192" x2="680" y2="192"/>
      <line x1="0" y1="256" x2="680" y2="256"/>
    </g>
    <rect x="40" y="34" width="210" height="28" rx="14" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.7"/>
    <circle cx="56" cy="48" r="4.5" fill="#5EEAD4"/>
    <text x="68" y="52" fill="#CCFBF1" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="0.8">${safe(badge)}</text>
    <text x="640" y="52" text-anchor="end" fill="#94A3B8" font-family="monospace" font-size="11">UNIDESK PROOF CAPTURE</text>

    <text x="40" y="114" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="23" font-weight="800">${safe(title)}</text>
    <text x="40" y="146" fill="#CBD5E1" font-family="Arial,sans-serif" font-size="13">${safe(subtitle)}</text>

    <rect x="40" y="176" width="340" height="62" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)"/>
    <text x="56" y="200" fill="#94A3B8" font-family="Arial,sans-serif" font-size="10" font-weight="700">LOCATION / REFERENCE</text>
    <text x="56" y="222" fill="#F1F5F9" font-family="Arial,sans-serif" font-size="13" font-weight="600">${safe(location)}</text>

    ${visualGraphic}
    ${metricBoxes}

    <rect x="0" y="352" width="680" height="38" fill="rgba(7,20,38,0.6)"/>
    <text x="40" y="376" fill="#94A3B8" font-family="Arial,sans-serif" font-size="11">Captured by: ${safe(inspector)}</text>
    <text x="640" y="376" text-anchor="end" fill="#5EEAD4" font-family="monospace" font-size="11">${safe(timestamp)}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const SEED_PROOF_PHOTOS = {
  projector: makeSvgProof({
    badge: 'FIELD PHOTO · AV LAB',
    title: 'LH-204 HDMI Coupler',
    subtitle: 'Wall-plate coupler replaced & 4K signal verified',
    location: 'Lecture Hall 204 · CSE Wing',
    inspector: 'Dr. Meera Nair (Management)',
    timestamp: '2026-12-10 15:24',
    visualType: 'projector',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1004' },
      { label: 'Test Duration', value: '30 Mins Stable' },
      { label: 'Status', value: 'Passed AV Check' },
    ],
  }),
  sanitation: makeSvgProof({
    badge: 'SANITATION AUDIT PHOTO',
    title: 'Block C Corridor Cleared',
    subtitle: 'Bins emptied, floor disinfected & schedule updated',
    location: 'Engineering Block C · Ground Floor',
    inspector: 'Ms. Hannah Brooks (Facilities)',
    timestamp: '2026-12-13 11:25',
    visualType: 'sanitation',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1013' },
      { label: 'Inspection', value: 'Twice-Daily Log' },
      { label: 'Hygiene Rating', value: 'Verified Clean' },
    ],
  }),
  wifi: makeSvgProof({
    badge: 'NETWORK DIAGNOSTIC PROOF',
    title: 'Maple C-Wing AP Replaced',
    subtitle: 'New PoE injector installed & channel interference cleared',
    location: 'Maple Residence · Wing C-208',
    inspector: 'Mr. Vikram Deshmukh (Hostel Ops)',
    timestamp: '2026-12-12 15:52',
    visualType: 'network',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1020' },
      { label: 'Avg Throughput', value: '184 Mbps' },
      { label: 'Packet Loss', value: '0.0% (24h)' },
    ],
  }),
  outlets: makeSvgProof({
    badge: 'ELECTRICAL REPAIR PROOF',
    title: 'Library Pod Sockets Fixed',
    subtitle: '4 surge-protected dual outlets replaced & load tested',
    location: 'Digital Library Pod · Floor 3',
    inspector: 'Ms. Hannah Brooks (Facilities)',
    timestamp: '2026-12-01 16:48',
    visualType: 'electrical',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1025' },
      { label: 'Earth Check', value: '0.12 Ω Safe' },
      { label: 'Outlets Fixed', value: '4 / 4 Units' },
    ],
  }),
  document: makeSvgProof({
    badge: 'ERP RECORD VERIFICATION',
    title: 'Quiz 2 Duplicate Cleared',
    subtitle: 'Gradebook import corrected & averages recomputed',
    location: 'Applied Sciences · PH101 Portal',
    inspector: 'Dr. Meera Nair (Management)',
    timestamp: '2026-12-03 14:32',
    visualType: 'document',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1023' },
      { label: 'Students Synced', value: '62 Records' },
      { label: 'Audit Status', value: 'Signed Memo' },
    ],
  }),
  library: makeSvgProof({
    badge: 'IT SECURITY VERIFICATION',
    title: 'EZproxy TLS Cert Renewed',
    subtitle: 'Wildcard certificate deployed for IEEE & SpringerLink',
    location: 'Central Library · Remote Proxy',
    inspector: 'Ms. Claire Donovan (Library Ops)',
    timestamp: '2026-12-12 14:04',
    visualType: 'network',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1016' },
      { label: 'Cert Validity', value: 'Dec 2027' },
      { label: 'External Test', value: 'HTTPS OK' },
    ],
  }),
  reopenedBlur: makeSvgProof({
    badge: 'PREVIOUS PROOF · RETURNED',
    title: 'Water Pump Relay Photo',
    subtitle: 'Partial valve photo before booster pressure re-test',
    location: 'Oakwood Hall · Wing B Roof',
    inspector: 'Mr. Vikram Deshmukh (Hostel Ops)',
    timestamp: '2026-12-21 10:12',
    accent: '#EA580C',
    bgTop: '#3B2314',
    bgBottom: '#1F2937',
    visualType: 'checklist',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1003' },
      { label: 'Pressure Reading', value: 'Not Visible' },
      { label: 'Admin Review', value: 'Insufficient' },
    ],
  }),
  manual: makeSvgProof({
    badge: 'PRINTING DELIVERY PROOF',
    title: 'BT304 Manuals Delivered',
    subtitle: 'PDF posted on LMS & 70 hard copies stocked in office',
    location: 'Biotechnology Dept. · Room 108',
    inspector: 'Prof. Sanjay Menon (Management)',
    timestamp: '2026-12-09 15:10',
    visualType: 'document',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1026' },
      { label: 'Printed Copies', value: '70 Units' },
      { label: 'LMS Upload', value: 'Live' },
    ],
  }),
  dsp: makeSvgProof({
    badge: 'LMS PORTAL VERIFICATION',
    title: 'EC304 Scripts Published',
    subtitle: 'Scanned answer scripts & solution keys uploaded',
    location: 'ECE Dept. · LMS Course EC304',
    inspector: 'Dr. Meera Nair (Management)',
    timestamp: '2026-12-13 17:15',
    visualType: 'document',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1012' },
      { label: 'Scripts Posted', value: '58 / 58' },
      { label: 'Office Hours', value: 'Published' },
    ],
  }),
  readingHours: makeSvgProof({
    badge: 'OFFICIAL CIRCULAR PHOTO',
    title: 'Extended Library Hours',
    subtitle: 'Notice posted on Floor 2 quiet reading room entrance',
    location: 'Central Library · Reading Room B',
    inspector: 'Ms. Claire Donovan (Library Ops)',
    timestamp: '2026-11-29 13:55',
    visualType: 'checklist',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1005' },
      { label: 'New Closing', value: '11:30 PM' },
      { label: 'Security Staff', value: 'Assigned' },
    ],
  }),
  attendance: makeSvgProof({
    badge: 'ERP ATTENDANCE PROOF',
    title: 'Duty Leave Reconciled',
    subtitle: '3 lecture slots regularized for Inter-University Hackathon',
    location: 'CSE Dept. · ERP Attendance',
    inspector: 'Dr. Meera Nair (Management)',
    timestamp: '2026-12-04 16:35',
    visualType: 'document',
    metrics: [
      { label: 'Ticket ID', value: 'UDK-2026-1017' },
      { label: 'Updated Rate', value: '78% → 84%' },
      { label: 'Approved By', value: 'HOD CSE' },
    ],
  }),
};

export function generateDemoUploadPhoto(complaintId = 'UDK-DEMO', label = 'Inspection Proof') {
  return makeSvgProof({
    badge: 'CAMERA CAPTURE · DEMO',
    title: 'Resolution Verified On-Site',
    subtitle: `${label} — issue rectified and inspected`,
    location: 'Crestview University Campus',
    inspector: 'Management Field Team',
    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    visualType: 'sanitation',
    metrics: [
      { label: 'Complaint ID', value: complaintId },
      { label: 'Format', value: 'PNG Snapshot' },
      { label: 'Inspection', value: 'Complete' },
    ],
  });
}
