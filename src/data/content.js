// All static content for HoverCharge website

export const NAV_LINKS = [
  { href: '#problem', label: 'The Problem' },
  { href: '#solution', label: 'Features' },
  { href: '#ai-tools', label: 'AI Tools' },
  { href: '#market', label: 'Market' },
  { href: '#financials', label: 'Financials' },
  { href: '#roadmap', label: 'Roadmap' },
  { href: '#contact', label: 'Contact' },
  { href: '#team', label: 'Team' },
];

export const TICKER_ITEMS = [
  'RANGE ANXIETY SOLVED',
  'ON-DEMAND EV CHARGING',
  '1:135 EVS PER CHARGER IN INDIA',
  'AI-POWERED ROUTING',
  '58% BUYERS HESITATE',
  'MOBILE CHARGING VANS',
  'REAL-TIME STATION DATA',
  'IOT-POWERED MONITORING',
  'SEAMLESS BOOKING & PAYMENTS',
  '₹1.75M PROJECTED YEAR 1',
  'BENGALURU PILOT LAUNCH',
];

export const HERO_STATS = [
  { label: 'EVs per charger in India', value: '1:135', highlight: true },
  { label: 'Global recommended ratio', value: '1:20', strike: true },
  { label: 'Potential buyers hesitate', value: '58%', highlight: true },
];

export const FEATURES = [
  { num: '01', title: 'On-Demand Mobile Charging', detail: 'Vans to you', desc: 'Charging vans delivered to your location, eliminating the need to find a station.' },
  { num: '02', title: 'AI-Based Route Optimization', detail: 'Smart routing', desc: 'Smart algorithms find the fastest route to you or the nearest available station, saving time and energy.' },
  { num: '03', title: 'Real-Time Station Availability', detail: 'Live data', desc: 'Live data on station status, charger type, and wait times, all within the app.', highlight: true },
  { num: '04', title: 'Seamless Booking & Payments', detail: 'In-app', desc: 'Easy in-app booking for both fixed stations and mobile vans with integrated digital payments.' },
  { num: '05', title: 'IoT-Powered Monitoring', detail: 'Always on', desc: 'Ensures reliability and provides accurate, real-time data for the entire network.' },
];

export const BENEFITS = [
  { type: 'Functional', desc: 'Find chargers instantly, plan trips hassle-free, and eliminate range anxiety with real-time updates.' },
  { type: 'Emotional', desc: 'Feel confident on long trips, reduce stress over charging delays, and enjoy reliable convenience.' },
  { type: 'Social', desc: 'Gain recognition as an eco-conscious individual and inspire others to adopt sustainable transport.' },
];

export const MARKET_STATS = [
  { label: 'Total Addressable Market', value: '₹320B', color: 'lime' },
  { label: 'Serviceable Available Market', value: '₹85B', color: 'cyan' },
  { label: 'Serviceable Obtainable Market', value: '₹12B', color: 'signal' },
];

export const MARKET_CHART_DATA = {
  labels: ['TAM', 'SAM', 'SOM'],
  datasets: [{
    label: 'Market Size (₹ Billion)',
    data: [320, 85, 12],
    backgroundColor: ['rgba(198,240,60,0.85)', 'rgba(75,208,192,0.8)', 'rgba(255,90,54,0.75)'],
    borderColor: ['#C6F03C', '#4BD0C0', '#FF5A36'],
    borderWidth: 2,
    borderRadius: 0,
  }],
};

export const COMPETITORS = [
  { num: '01', name: 'Tata Power EZ', type: 'Indirect', weakness: 'Tech limitations, service issues' },
  { num: '02', name: 'VoltUp', type: 'Indirect', weakness: 'Battery swap focus, limited network' },
  { num: '03', name: 'SparXcharge', type: 'Direct', weakness: 'No on-demand mobile charging or AI routing' },
];

export const FINANCIAL_CHART_DATA = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  datasets: [
    {
      type: 'bar',
      label: 'Revenue (₹)',
      data: [50000, 80000, 120000, 160000, 180000, 200000, 220000, 240000, 260000, 280000, 300000, 340000],
      backgroundColor: 'rgba(198,240,60,0.25)',
      borderColor: '#C6F03C',
      borderWidth: 1,
      borderRadius: 0,
      yAxisID: 'y',
    },
    {
      type: 'line',
      label: 'Net Profit (₹)',
      data: [-30000, -15000, 5000, 25000, 40000, 60000, 75000, 90000, 110000, 130000, 155000, 190000],
      borderColor: '#4BD0C0',
      backgroundColor: 'rgba(75,208,192,0.06)',
      borderWidth: 2,
      pointRadius: 5,
      pointBackgroundColor: '#4BD0C0',
      fill: true,
      tension: 0.4,
      yAxisID: 'y',
    },
  ],
};

export const FINANCIAL_KPIS = [
  { label: 'Revenue Model', value: 'Pay-per-Use', sub: '₹10/min' },
  { label: 'Subscription', value: '₹499/month', sub: 'Unlimited access' },
  { label: 'Year 1 Revenue', value: '₹1.75M', sub: 'Projected' },
  { label: 'Break-Even', value: 'Month 3', sub: 'March' },
];

export const ROADMAP_PHASES = [
  {
    phase: 'Months 1–3',
    title: 'Foundation & MVP',
    desc: 'Build and test the Minimum Viable Product with early users, gather feedback, and launch the initial marketing website. Secure initial seed funding.',
    funds: '₹6 Lakh',
  },
  {
    phase: 'Months 4–6',
    title: 'Beta Launch & Partnerships',
    desc: 'Incorporate the company, launch the app in closed beta, and establish strategic partnerships with businesses and EV manufacturers.',
    funds: '₹3 Lakh',
  },
  {
    phase: 'Months 7–9',
    title: 'Pilot Launch & Operations',
    desc: 'Initiate pilot launch in Bengaluru. Deploy the first fleet of mobile charging vans and begin tracking key performance metrics.',
    funds: '₹10 Lakh',
  },
  {
    phase: 'Months 10–12',
    title: 'Scale & Expand',
    desc: 'Full public launch. Expand operations, hire key personnel, protect intellectual property. Begin planning metro expansion.',
    funds: '₹6 Lakh',
  },
];

export const TEAM_MEMBERS = [
  {
    name: 'D. Srinivasa Rao',
    role: 'CEO',
    degree: 'B.Tech — Data Analytics',
    desc: "Leads strategy, market positioning, and stakeholder relations for HoverCharge's India-first EV charging mission.",
  },
  {
    name: 'B. Dhanush',
    role: 'CTO',
    degree: 'B.Tech — AI & ML',
    desc: 'Architects the AI routing engine, IoT integration layer, and the full-stack platform powering HoverCharge.',
  },
];

export const CONTACT_INFO = {
  location: 'VIT-AP University, Amaravati',
  email: 'dhanushbheemisetty0@gmail.com',
};

export const EMAILJS_CONFIG = {
  serviceId: 'YOUR_SERVICE_ID',
  templateId: 'YOUR_TEMPLATE_ID',
  publicKey: 'YOUR_PUBLIC_KEY',
};
