export interface SectionMeta {
  id: string;
  label: string;
  shortLabel: string;
  range: [number, number];
  checkpoint: number;
}

export const JOURNEY_SECTIONS: SectionMeta[] = [
  { id: 'hero', label: 'The Starting Point', shortLabel: 'Start', range: [0.0, 0.11], checkpoint: 0.0 },
  { id: 'about', label: 'The Ascent', shortLabel: 'About', range: [0.11, 0.24], checkpoint: 0.16 },
  { id: 'services', label: 'Navigate the Possibilities', shortLabel: 'Services', range: [0.24, 0.40], checkpoint: 0.31 },
  { id: 'process', label: 'Overcoming Complexity', shortLabel: 'Process', range: [0.40, 0.56], checkpoint: 0.48 },
  { id: 'portfolio', label: 'The Achievement Gallery', shortLabel: 'Portfolio', range: [0.56, 0.72], checkpoint: 0.63 },
  { id: 'impact', label: 'The Summit', shortLabel: 'Impact', range: [0.72, 0.84], checkpoint: 0.78 },
  { id: 'testimonials', label: 'The Checkpoint', shortLabel: 'Voices', range: [0.84, 0.92], checkpoint: 0.88 },
  { id: 'contact', label: 'The Final Destination', shortLabel: 'Contact', range: [0.92, 1.0], checkpoint: 0.98 },
];

export interface AboutMilestone {
  index: string;
  title: string;
  metric: string;
  detail: string;
  progressThreshold: number;
}

export const ABOUT_MILESTONES: AboutMilestone[] = [
  {
    index: '01',
    title: 'Architectural Rigor',
    metric: '12 Years in Production',
    detail: 'Founded by systems engineers and industrial designers who treat software as load-bearing infrastructure rather than disposable screens.',
    progressThreshold: 0.12,
  },
  {
    index: '02',
    title: 'Precision Velocity',
    metric: '42 Enterprise Launches',
    detail: 'We eliminate organizational friction between product strategy, visual craft, and distributed systems engineering.',
    progressThreshold: 0.16,
  },
  {
    index: '03',
    title: 'Enduring Craft',
    metric: '99.98% Platform Uptime',
    detail: 'Every interface, API, and spatial environment is engineered to stay legible, fast, and resilient under real-world scale.',
    progressThreshold: 0.20,
  },
];

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  mechanic: string;
  summary: string;
  deliverables: string[];
  outcome: string;
  progressRange: [number, number];
}

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'product-architecture',
    index: '01',
    title: 'Digital Product Architecture',
    mechanic: 'Gap Leap',
    summary: 'Full-lifecycle web platforms, design systems, and real-time operational workspaces engineered for clarity and speed.',
    deliverables: ['Design Systems', 'TypeScript Frontends', 'Real-Time State'],
    outcome: '38% faster release cadence across multi-team orgs',
    progressRange: [0.24, 0.28],
  },
  {
    id: 'spatial-web',
    index: '02',
    title: 'Interactive & Spatial Experiences',
    mechanic: 'Speed Vault',
    summary: 'WebGL environments, product configurators, and editorial storytelling platforms built to run smoothly across desktop and mobile.',
    deliverables: ['Three.js & WebGL', 'Scroll Choreography', '60 FPS Optimization'],
    outcome: '3.4x average session engagement on flagship launches',
    progressRange: [0.28, 0.32],
  },
  {
    id: 'platform-engineering',
    index: '03',
    title: 'Cloud & Systems Engineering',
    mechanic: 'Wall Run',
    summary: 'Resilient APIs, event-driven pipelines, and zero-downtime migrations designed for regulated enterprise workloads.',
    deliverables: ['Distributed APIs', 'Observability', 'Security Hardening'],
    outcome: '62% reduction in p95 latency after re-architecture',
    progressRange: [0.32, 0.36],
  },
  {
    id: 'growth-strategy',
    index: '04',
    title: 'Product Strategy & Technical Audit',
    mechanic: 'Precision Balance',
    summary: 'Executable technical roadmaps, UX friction diagnostics, and conversion architecture grounded in live telemetry.',
    deliverables: ['Architecture Audits', 'Conversion Flows', 'Executive Roadmaps'],
    outcome: '+140% qualified enterprise pipeline within two quarters',
    progressRange: [0.36, 0.40],
  },
];

export interface ProcessStage {
  step: string;
  title: string;
  obstacle: string;
  description: string;
  artifact: string;
  progressRange: [number, number];
}

export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: '01',
    title: 'Discover',
    obstacle: 'Monolith Gate',
    description: 'Stakeholder interviews, codebase forensics, and user-flow telemetry expose the real structural bottlenecks.',
    artifact: 'Systems Diagnostic Brief',
    progressRange: [0.40, 0.432],
  },
  {
    step: '02',
    title: 'Strategize',
    obstacle: 'Stepped Plinths',
    description: 'We map the shortest high-leverage path across technical debt, brand positioning, and release milestones.',
    artifact: 'Architecture & Delivery Blueprint',
    progressRange: [0.432, 0.464],
  },
  {
    step: '03',
    title: 'Design',
    obstacle: 'Lintel Slide',
    description: 'Interactive prototypes, typographic hierarchy, and spatial motion studies tested directly in the browser.',
    artifact: 'Interactive Component Spec',
    progressRange: [0.464, 0.496],
  },
  {
    step: '04',
    title: 'Develop',
    obstacle: 'Double Hurdle Vault',
    description: 'Tight weekly engineering sprints with automated verification, performance budgets, and zero-compromise code review.',
    artifact: 'Production Release Candidate',
    progressRange: [0.496, 0.528],
  },
  {
    step: '05',
    title: 'Deliver',
    obstacle: 'Summit Launch',
    description: 'Staged rollouts, team enablement, documentation, and post-launch telemetry tuning for sustained momentum.',
    artifact: 'Operational Handover & SLA',
    progressRange: [0.528, 0.56],
  },
];

export interface CaseStudy {
  id: string;
  client: string;
  sector: string;
  year: string;
  title: string;
  summary: string;
  impactMetric: string;
  challenge: string;
  solution: string;
  results: string[];
  accentTag: string;
  progressCenter: number;
}

export const PORTFOLIO_CASES: CaseStudy[] = [
  {
    id: 'kestrel-robotics',
    client: 'Kestrel Autonomous',
    sector: 'Industrial Robotics',
    year: '2026',
    title: 'Real-Time Fleet Command & Spatial Twin',
    summary: 'Unified 3D warehouse telemetry and operator dispatch workspace replacing four fragmented legacy tools.',
    impactMetric: '-47% Incident Triage Time',
    challenge: 'Warehouse operators had to cross-reference 2D floor maps, raw logs, and camera feeds during autonomous fleet stalls.',
    solution: 'Built a single-canvas WebGL spatial twin synchronized with live WebSocket telemetry and one-click intervention paths.',
    results: [
      '47% faster stall resolution across 14 fulfillment centers',
      '60 FPS rendering with 400+ tracked autonomous units',
      'Zero-training adoption by shift supervisors in week one',
    ],
    accentTag: 'Spatial Web · Telemetry',
    progressCenter: 0.59,
  },
  {
    id: 'meridian-capital',
    client: 'Meridian Treasury',
    sector: 'Institutional FinTech',
    year: '2025',
    title: 'Cross-Border Liquidity Execution Terminal',
    summary: 'High-density institutional treasury interface processing $4.8B in monthly FX settlements with sub-second clarity.',
    impactMetric: '$4.8B Monthly Volume',
    challenge: 'Legacy portal timeouts and cluttered multi-tab tables caused manual verification delays for corporate treasurers.',
    solution: 'Re-engineered the execution workflow around keyboard-first triage, tabular numeric discipline, and deterministic state.',
    results: [
      '99.99% settlement workflow completion rate',
      '64% reduction in average ticket execution steps',
      'SOC 2 Type II compliant audit trail built into every action',
    ],
    accentTag: 'Product Architecture · FinTech',
    progressCenter: 0.64,
  },
  {
    id: 'helio-mobility',
    client: 'Helio Mobility',
    sector: 'Electric Aviation',
    year: '2026',
    title: 'Interactive Flagship Launch & Reservation Platform',
    summary: 'Scroll-choreographed 3D product storytelling platform driving institutional and private fleet reservations.',
    impactMetric: '+185% Qualified Inquiries',
    challenge: 'Technical whitepapers failed to communicate aircraft ergonomics and range economics to non-engineer buyers.',
    solution: 'Designed an architectural digital showcase integrating live range modeling with tactile 3D cabin exploration.',
    results: [
      '+185% qualified fleet inquiries in first 90 days',
      '4m 18s median dwell time across desktop and tablet',
      'Sub-1.2s Largest Contentful Paint on global edge CDN',
    ],
    accentTag: 'Interactive Launch · 3D',
    progressCenter: 0.69,
  },
];

export interface ImpactMetric {
  value: string;
  label: string;
  context: string;
}

export const IMPACT_METRICS: ImpactMetric[] = [
  {
    value: '$1.4B+',
    label: 'Client Enterprise Value Unlocked',
    context: 'Measured across flagship product launches and platform modernizations since 2021',
  },
  {
    value: '140%',
    label: 'Median Pipeline Lift',
    context: 'Qualified inbound enterprise conversions within 6 months of launch',
  },
  {
    value: '60 FPS',
    label: 'Spatial Runtime Standard',
    context: 'Sustained frame pacing across WebGL storytelling and real-time operational UIs',
  },
  {
    value: '4.9 / 5',
    label: 'Multi-Year Partner Retention',
    context: 'Clients extending Strata across three or more consecutive product cycles',
  },
];

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  company: string;
  outcome: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote: 'Strata turned a dense operational bottleneck into the clearest interface our dispatch engineers have ever used. Adoption across fourteen facilities took less than a week.',
    author: 'Elena Vance',
    role: 'VP of Autonomous Operations',
    company: 'Kestrel Autonomous',
    outcome: '47% faster incident resolution',
  },
  {
    quote: 'They operate like structural architects, not a typical agency. Every typography choice, state transition, and API boundary was reasoned through before a single line shipped.',
    author: 'Marcus Lindqvist',
    role: 'Chief Product Officer',
    company: 'Meridian Treasury',
    outcome: '$4.8B monthly settlement throughput',
  },
  {
    quote: 'Our flagship launch needed to feel monumental without sacrificing load speed or accessibility. Strata delivered both an unforgettable journey and a 185% lift in qualified leads.',
    author: 'Nadia Okafor',
    role: 'Head of Brand & Digital',
    company: 'Helio Mobility',
    outcome: '+185% fleet inquiries in 90 days',
  },
];

export interface DiscoveryNote {
  id: string;
  index: string;
  title: string;
  locationLabel: string;
  body: string;
  position: [number, number, number];
}

export const DISCOVERY_NOTES: DiscoveryNote[] = [
  {
    id: 'principle-minimalism',
    index: 'Field Note 01',
    title: 'Structural Minimalism',
    locationLabel: 'The Ascent · Plinth II',
    body: 'Great architecture removes everything that does not carry weight. In digital systems, whitespace and restraint are what allow complex capabilities to feel effortless.',
    position: [-2.4, 5.2, -21.5],
  },
  {
    id: 'principle-momentum',
    index: 'Field Note 02',
    title: 'Kinetic Continuity',
    locationLabel: 'Services · Wall-Run Span',
    body: 'Transition states are not decoration—they preserve spatial orientation. When software responds deterministically to user intent, velocity increases without cognitive load.',
    position: [3.2, 8.9, -46.5],
  },
  {
    id: 'principle-scale',
    index: 'Field Note 03',
    title: 'Monumental Perspective',
    locationLabel: 'The Summit · Ziggurat Terrace',
    body: 'Every granular engineering decision compounds upward. From the first foundation plinth to the summit overlook, consistency across scale defines enduring brands.',
    position: [2.6, 17.5, -109.0],
  },
];
