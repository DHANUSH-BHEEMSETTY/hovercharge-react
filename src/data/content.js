// Centralized data for HoverCharge — Sole Founder: Dhanush Bheemsetty

export const NAV_LINKS = [
  { href: '#problem', label: 'Problem' },
  { href: '#ecosystem', label: 'Ecosystem' },
  { href: '#interactive-demo', label: 'Live Demo' },
  { href: '#awards', label: 'Awards' },
  { href: '#economics', label: 'Economics' },
  { href: '#founder', label: 'Founder' },
];

export const PROTOTYPE_NOTICE =
  'Interactive Prototype Stage — Mobile App & Fleet Operations are currently in active development.';

export const HERO_METRICS = [
  { value: '1:135', label: 'EVs per charger in India', sub: 'vs. 1:20 global benchmark' },
  { value: '58%', label: 'Buyers hesitate on EVs', sub: 'Due to range anxiety' },
  { value: '<15 min', label: 'Target Van ETA', sub: 'On-demand mobile dispatch' },
  { value: '#1', label: 'VLaunch Pad 2025', sub: 'Winner · IIEC VIT-AP' },
];

export const ECOSYSTEM_PILLARS = [
  {
    id: 'landing',
    tag: '01 · ARCHITECTURE & VALIDATION',
    title: 'HoverCharge Platform Overview',
    desc: 'Presents the Indian EV charging bottleneck, transparent unit economics, and VLaunch Pad 2025 validation with interactive telemetry simulations.',
    highlights: [
      'Interactive Highway & Reroute Simulation',
      'Clear Problem-Solution Narrative',
      'Early Access Waitlist & Investor Story',
    ],
  },
  {
    id: 'mobile',
    tag: '02 · IN DEVELOPMENT (PROTOTYPE)',
    title: 'HoverCharge Mobile App',
    desc: 'On-demand mobile EV charging in your pocket. Drop a GPS pin anywhere on urban roads or highways, select target kWh, and track the van live.',
    highlights: [
      '1-Tap Van Dispatch (<15m Target ETA)',
      'Live IoT kWh & % SoC Telemetry',
      'UPI / Razorpay Per-kWh Billing',
    ],
  },
  {
    id: 'web',
    tag: '03 · IN DEVELOPMENT (PROTOTYPE)',
    title: 'HoverCharge Web Route Planner',
    desc: 'Station-aware AI route planner and driver command center that monitors live charger status and dynamically reroutes trips around offline stops.',
    highlights: [
      'Dynamic Station-Aware Rerouting',
      'Auto Van Rendezvous Backup',
      'Conversational AI Trip Copilot',
    ],
  },
];

export const PROBLEM_POINTS = [
  {
    num: '01',
    title: 'Severely Under-Served Grid',
    bad: '1:135 Ratio',
    desc: 'India has roughly 1 public charger per 135 EVs, compared to the 1:20 global benchmark — leaving massive urban and highway dead zones.',
  },
  {
    num: '02',
    title: 'Unreliable Fixed Stations',
    bad: '45+ min Waits',
    desc: 'Drivers frequently arrive at stations listed as "open" only to find offline chargers, incompatible connectors, or 45-minute queues.',
  },
  {
    num: '03',
    title: 'Zero On-Demand Recovery',
    bad: 'Flatbed Tow',
    desc: 'If an EV runs low away from a fixed hub, there is no on-demand service to bring 50 kW DC fast charging directly to the vehicle.',
  },
];

export const RECOGNITION = {
  badge: '1ST PLACE WINNER — VLAUNCH PAD 2025',
  title: 'Recognized by Union Minister Dr. Pemmasani Chandra Shekhar',
  organizer: 'IIEC · VIT-AP University, Amaravati',
  summary:
    'Selected #1 out of multi-university startup pitches for HoverCharge’s technical architecture, on-demand mobile charging logistics, and unit-economics viability.',
  certificateUrl: 'https://drive.google.com/file/d/1wEuhZrC7hCYjdq86LnA1EEZkBDLjqNnJ/view',
  stats: [
    { label: 'Award Rank', value: '#1 Overall' },
    { label: 'Viability Index', value: '80%' },
    { label: 'Core Tech', value: 'React · AI · IoT' },
    { label: 'Target Market', value: '₹110B India SAM' },
  ],
};

export const ECONOMICS_KPIS = [
  { label: 'Pay-per-Charge', value: '₹22/kWh', sub: '+ ₹149 mobile van dispatch fee' },
  { label: 'Priority Pass', value: '₹499/mo', sub: 'Waives dispatch fee + priority ETA' },
  { label: 'Year 1 Target', value: '₹1.75M', sub: 'Projected revenue · ₹3.58L net profit' },
  { label: 'India 2-Yr SOM', value: '₹10.2Cr', sub: 'Urban metros & highway corridors' },
];

export const FINANCIAL_CHART_DATA = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  datasets: [
    {
      type: 'bar',
      label: 'Revenue (₹)',
      data: [45000, 65000, 90000, 115000, 130000, 145000, 160000, 175000, 185000, 200000, 215000, 225000],
      backgroundColor: 'rgba(20, 22, 25, 0.85)',
      borderColor: '#141619',
      borderWidth: 1,
      borderRadius: 4,
      yAxisID: 'y',
    },
    {
      type: 'line',
      label: 'Net Profit (₹)',
      data: [-35000, -18000, -5000, 8000, 18000, 28000, 38000, 48000, 56000, 66000, 74000, 80000],
      borderColor: '#D97706',
      backgroundColor: 'rgba(217, 119, 6, 0.12)',
      borderWidth: 2.5,
      pointRadius: 4,
      pointBackgroundColor: '#D97706',
      fill: true,
      tension: 0.35,
      yAxisID: 'y',
    },
  ],
};

export const FOUNDER = {
  name: 'Dhanush Bheemsetty',
  role: 'Founder & CEO · AI Engineer & Venture Builder',
  education: 'B.Tech CSE (AI & ML) · VIT-AP University · 8.84 CGPA',
  bio: 'Sole founder & 0-to-1 builder combining enterprise Java backend experience (ex-SysIntelli Java Intern), AWS Cloud Practitioner certification, and real-time AI engineering (YOLOv8, Gemini + Zod, React) to solve India’s EV charging bottleneck.',
  credentials: [
    '1st Place — VLaunch Pad 2025 (HoverCharge)',
    'Recognized by Union Minister Dr. Pemmasani Chandra Shekhar',
    'AWS Certified Cloud Practitioner (2026–2029)',
    'Ex-SysIntelli Java Intern · B.Tech CSE (AI & ML) VIT-AP',
  ],
  email: 'dhanushbheemisetty0@gmail.com',
  phone: '+91 7989107910',
  linkedin: 'https://www.linkedin.com/in/dhanush-bheemisetty/',
  github: 'https://github.com/DHANUSH-BHEEMSETTY',
  portfolio: 'https://dhanush-portfolio-bgzf.onrender.com/',
  awardUrl: 'https://drive.google.com/file/d/1wEuhZrC7hCYjdq86LnA1EEZkBDLjqNnJ/view',
  awsUrl: 'https://drive.google.com/file/d/1W6-QZ9SQtYGLJ5f0MtmlI6Drr4ow3lCu/view?usp=sharing',
};

export const EMAILJS_CONFIG = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
};
