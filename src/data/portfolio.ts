export interface NavItem {
  id: string
  label: string
  href: string
  action?: 'scroll' | 'resume'
}

export interface SocialLink {
  id: 'github' | 'linkedin' | 'instagram'
  label: string
  handle: string | null
  url: string | null
}

export interface ProjectItem {
  id: string
  number: string
  title: string
  category: string
  year: string | null
  status: string
  summary: string
  challenge: string
  architecture: string[]
  stack: string[]
  imageSrc: string
  imageAlt: string
  visualTheme: 'aedo' | 'vision' | 'robotics'
  repoUrl: string | null
  liveUrl: string | null
}

export interface ShowcaseCardItem {
  id: string
  index: string
  title: string
  subtitle: string
  filterTag: string
  projectId: string
  imageSrc: string
}

export interface TechCategory {
  id: string
  index: string
  title: string
  subtitle: string
  items: {
    name: string
    note: string
  }[]
}

export interface ExperienceItem {
  id: string
  index: string
  role: string
  organization: string
  scope: string
  period: string | null
  description: string
  focusAreas: string[]
}

export interface HighlightItem {
  id: string
  index: string
  title: string
  context: string
  category: string
  description: string
}

export interface GalleryItem {
  id: string
  index: string
  title: string
  caption: string
  discipline: string
  imageSrc: string
  aspect: 'tall' | 'wide' | 'square'
  visualMode: 'interface' | 'vision' | 'mechanism' | 'research'
}

export interface CredentialItem {
  id: string
  index: string
  title: string
  issuer: string
  domain: string
  certificateUrl: string | null
  previewSrc: string
}

export const PORTFOLIO_IDENTITY = {
  name: 'Yogi Elfino',
  monogram: 'YE',
  subtitle: 'Developer · Research Enthusiast · Technology Explorer',
  heroDescription:
    'Building digital experiences through software engineering, creative exploration, and intelligent technologies.',
  shortIntro:
    'An Information Systems student and technology enthusiast focused on building digital experiences, developing web applications, and exploring the intersection of software, data, and intelligent systems.',
  locationShort: 'Padang, Indonesia',
  locationFull: 'Padang, West Sumatra, Indonesia',
  coordinates: '0.9471° S, 100.4172° E',
  portraitPath: '/images/portrait.jpg',
  /**
   * Set to '/resume.pdf' once you place your real CV PDF in public/resume.pdf.
   */
  resumePath: null as string | null,
  roles: [
    'Frontend Developer',
    'Information Systems Student',
    'UI/UX Enthusiast',
    'IoT & Robotics Developer',
    'Data Analytics Enthusiast',
  ],
  /**
   * Populate with your real email address when deploying (e.g. 'name@domain.com').
   * Kept null by default so no placeholder contact address is presented as real.
   */
  email: null as string | null,
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home', action: 'scroll' },
  { id: 'work', label: 'Work', href: '#work', action: 'scroll' },
  { id: 'tech-stack', label: 'Tech Stack', href: '#tech-stack', action: 'scroll' },
  { id: 'experience', label: 'Experience', href: '#experience', action: 'scroll' },
  { id: 'highlights', label: 'Highlights', href: '#highlights', action: 'scroll' },
  { id: 'gallery', label: 'Gallery', href: '#gallery', action: 'scroll' },
  { id: 'credentials', label: 'Credentials', href: '#credentials', action: 'scroll' },
  { id: 'resume', label: 'Resume', href: '#resume', action: 'resume' },
  { id: 'contact', label: 'Say Hi', href: '#contact', action: 'scroll' },
]

export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'github', label: 'GitHub', handle: null, url: null },
  { id: 'linkedin', label: 'LinkedIn', handle: null, url: null },
  { id: 'instagram', label: 'Instagram', handle: null, url: null },
]

export const WORK_FILTERS = [
  'ALL',
  'WEB SYSTEMS',
  'COMPUTER VISION',
  'IOT & ROBOTICS',
  'UI/UX',
  'RESEARCH',
] as const

export const WORK_SHOWCASE_CARDS: ShowcaseCardItem[] = [
  {
    id: 'card-aedo-main',
    index: '01',
    title: 'AEDO HOTEL SYARIAH',
    subtitle: 'Full-Stack Reservation & Operations',
    filterTag: 'WEB SYSTEMS',
    projectId: 'aedo-hotel-syariah',
    imageSrc: '/images/projects/project-01.svg',
  },
  {
    id: 'card-road-vision',
    index: '02',
    title: 'ROAD DAMAGE DETECTION',
    subtitle: 'YOLO Computer Vision Research',
    filterTag: 'COMPUTER VISION',
    projectId: 'road-damage-detection',
    imageSrc: '/images/projects/project-02.svg',
  },
  {
    id: 'card-iot-mcu',
    index: '03',
    title: 'IOT & ROBOTICS CORE',
    subtitle: 'Arduino & Sensor Control Loop',
    filterTag: 'IOT & ROBOTICS',
    projectId: 'iot-robotics-projects',
    imageSrc: '/images/projects/project-03.svg',
  },
  {
    id: 'card-aedo-ops',
    index: '04',
    title: 'HOSPITALITY OPS UI',
    subtitle: 'Check-In, Payments & Housekeeping',
    filterTag: 'UI/UX',
    projectId: 'aedo-hotel-syariah',
    imageSrc: '/images/projects/project-04.svg',
  },
  {
    id: 'card-vision-dataset',
    index: '05',
    title: 'SURFACE DATASET PIPELINE',
    subtitle: 'Cross-Condition Generalization',
    filterTag: 'RESEARCH',
    projectId: 'road-damage-detection',
    imageSrc: '/images/projects/project-05.svg',
  },
  {
    id: 'card-oase-mech',
    index: '06',
    title: 'OASE 3 MECHANISM',
    subtitle: 'Precision Linkage & Actuation',
    filterTag: 'IOT & ROBOTICS',
    projectId: 'iot-robotics-projects',
    imageSrc: '/images/projects/project-06.svg',
  },
  {
    id: 'card-sensor-stream',
    index: '07',
    title: 'EMBEDDED TELEMETRY',
    subtitle: 'Closed-Loop Sensor Automation',
    filterTag: 'IOT & ROBOTICS',
    projectId: 'iot-robotics-projects',
    imageSrc: '/images/projects/project-07.svg',
  },
  {
    id: 'card-architecture',
    index: '08',
    title: 'SYSTEM ARCHITECTURE',
    subtitle: 'Software, Data & Intelligent Hardware',
    filterTag: 'WEB SYSTEMS',
    projectId: 'aedo-hotel-syariah',
    imageSrc: '/images/projects/project-08.svg',
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aedo-hotel-syariah',
    number: '01',
    title: 'AEDO HOTEL SYARIAH',
    category: 'Full-Stack Web System',
    year: null,
    status: 'Production Architecture',
    summary:
      'Hotel reservation and operational management system uniting guest booking workflows, live room availability, payment tracking, and housekeeping coordination.',
    challenge:
      'Hospitality operations require synchronized state across front-desk reservations, room readiness, and financial records without creating friction for staff or guests.',
    architecture: [
      'RESTful Laravel backend managing booking lifecycle, room inventory, and payment state transitions',
      'Modular React frontend tailored for fast front-desk check-in, availability matrices, and daily housekeeping status',
      'Relational MySQL schema designed for reservation integrity and auditability',
    ],
    stack: ['Laravel', 'React', 'PHP', 'MySQL', 'REST API', 'Tailwind CSS'],
    imageSrc: '/images/projects/aedo-hotel.webp',
    imageAlt: 'AEDO Hotel Syariah reservation and operational management interface',
    visualTheme: 'aedo',
    repoUrl: null,
    liveUrl: null,
  },
  {
    id: 'road-damage-detection',
    number: '02',
    title: 'ROAD DAMAGE DETECTION',
    category: 'Computer Vision Research',
    year: null,
    status: 'Applied Research',
    summary:
      'Automated road damage detection research built on curated surface image datasets, concentrating on model development and cross-condition generalization.',
    challenge:
      'Road surface defects vary dramatically across asphalt textures, lighting angles, shadows, and camera viewpoints—making model generalization the core engineering bottleneck.',
    architecture: [
      'Dataset curation and annotation pipeline targeting diverse surface defect classes',
      'YOLO-based object detection training and iterative hyperparameter validation',
      'Evaluation centered on precision/recall balance and robustness under unseen road conditions',
    ],
    stack: ['Python', 'Computer Vision', 'YOLO', 'Data Analytics'],
    imageSrc: '/images/projects/road-damage.webp',
    imageAlt: 'Road damage detection computer vision inference visualization',
    visualTheme: 'vision',
    repoUrl: null,
    liveUrl: null,
  },
  {
    id: 'iot-robotics-projects',
    number: '03',
    title: 'IOT & ROBOTICS PROJECTS',
    category: 'Embedded Systems & Hardware',
    year: null,
    status: 'Hardware Prototypes',
    summary:
      'Embedded systems, sensor integration, robotics, and automation prototypes bridging microcontroller firmware with physical actuation and telemetry.',
    challenge:
      'Reliable physical computing demands deterministic sensor sampling, noise-resilient control loops, and thoughtful mechanical design under tight power and timing budgets.',
    architecture: [
      'Arduino-based embedded control loops integrating environmental and motion sensors',
      'Mechanical actuator coordination and custom mechanism prototyping',
      'Automated feedback routines connecting physical hardware states to monitoring interfaces',
    ],
    stack: ['Arduino', 'Embedded Systems', 'Sensors', 'Robotics', 'Automation'],
    imageSrc: '/images/projects/iot-robotics.webp',
    imageAlt: 'IoT and Robotics hardware control and sensor telemetry schematic',
    visualTheme: 'robotics',
    repoUrl: null,
    liveUrl: null,
  },
]

export const TECH_STACK: TechCategory[] = [
  {
    id: 'frontend',
    index: '01',
    title: 'Frontend Development',
    subtitle: 'Interfaces, Interaction & Design Systems',
    items: [
      { name: 'HTML', note: 'Semantic structure & accessibility' },
      { name: 'CSS', note: 'Editorial layout, grid & motion' },
      { name: 'JavaScript', note: 'Interactive state & browser APIs' },
      { name: 'React', note: 'Component-driven web applications' },
      { name: 'Tailwind CSS', note: 'Tokenized dark UI architecture' },
    ],
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend Development',
    subtitle: 'Application Logic & Service Boundaries',
    items: [
      { name: 'Laravel', note: 'Structured MVC & domain workflows' },
      { name: 'PHP', note: 'Server-side business logic' },
      { name: 'REST API', note: 'Clean resource contracts & JSON flows' },
    ],
  },
  {
    id: 'database',
    index: '03',
    title: 'Database',
    subtitle: 'Persistence & Relational Integrity',
    items: [{ name: 'MySQL', note: 'Normalized schemas & transactional queries' }],
  },
  {
    id: 'data-ai',
    index: '04',
    title: 'Data Analytics & Computer Vision',
    subtitle: 'Analytical Modeling & Visual Intelligence',
    items: [
      { name: 'Python', note: 'Data pipelines & model experimentation' },
      { name: 'Data Analytics', note: 'Exploratory analysis & insight extraction' },
      { name: 'Computer Vision', note: 'Image preprocessing & defect detection' },
      { name: 'YOLO', note: 'Real-time object localization models' },
    ],
  },
  {
    id: 'iot-robotics',
    index: '05',
    title: 'IoT & Robotics',
    subtitle: 'Physical Computing & Autonomous Systems',
    items: [
      { name: 'Arduino', note: 'Microcontroller firmware & I/O control' },
      { name: 'Embedded Systems', note: 'Low-level hardware-software integration' },
      { name: 'Sensors', note: 'Signal acquisition & calibration' },
      { name: 'Robotics', note: 'Actuation, kinematics & mechanism design' },
      { name: 'Automation', note: 'Closed-loop operational control' },
    ],
  },
]

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'tipd-intern',
    index: '01',
    role: 'Programmer Intern',
    organization: 'TIPD UIN Imam Bonjol Padang',
    scope: 'Information Technology & Database Center',
    period: null,
    description:
      'Contributed to campus digital systems and software engineering workflows within the university technology and database unit, applying full-stack web development practices to institutional needs.',
    focusAreas: ['Web Application Development', 'Institutional Systems', 'Database Workflows'],
  },
  {
    id: 'head-research-innovation',
    index: '02',
    role: 'Head of Research and Student Innovation',
    organization: 'Faculty of Science and Technology',
    scope: 'Academic Leadership & Research Coordination',
    period: null,
    description:
      'Led faculty-level student research and innovation initiatives, fostering technical exploration, interdisciplinary collaboration, and applied engineering projects among students.',
    focusAreas: ['Research Direction', 'Student Innovation', 'Technical Mentorship'],
  },
  {
    id: 'chairman-ukf-iot',
    index: '03',
    role: 'Chairman',
    organization: 'UKF IoT & Robotics',
    scope: 'Student Engineering Organization',
    period: null,
    description:
      'Directed organizational strategy, hands-on hardware workshops, and robotics prototyping programs, cultivating an active engineering community focused on embedded systems and automation.',
    focusAreas: ['Robotics Prototyping', 'IoT Engineering', 'Community Leadership'],
  },
]

export const HIGHLIGHTS: HighlightItem[] = [
  {
    id: 'oase-3-award',
    index: '01',
    title: 'Best Robot Mechanism Award — OASE 3',
    context: 'OASE 3 Competition',
    category: 'Robotics Recognition',
    description:
      'Recognized for mechanical engineering design and actuation precision in robotics competition, balancing structural reliability with functional motion.',
  },
  {
    id: 'mtsn-instructor',
    index: '02',
    title: 'Robotics and AI Training Instructor',
    context: 'MTsN 03 Lima Puluh Kota',
    category: 'Education & Outreach',
    description:
      'Designed and delivered foundational robotics and artificial intelligence training sessions, translating embedded systems and AI concepts into hands-on student learning.',
  },
  {
    id: 'student-research-innovation',
    index: '03',
    title: 'Student Research & Innovation Activities',
    context: 'Faculty of Science and Technology',
    category: 'Research Ecosystem',
    description:
      'Active involvement in cultivating applied research culture across software engineering, computer vision, data analytics, and intelligent hardware systems.',
  },
]

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gallery-aedo',
    index: 'G—01',
    title: 'Hospitality System Interface Architecture',
    caption: 'Operational reservation matrix and room availability workflow study for AEDO Hotel Syariah.',
    discipline: 'Web Systems',
    imageSrc: '/images/gallery/study-01.webp',
    aspect: 'wide',
    visualMode: 'interface',
  },
  {
    id: 'gallery-vision',
    index: 'G—02',
    title: 'Surface Defect Localization Pipeline',
    caption: 'Computer vision bounding-box analysis and dataset generalization experiments for road inspection.',
    discipline: 'Computer Vision',
    imageSrc: '/images/gallery/study-02.webp',
    aspect: 'tall',
    visualMode: 'vision',
  },
  {
    id: 'gallery-robotics',
    index: 'G—03',
    title: 'Mechatronic & Sensor Prototype Bench',
    caption: 'Embedded microcontroller telemetry, actuator kinematics, and hardware integration studies.',
    discipline: 'IoT & Robotics',
    imageSrc: '/images/gallery/study-03.webp',
    aspect: 'square',
    visualMode: 'mechanism',
  },
  {
    id: 'gallery-innovation',
    index: 'G—04',
    title: 'Robotics & AI Training Outreach',
    caption: 'Delivering foundational robotics and AI training sessions at MTsN 03 Lima Puluh Kota.',
    discipline: 'Education & Outreach',
    imageSrc: '/images/gallery/study-04.webp',
    aspect: 'wide',
    visualMode: 'research',
  },
  {
    id: 'gallery-oase',
    index: 'G—05',
    title: 'OASE 3 Robot Mechanism Study',
    caption: 'Mechanical actuation and precision linkage architecture recognized with Best Robot Mechanism Award.',
    discipline: 'Robotics Award',
    imageSrc: '/images/gallery/study-05.webp',
    aspect: 'tall',
    visualMode: 'mechanism',
  },
  {
    id: 'gallery-campus',
    index: 'G—06',
    title: 'Institutional Systems & Research',
    caption: 'Full-stack software workflows at TIPD UIN Imam Bonjol Padang and student innovation leadership.',
    discipline: 'Systems & Leadership',
    imageSrc: '/images/gallery/study-06.webp',
    aspect: 'wide',
    visualMode: 'interface',
  },
]

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'bnsp-data-analyst',
    index: '01',
    title: 'BNSP Data Analyst',
    issuer: 'Badan Nasional Sertifikasi Profesi (BNSP)',
    domain: 'Data Analytics & Competency',
    certificateUrl: null,
    previewSrc: '/images/certificates/bnsp-data-analyst.webp',
  },
  {
    id: 'cisco-networking-basic',
    index: '02',
    title: 'Cisco Networking Basic',
    issuer: 'Cisco Networking Academy',
    domain: 'Network Foundations',
    certificateUrl: null,
    previewSrc: '/images/certificates/cisco-networking-basic.webp',
  },
  {
    id: 'fortinet-network-fundamentals',
    index: '03',
    title: 'Fortinet Network Fundamentals',
    issuer: 'Fortinet Training Institute',
    domain: 'Network Security',
    certificateUrl: null,
    previewSrc: '/images/certificates/fortinet-network-fundamentals.webp',
  },
  {
    id: 'huawei-ai-basic',
    index: '04',
    title: 'Huawei AI Basic Overview',
    issuer: 'Huawei ICT Academy',
    domain: 'Artificial Intelligence',
    certificateUrl: null,
    previewSrc: '/images/certificates/huawei-ai-basic.webp',
  },
]
