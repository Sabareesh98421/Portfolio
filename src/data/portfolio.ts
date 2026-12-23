export type ProjectCategory = 'all' | 'ai-engineering' | 'systems-rust' | 'cli-concurrency';

export type ExperienceTrack = 'all' | 'engineering' | 'qa-reliability' | 'study';

export type FamiliarityClassification =
  | 'Professional Experience'
  | 'Hands-on Projects'
  | 'Prototype / Exploration'
  | 'Technical Practice';

export type ProjectInventoryStatus = 'professional' | 'project' | 'prototype';

export interface ProjectInventoryItem {
  id: string;
  name: string;
  status: ProjectInventoryStatus;
  classification: Exclude<FamiliarityClassification, 'Technical Practice'>;
  summary: string;
  techSummary: string;
  technologies: string[];
  featuredProjectId?: string;
  note?: string;
}

export interface DistributionCategoryDefinition {
  id:
    | 'languages'
    | 'frontend'
    | 'backend'
    | 'databases-storage'
    | 'ai-llm'
    | 'automation-browser'
    | 'infra-devops';
  title: string;
  description: string;
  skills: string[];
}

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  role: string;
  detail: string;
  x: number;
  y: number;
  width: number;
  height: number;
  accent?: boolean;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ProjectCaseStudy {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  categories: Exclude<ProjectCategory, 'all'>[];
  summary: string;
  problemContext: string;
  architecturalApproach: string;
  technologies: string[];
  keyWork: string[];
  invariants: string[];
  tradeoff: string;
  reliabilityNote: string;
  repository: {
    visibility: 'private';
    label: string;
    configuredUrl: string | null;
    note: string;
  };
  architecture: {
    viewBoxWidth: number;
    viewBoxHeight: number;
    caption: string;
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
  };
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  period: string;
  startYM: string;
  endYM: string | null;
  track: Exclude<ExperienceTrack, 'all'>;
  highlights: string[];
  technologies: string[];
}

export interface CapabilityGroup {
  id: string;
  title: string;
  description: string;
  skills: string[];
}

export interface TechnicalNote {
  id: string;
  index: string;
  title: string;
  topic: string;
  excerpt: string;
  readTime: string;
  relatedProjectId?: string;
  sections: {
    heading: string;
    body: string;
  }[];
}

export interface PhilosophyPrinciple {
  index: string;
  title: string;
  summary: string;
}

export const HERO_MEDIA = {
  portrait: '/assets/images/padmanabhan_cutout.png',
  workspaceStudy: '/src/assets/images/editorial_workspace_study_1797940834324.jpg',
  architectureForms: '/src/assets/images/editorial_architecture_forms_1797940835274.jpg',
} as const;

export const PROFILE = {
  name: 'Padmanabhan S',
  shortMark: 'Padmanabhan S',
  title: 'Software Engineer | System Design & Application Architecture',
  location: 'Bengaluru, India',
  heroHeadline: 'Engineering systems. Understanding complexity.',
  supportingStatement:
    'I enjoy understanding complex problems, questioning architectural decisions and building reliable software systems.',
  introduction:
    'I build AI applications and full-stack systems in TypeScript and Rust. My interests span multi-model AI orchestration, application architecture, backend engineering and software reliability.',
  philosophyLead:
    'Software fails most often at its boundaries — between models and reviewers, between UI state and persistence, between concurrent workers and the caller expecting predictable order.',
  philosophyBody:
    'My approach starts with decomposing a problem until its invariants are visible. Rather than layering abstractions prematurely, I prefer clear separation between interfaces, orchestration logic, and storage transactions so each piece can be reasoned about, tested independently, and replaced without cascading rewrites.',
  education: {
    degree: 'Bachelor of Computer Applications (BCA)',
    institution: 'Sri Paramakalyani College',
    year: '2022',
  },
  contact: {
    directChannelLabel: 'Direct email shared upon inquiry',
    githubNote: 'Private source repositories — walkthroughs available on request',
    linkedinNote: 'Connect directly via the inquiry composer',
    location: 'Bengaluru, India · IST (UTC+5:30)',
    availabilityNote:
      'Open to conversations around AI engineering, system design, application architecture, and reliability-focused roles.',
  },
};

export const DISCIPLINE_RIBBON = [
  'Multi-Model AI Orchestration',
  'System Design',
  'Rust & TypeScript',
  'Offline-First Transactions',
  'Bounded Concurrency',
  'API Contract Testing',
  'URL-Driven State',
] as const;

export interface ContactIntentOption {
  id: 'role' | 'walkthrough' | 'architecture' | 'general';
  label: string;
  defaultSubject: string;
}

export const CONTACT_INTENTS: ContactIntentOption[] = [
  {
    id: 'role',
    label: 'Engineering Role',
    defaultSubject: 'Opportunity — Systems / AI Engineering',
  },
  {
    id: 'walkthrough',
    label: 'Project Walkthrough',
    defaultSubject: 'Architecture walkthrough request',
  },
  {
    id: 'architecture',
    label: 'Architecture Discussion',
    defaultSubject: 'Technical question on system design',
  },
  {
    id: 'general',
    label: 'General Note',
    defaultSubject: 'Hello Padmanabhan',
  },
];

export const PHILOSOPHY_PRINCIPLES: PhilosophyPrinciple[] = [
  {
    index: '01',
    title: 'Question boundaries first',
    summary:
      'Before selecting a framework or service layout, isolate what owns state, what can fail independently, and where contracts must remain strict.',
  },
  {
    index: '02',
    title: 'Design for partial failure',
    summary:
      'External models time out, connections drop mid-stream, and writes fail halfway through. Transactions, event replay, and failure isolation turn surprises into recoverable states.',
  },
  {
    index: '03',
    title: 'Keep systems legible',
    summary:
      'Predictable URL state, bounded concurrency, and clear layered modules allow engineers to inspect behaviour directly without fighting hidden side effects.',
  },
];

export const PROJECT_CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai-engineering', label: 'AI Engineering' },
  { id: 'systems-rust', label: 'Systems & Rust' },
  { id: 'cli-concurrency', label: 'CLI & Concurrency' },
];

export const PROJECT_INVENTORY: ProjectInventoryItem[] = [
  {
    id: 'star-backend',
    name: 'STAR-Backend',
    status: 'project',
    classification: 'Hands-on Projects',
    summary:
      'Multi-model AI orchestration backend and web client with Playwright dispatch, Prisma 7, Redis/Valkey, and WebSocket streaming.',
    techSummary: 'TypeScript · Elysia',
    technologies: [
      'Bun',
      'TypeScript',
      'Elysia',
      'Nuxt 4',
      'Vue 3',
      'PostgreSQL',
      'Prisma 7',
      'Redis',
      'Valkey',
      'Playwright',
      'WebSockets',
    ],
    featuredProjectId: 'star-backend',
  },
  {
    id: 'qwinhub',
    name: 'QwinHub',
    status: 'prototype',
    classification: 'Prototype / Exploration',
    summary:
      'Independent Rust prototype exploring Ollama, Redis, PostgreSQL, Serde serialization, and SHA-256 hashing.',
    techSummary: 'Rust · Ollama',
    technologies: ['Rust', 'Cargo', 'Ollama', 'Redis', 'PostgreSQL', 'Serde', 'SHA-256'],
    note: 'Independent prototype — separate from STAR.',
  },
  {
    id: 'desktop-billing-app',
    name: 'desktop-billing-app',
    status: 'project',
    classification: 'Hands-on Projects',
    summary:
      'Offline-first desktop billing application with atomic SQLx transactions across SQLite and PostgreSQL.',
    techSummary: 'Rust · Tauri',
    technologies: [
      'Rust',
      'Tauri 2',
      'Svelte 5',
      'TypeScript',
      'SQLx',
      'SQLite',
      'PostgreSQL',
      'Tokio',
      'Tailwind',
    ],
    featuredProjectId: 'desktop-billing-app',
  },
  {
    id: 'zamhelper',
    name: 'zamhelper',
    status: 'project',
    classification: 'Hands-on Projects',
    summary:
      'Full-stack Next.js and React application combining Supabase, PostgreSQL, Firebase, Google Generative AI, and a Rust OCR component.',
    techSummary: 'Next.js · Supabase',
    technologies: [
      'Next.js',
      'React',
      'TypeScript',
      'Supabase',
      'PostgreSQL',
      'Firebase',
      'Google Generative AI',
      'Rust OCR',
    ],
  },
  {
    id: 'infocerv-chat',
    name: 'Infocerv Chat Application',
    status: 'professional',
    classification: 'Professional Experience',
    summary:
      'Real-time chat application built with Angular, Node.js, MongoDB, WebSockets, and file-upload middleware.',
    techSummary: 'Angular · Node.js',
    technologies: ['Angular', 'JavaScript', 'Node.js', 'MongoDB', 'file-upload middleware', 'WebSockets'],
    note: 'Related Infocerv repositories counted as one application.',
  },
  {
    id: 'cashbook',
    name: 'CashBook',
    status: 'project',
    classification: 'Hands-on Projects',
    summary:
      'Personal cash-tracking application combining an Angular 19 frontend and Bun/Elysia backend with JSON-file persistence.',
    techSummary: 'Angular · Bun',
    technologies: [
      'Angular 19',
      'TypeScript',
      'RxJS',
      'Tailwind',
      'DaisyUI',
      'Bun',
      'Elysia',
      'JSON-file persistence',
    ],
    note: 'Frontend and backend counted as one project.',
  },
  {
    id: 'teastall',
    name: 'teaStall',
    status: 'project',
    classification: 'Hands-on Projects',
    summary:
      'Angular 18 and Bun/Elysia full-stack application backed by Prisma 6 and MySQL.',
    techSummary: 'Angular · MySQL',
    technologies: ['Angular 18', 'TypeScript', 'Bun', 'Elysia', 'Prisma 6', 'MySQL', 'Tailwind', 'DaisyUI'],
  },
  {
    id: 'shared-browser',
    name: 'shared_browser',
    status: 'project',
    classification: 'Hands-on Projects',
    summary:
      'Node.js browser automation tooling driving Chromium via Playwright, Chrome CDP, and JSONL logs.',
    techSummary: 'Node.js · Playwright',
    technologies: ['Node.js', 'JavaScript', 'Playwright', 'Chromium', 'Chrome CDP', 'JSONL'],
  },
  {
    id: 'tech-trends-daily',
    name: 'tech-trends-daily',
    status: 'project',
    classification: 'Hands-on Projects',
    summary:
      'Automated RSS and HTTP digest pipeline combining Node.js, Python, openpyxl exports, and Apprise notifications.',
    techSummary: 'Node.js · Python',
    technologies: ['Node.js', 'JavaScript', 'RSS', 'HTTP', 'Python', 'openpyxl', 'Apprise'],
  },
  {
    id: 'you-little-brat',
    name: 'you-little-brat',
    status: 'project',
    classification: 'Hands-on Projects',
    summary: 'Lightweight TypeScript service built with Bun, Node.js, and Elysia.',
    techSummary: 'TypeScript · Bun',
    technologies: ['TypeScript', 'Bun', 'Node.js', 'Elysia'],
  },
  {
    id: 'kalki-compiler',
    name: 'KALKI-Compiler',
    status: 'prototype',
    classification: 'Prototype / Exploration',
    summary: 'Experimental Rust compiler project built with Cargo and Regex.',
    techSummary: 'Rust · Regex',
    technologies: ['Rust', 'Cargo', 'Regex'],
  },
  {
    id: 'db-bootstrap-docker',
    name: 'db-bootstrap-docker',
    status: 'project',
    classification: 'Hands-on Projects',
    summary: 'Docker Compose bootstrap setup for provisioning local PostgreSQL instances.',
    techSummary: 'Docker · PostgreSQL',
    technologies: ['Docker Compose', 'PostgreSQL'],
  },
  {
    id: 'img-gen',
    name: 'imgGen',
    status: 'prototype',
    classification: 'Prototype / Exploration',
    summary: 'Concurrent image-generation CLI built with TypeScript, Bun, and OpenAI API.',
    techSummary: 'TypeScript · OpenAI',
    technologies: ['TypeScript', 'Bun', 'OpenAI API'],
    featuredProjectId: 'img-gen',
    note: 'Prototype / project status preserved from existing portfolio description.',
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'star-backend',
    index: '01',
    title: 'STAR-Backend',
    subtitle: 'Multi-Model AI Peer Review',
    categories: ['ai-engineering'],
    summary:
      'A multi-model AI orchestration system built with Bun, Elysia, Nuxt 4, and PostgreSQL to coordinate parallel prompts, blind review, and WebSocket streaming.',
    problemContext:
      'Single-model responses often miss edge cases or propagate subtle reasoning mistakes. Relying on one generator to critique its own output introduces self-confirmation bias.',
    architecturalApproach:
      'STAR-Backend separates prompt dispatch from evaluation across independent models. Identical prompts are sent in parallel via Playwright, candidate responses are anonymized for peer critique, API state runs through Bun and Elysia with Prisma 7 over PostgreSQL, Redis/Valkey coordinate transient state, and WebSockets stream progress with event replay to a Nuxt 4 / Vue 3 client.',
    technologies: [
      'Bun',
      'TypeScript',
      'Elysia',
      'Nuxt 4',
      'Vue 3',
      'PostgreSQL',
      'Prisma 7',
      'Redis',
      'Valkey',
      'Playwright',
      'WebSockets',
    ],
    keyWork: [
      'Used Playwright to dispatch identical prompts across models in parallel.',
      'Designed anonymous peer review between candidate responses.',
      'Built the API and orchestration backend with Bun, TypeScript, and Elysia.',
      'Modeled durable state with Prisma 7 and PostgreSQL alongside Redis/Valkey caching.',
      'Implemented WebSocket streaming and event replay for reconnecting clients.',
    ],
    invariants: [
      'A reviewing model never receives the author identity of the candidate response it critiques.',
      'Orchestration runs persist event sequences in PostgreSQL before streaming updates.',
      'Client WebSocket reconnects replay missed orchestration events strictly in sequence.',
    ],
    tradeoff:
      'Parallel browser-automated dispatch increases initial resource footprint compared to single-API calls, accepted to compare frontier web models side by side under uniform prompts.',
    reliabilityNote:
      'WebSocket event replay ensures clients that disconnect during multi-model generation recover intermediate events in sequence rather than losing state.',
    repository: {
      visibility: 'private',
      label: 'Private repository · Walkthrough on request',
      configuredUrl: null,
      note: 'Source code is maintained privately. Request a guided architecture walkthrough to review the orchestration flow, Elysia API, and replay schema.',
    },
    architecture: {
      viewBoxWidth: 820,
      viewBoxHeight: 300,
      caption: 'Select any component in the diagram to inspect its engineering role inside STAR-Backend.',
      nodes: [
        {
          id: 'prompt-dispatch',
          label: 'Prompt Dispatch',
          sublabel: 'Playwright · Parallel',
          role: 'Orchestration Entry',
          detail:
            'Sends identical prompts to target model sessions concurrently through Playwright browser automation so responses are collected without sequential delay.',
          x: 24,
          y: 108,
          width: 150,
          height: 84,
          accent: true,
        },
        {
          id: 'anonymizer',
          label: 'Anonymous Review',
          sublabel: 'Cross-Model Critique',
          role: 'Evaluation Layer',
          detail:
            'Strips model attribution before peer evaluation so separate models critique candidate responses on substance rather than origin.',
          x: 226,
          y: 34,
          width: 164,
          height: 84,
        },
        {
          id: 'elysia-api',
          label: 'Elysia API Core',
          sublabel: 'Bun · TypeScript',
          role: 'Backend Orchestrator',
          detail:
            'Coordinates run lifecycle, validation, and client contracts between the Nuxt 4 / Vue 3 frontend and worker pipelines.',
          x: 226,
          y: 180,
          width: 164,
          height: 84,
        },
        {
          id: 'postgres-redis',
          label: 'Data & Cache',
          sublabel: 'PostgreSQL · Prisma 7 · Redis',
          role: 'State Persistence',
          detail:
            'Stores durable run records and event sequences in PostgreSQL via Prisma 7, paired with Redis and Valkey for fast transient coordination.',
          x: 444,
          y: 108,
          width: 156,
          height: 84,
        },
        {
          id: 'ws-replay',
          label: 'Stream & Replay',
          sublabel: 'WebSockets · Nuxt 4',
          role: 'Durable Delivery',
          detail:
            'Streams orchestration progress over WebSockets to the Vue 3 / Nuxt 4 client and replays missed events when clients reconnect during active runs.',
          x: 646,
          y: 108,
          width: 150,
          height: 84,
        },
      ],
      edges: [
        { from: 'prompt-dispatch', to: 'anonymizer', label: 'responses' },
        { from: 'prompt-dispatch', to: 'elysia-api', label: 'events' },
        { from: 'anonymizer', to: 'postgres-redis', label: 'critique' },
        { from: 'elysia-api', to: 'postgres-redis', label: 'persist' },
        { from: 'postgres-redis', to: 'ws-replay', label: 'stream' },
      ],
    },
  },
  {
    id: 'desktop-billing-app',
    index: '02',
    title: 'desktop-billing-app',
    subtitle: 'Transaction-Safe Desktop Architecture',
    categories: ['systems-rust'],
    summary:
      'An offline-first billing application built with Rust, Tauri 2, Svelte 5, and SQLx around reliable transaction handling and layered architecture.',
    problemContext:
      'Billing software operating without dependable connectivity cannot afford partial writes. A failure between creating an invoice, decrementing stock, and writing a ledger entry corrupts accounting records.',
    architecturalApproach:
      'The application enforces a strict boundary between Svelte 5 billing screens styled with Tailwind and the communication layer so the UI can talk to Rust services over either Tauri 2 IPC or HTTP. Async services run on Tokio, and multi-table sales updates execute inside atomic SQLx transactions backed by SQLite with PostgreSQL support.',
    technologies: [
      'Rust',
      'Tauri 2',
      'Svelte 5',
      'TypeScript',
      'SQLx',
      'SQLite',
      'PostgreSQL',
      'Tokio',
      'Tailwind',
    ],
    keyWork: [
      'Separated Svelte 5 billing screens from the communication layer.',
      'Supported Rust service communication through Tauri 2 IPC or HTTP.',
      'Used atomic SQLx transactions over SQLite for invoices, stock movements, and ledger entries.',
      'Prevented partial records when a sale fails mid-transaction.',
      'Supported PostgreSQL alongside SQLite through shared SQLx database tooling and Tokio async runtime.',
    ],
    invariants: [
      'Invoice creation, stock decrement, and ledger insertion succeed or roll back as one SQLite transaction.',
      'Svelte 5 billing screens never invoke SQL directly or assume a specific transport mechanism.',
      'Database operations execute asynchronously via Tokio without blocking desktop UI interactions.',
    ],
    tradeoff:
      'Introducing an explicit transport boundary adds thin adapter boilerplate between Svelte 5 and Rust, paying back by supporting both native Tauri 2 IPC and HTTP without duplicating UI flows.',
    reliabilityNote:
      'Every sale wraps invoice creation, stock movement, and ledger insertion inside a single SQLx transaction boundary so errors roll back cleanly.',
    repository: {
      visibility: 'private',
      label: 'Private repository · Walkthrough on request',
      configuredUrl: null,
      note: 'Source code is maintained privately. Request an architecture walkthrough covering the IPC/HTTP boundary and SQLx transaction design.',
    },
    architecture: {
      viewBoxWidth: 820,
      viewBoxHeight: 300,
      caption: 'Select any layer to inspect how transport abstraction and transaction boundaries stay decoupled.',
      nodes: [
        {
          id: 'svelte-ui',
          label: 'Billing Screens',
          sublabel: 'Svelte 5 · Tailwind',
          role: 'Presentation Layer',
          detail:
            'Keeps billing workflows free from transport details and SQL assumptions so screens focus purely on interaction and display.',
          x: 24,
          y: 108,
          width: 148,
          height: 84,
        },
        {
          id: 'transport',
          label: 'Transport Layer',
          sublabel: 'Tauri 2 IPC / HTTP',
          role: 'Communication Boundary',
          detail:
            'Abstracts service calls so the same application screens communicate with Rust services through either native Tauri 2 IPC or HTTP.',
          x: 218,
          y: 108,
          width: 152,
          height: 84,
          accent: true,
        },
        {
          id: 'rust-services',
          label: 'Rust Services',
          sublabel: 'Tokio Async Core',
          role: 'Application Core',
          detail:
            'Coordinates billing rules, validation, and transaction orchestration on the Tokio runtime before committing any change to persistent storage.',
          x: 416,
          y: 108,
          width: 148,
          height: 84,
        },
        {
          id: 'sqlite-tx',
          label: 'Atomic SQLite TX',
          sublabel: 'Invoices · Stock · Ledger',
          role: 'SQLx Persistence',
          detail:
            'Commits invoices, stock movements, and ledger entries as one atomic unit via SQLx, preventing partial records if any step fails.',
          x: 610,
          y: 34,
          width: 186,
          height: 84,
        },
        {
          id: 'tokio-postgres',
          label: 'PostgreSQL Support',
          sublabel: 'SQLx · Tokio Runtime',
          role: 'Relational Backend',
          detail:
            'Supports PostgreSQL alongside SQLite through SQLx, keeping relational persistence typed and decoupled from UI workflows.',
          x: 610,
          y: 180,
          width: 186,
          height: 84,
        },
      ],
      edges: [
        { from: 'svelte-ui', to: 'transport', label: 'requests' },
        { from: 'transport', to: 'rust-services', label: 'dispatch' },
        { from: 'rust-services', to: 'sqlite-tx', label: 'atomic write' },
        { from: 'rust-services', to: 'tokio-postgres', label: 'sqlx' },
      ],
    },
  },
  {
    id: 'img-gen',
    index: '03',
    title: 'imgGen',
    subtitle: 'Image Generation CLI · Prototype',
    categories: ['cli-concurrency', 'ai-engineering'],
    summary:
      'A concurrent image-generation CLI prototype designed for predictable execution and failure isolation.',
    problemContext:
      'Naive concurrent API scripts either lose input prompt ordering as fast requests overtake slow ones, overwhelm rate limits with unbounded parallelism, or abort an entire batch on a single failure.',
    architecturalApproach:
      'imgGen executes requests through a bounded worker pool that runs image generation in parallel while preserving original prompt order and isolating individual request failures. Core behavior is verified via test-driven development against a mocked OpenAI client.',
    technologies: ['TypeScript', 'Bun', 'OpenAI API'],
    keyWork: [
      'Parallel image generation.',
      'Preserved prompt ordering.',
      'Bounded worker pool.',
      'Failure isolation.',
      'Test-driven development using a mocked OpenAI client.',
    ],
    invariants: [
      'In-flight requests never exceed the configured worker pool bound.',
      'Output sequence always matches original input prompt order regardless of completion speed.',
      'A failed API call is isolated to its slot without cancelling sibling workers.',
    ],
    tradeoff:
      'Holding completed results until output assembly adds slight memory overhead for large batches, preferred over emitting scrambled outputs that complicate downstream CLI scripting.',
    reliabilityNote:
      'A single failed API call is isolated to its slot without tearing down active workers or scrambling the sequence of remaining outputs.',
    repository: {
      visibility: 'private',
      label: 'Private prototype · Walkthrough on request',
      configuredUrl: null,
      note: 'Prototype source code is maintained privately. Request a walkthrough of the worker-pool scheduler and mocked OpenAI client test suite.',
    },
    architecture: {
      viewBoxWidth: 820,
      viewBoxHeight: 280,
      caption: 'Select any stage to inspect how concurrency, ordering, and fault isolation work together.',
      nodes: [
        {
          id: 'prompt-list',
          label: 'Indexed Prompts',
          sublabel: 'Ordered Input Queue',
          role: 'Input Stage',
          detail:
            'Assigns each incoming prompt its position before scheduling so results can be reassembled in exact input order regardless of completion speed.',
          x: 24,
          y: 98,
          width: 158,
          height: 84,
        },
        {
          id: 'worker-pool',
          label: 'Bounded Pool',
          sublabel: 'Controlled Concurrency',
          role: 'Execution Scheduler',
          detail:
            'Executes image generation in parallel up to a fixed concurrency cap instead of firing unbounded simultaneous requests.',
          x: 234,
          y: 98,
          width: 162,
          height: 84,
          accent: true,
        },
        {
          id: 'openai-client',
          label: 'API Boundary',
          sublabel: 'OpenAI API / Mock',
          role: 'Testable Client',
          detail:
            'Isolated client interface allowing test-driven development using a mocked OpenAI client without network dependency.',
          x: 448,
          y: 98,
          width: 156,
          height: 84,
        },
        {
          id: 'ordered-out',
          label: 'Ordered Results',
          sublabel: 'Failure Isolation',
          role: 'Output Assembly',
          detail:
            'Preserves prompt ordering while containing errors to their respective slots so partial batch failures do not discard successful generations.',
          x: 654,
          y: 98,
          width: 142,
          height: 84,
        },
      ],
      edges: [
        { from: 'prompt-list', to: 'worker-pool', label: 'schedule' },
        { from: 'worker-pool', to: 'openai-client', label: 'execute' },
        { from: 'openai-client', to: 'ordered-out', label: 'isolate' },
      ],
    },
  },
];

export const EXPERIENCE_TRACKS: { id: ExperienceTrack; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'qa-reliability', label: 'QA & Reliability' },
  { id: 'study', label: 'Technical Study' },
];

export const EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'zipydo',
    role: 'QA Engineer',
    organization: 'Zipydo Technologies',
    period: 'June 2026 – Present',
    startYM: '2026-06',
    endYM: null,
    track: 'qa-reliability',
    highlights: [
      'API contract testing.',
      'Playwright-based regression investigation.',
      'Reproducing state-related issues and validating fixes.',
    ],
    technologies: ['Playwright', 'API Contract Testing', 'Regression Testing'],
  },
  {
    id: 'buzl',
    role: 'Software Developer (Frontend)',
    organization: 'Buzl Digital Solutions',
    period: 'October 2025 – June 2026',
    startYM: '2025-10',
    endYM: '2026-06',
    track: 'engineering',
    highlights: [
      'Improved Next.js routing using URL-driven navigation state.',
      'Fixed stale redirects, broken deep links and UI flickering.',
      'Built campaign management interfaces.',
      'Worked with Meta Graph API integrations.',
    ],
    technologies: ['Next.js', 'TypeScript', 'Meta Graph API'],
  },
  {
    id: 'cybersecurity-study',
    role: 'Technical Study in Cybersecurity & Systems',
    organization: 'Independent Technical Study',
    period: 'January 2025 – September 2025',
    startYM: '2025-01',
    endYM: '2025-09',
    track: 'study',
    highlights: [
      'Coursera cybersecurity coursework.',
      'CICSA training at RedTeam Hacker Academy.',
    ],
    technologies: ['Linux', 'Systems Security'],
  },
  {
    id: 'infocerv-fullstack',
    role: 'Full Stack Web Developer',
    organization: 'Infocerv Solutions',
    period: 'July 2023 – December 2024',
    startYM: '2023-07',
    endYM: '2024-12',
    track: 'engineering',
    highlights: [
      'Angular chat interfaces.',
      'WebSocket messaging and presence.',
      'Node.js media upload services.',
      'MongoDB and JWT validation.',
    ],
    technologies: ['Angular', 'Node.js', 'MongoDB', 'WebSockets', 'JWT'],
  },
  {
    id: 'infocerv-infra',
    role: 'Junior Infrastructure Admin',
    organization: 'Infocerv Solutions',
    period: 'October 2022 – July 2023',
    startYM: '2022-10',
    endYM: '2023-07',
    track: 'qa-reliability',
    highlights: [
      'Grafana monitoring.',
      'AWS EC2, S3, IAM and VPC support.',
      'Linux administration.',
    ],
    technologies: ['Grafana', 'AWS', 'Linux'],
  },
];

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    id: 'languages-runtimes',
    title: 'Languages & Runtimes',
    description: 'Core languages and runtimes used most consistently across roles and projects.',
    skills: ['TypeScript', 'Rust', 'Bun', 'Node.js'],
  },
  {
    id: 'frameworks-ui',
    title: 'Core Frameworks',
    description: 'Primary application frameworks with repeat project or role usage.',
    skills: ['Elysia', 'Angular', 'Next.js'],
  },
  {
    id: 'data-storage',
    title: 'Data & Caching',
    description: 'Distinct databases and caching engines — duplicates such as Valkey are consolidated.',
    skills: ['PostgreSQL', 'Redis', 'SQLite', 'MongoDB'],
  },
  {
    id: 'ai-automation',
    title: 'Automation & Realtime',
    description: 'Browser automation, realtime transport, and local model exploration.',
    skills: ['Playwright', 'WebSockets', 'Ollama'],
  },
  {
    id: 'infra-qa',
    title: 'Cloud & QA',
    description: 'Infrastructure, observability, and quality practices demonstrated in employment roles.',
    skills: ['AWS', 'Grafana', 'Linux', 'API Contract Testing', 'Regression Testing'],
  },
];

export const DISTRIBUTION_CATEGORIES: DistributionCategoryDefinition[] = [
  {
    id: 'languages',
    title: 'Programming Languages',
    description: 'Distinct qualifying projects and employment roles per language.',
    skills: ['TypeScript', 'Rust', 'JavaScript', 'Python'],
  },
  {
    id: 'frontend',
    title: 'Frontend Frameworks',
    description: 'Client UI frameworks and styling libraries (versions normalized).',
    skills: ['Angular', 'Tailwind', 'DaisyUI', 'Next.js', 'React', 'Svelte', 'Nuxt', 'Vue', 'RxJS', 'Tauri'],
  },
  {
    id: 'backend',
    title: 'Backend Frameworks & Runtimes',
    description: 'Server frameworks, runtimes, and async/messaging layers.',
    skills: ['Bun', 'Elysia', 'Node.js', 'WebSockets', 'Tokio', 'JWT', 'Meta Graph API'],
  },
  {
    id: 'databases-storage',
    title: 'Databases & Storage',
    description: 'Relational, document, cache, BaaS, ORM, and file-persistence technologies.',
    skills: ['PostgreSQL', 'Redis', 'Prisma', 'Valkey', 'SQLite', 'SQLx', 'MySQL', 'MongoDB', 'Supabase', 'Firebase', 'JSON-file persistence'],
  },
  {
    id: 'ai-llm',
    title: 'AI & LLM Tooling',
    description: 'AI runtimes and model APIs (prototypes kept distinct from hands-on apps).',
    skills: ['Ollama', 'OpenAI API', 'Google Generative AI'],
  },
  {
    id: 'automation-browser',
    title: 'Automation & Browser Tooling',
    description: 'Browser automation, contract testing, and feed automation tools.',
    skills: ['Playwright', 'Chromium', 'Chrome CDP', 'API Contract Testing', 'Regression Testing', 'RSS', 'Apprise'],
  },
  {
    id: 'infra-devops',
    title: 'Infrastructure & DevOps',
    description: 'Containers, cloud services, monitoring, and operating systems.',
    skills: ['Docker Compose', 'AWS', 'Grafana', 'Linux', 'Systems Security'],
  },
];

export const NOTE_TOPICS = [
  'All',
  'AI Orchestration',
  'System Design',
  'Concurrency',
  'Frontend Architecture',
] as const;

export const TECHNICAL_NOTES: TechnicalNote[] = [
  {
    id: 'anonymous-peer-review',
    index: '01',
    title: 'Why multi-model review benefits from anonymity',
    topic: 'AI Orchestration',
    excerpt:
      'Separating answer generation from critique reduces blind spots when models evaluate competing outputs without seeing who produced them.',
    readTime: '3 min read',
    relatedProjectId: 'star-backend',
    sections: [
      {
        heading: 'The problem with self-review',
        body: 'When the same model writes a solution and reviews it inside a shared thread, it tends to reinforce its original assumptions. Even moving to a second model can skew judgement if the reviewer knows the author identity.',
      },
      {
        heading: 'Decoupling generation and evaluation',
        body: 'In STAR-Backend, identical prompts are dispatched in parallel using Playwright and evaluated anonymously across candidate outputs to reduce origin bias. Separately, QwinHub explored Ollama, Redis, and PostgreSQL in an independent Rust prototype.',
      },
      {
        heading: 'Designing around connection drops',
        body: 'Multi-model workflows take longer than single request-response calls. Pairing WebSocket streaming with event replay lets clients reconnect mid-run and observe the exact sequence of orchestration events without restarting work.',
      },
    ],
  },
  {
    id: 'atomic-offline-ledgers',
    index: '02',
    title: 'Transaction boundaries in offline-first billing',
    topic: 'System Design',
    excerpt:
      'Treating invoices, stock movements, and ledger writes as one atomic SQLite transaction eliminates silent partial state when sales fail.',
    readTime: '3 min read',
    relatedProjectId: 'desktop-billing-app',
    sections: [
      {
        heading: 'Where billing apps break quietly',
        body: 'A sale is rarely a single row insert. Recording an invoice while adjusting inventory and writing a ledger entry means three distinct mutations must agree with each other even when power, disk, or input validation interrupts the flow.',
      },
      {
        heading: 'Atomic SQLite writes with SQLx',
        body: 'Wrapping invoices, stock movements, and ledger entries inside a single SQLite transaction guarantees an all-or-nothing commit. If any constraint fails, the database restores the previous state cleanly with no orphaned partial records.',
      },
      {
        heading: 'Keeping transport swappable',
        body: 'Separating Svelte billing screens from the communication layer allows Rust services to be reached via Tauri IPC or HTTP without rewriting screen logic or leaking storage assumptions into the interface.',
      },
    ],
  },
  {
    id: 'bounded-worker-pools',
    index: '03',
    title: 'Bounded concurrency with preserved output ordering',
    topic: 'Concurrency',
    excerpt:
      'Running API jobs in parallel should not force callers to surrender deterministic ordering or lose an entire batch to one transient failure.',
    readTime: '2 min read',
    relatedProjectId: 'img-gen',
    sections: [
      {
        heading: 'Parallelism needs a ceiling',
        body: 'Dispatching every prompt at once creates unpredictable load against remote APIs. A bounded worker pool keeps throughput controlled while preventing runaway in-flight work.',
      },
      {
        heading: 'Order and fault isolation as invariants',
        body: 'Indexing prompts up front ensures outputs return in the exact sequence supplied, even when later jobs finish first. Isolating failures per slot keeps a single error from discarding completed work in the rest of the batch.',
      },
      {
        heading: 'Testing without hitting live APIs',
        body: 'Using a mocked OpenAI client under test-driven development lets ordering guarantees, pool bounds, and failure paths be verified deterministically on every run.',
      },
    ],
  },
  {
    id: 'url-driven-navigation',
    index: '04',
    title: 'URL-driven state eliminates brittle navigation bugs',
    topic: 'Frontend Architecture',
    excerpt:
      'Stale redirects, broken deep links, and UI flicker often trace back to competing sources of truth between local component state and the browser URL.',
    readTime: '2 min read',
    sections: [
      {
        heading: 'Two sources of truth drift immediately',
        body: 'When filters, active views, or redirect targets live only in client state, sharing a link or hitting refresh breaks user expectations. Synchronization effects then introduce brief visual flicker while state catches up.',
      },
      {
        heading: 'Making the URL authoritative',
        body: 'Driving Next.js navigation directly from URL state turns deep links into first-class inputs rather than edge cases, simplifying redirect behavior and making regression investigation straightforward in Playwright.',
      },
    ],
  },
];
