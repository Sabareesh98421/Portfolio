import {
  CAPABILITY_GROUPS,
  DISTRIBUTION_CATEGORIES,
  EXPERIENCE,
  NOTE_TOPICS,
  PROFILE,
  PROJECT_INVENTORY,
  PROJECTS,
  TECHNICAL_NOTES,
  type DistributionCategoryDefinition,
  type ExperienceEntry,
  type ExperienceTrack,
  type FamiliarityClassification,
  type ProjectCaseStudy,
  type ProjectCategory,
  type ProjectInventoryItem,
  type TechnicalNote,
} from '../data/portfolio';

export interface ContactDraft {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactValidationErrors = Partial<Record<keyof ContactDraft, string>>;

export type PortfolioSectionRoute =
  | 'home'
  | 'projects'
  | 'project-inventory'
  | 'experience'
  | 'capabilities'
  | 'writing'
  | 'contact';

export interface PortfolioUrlState {
  section: PortfolioSectionRoute;
  category: ProjectCategory;
  track: ExperienceTrack;
  skill: string | null;
  project: string | null;
  note: string | null;
  topic: string;
}

export interface TechnologyMetric {
  skill: string;
  projectCount: number;
  roleCount: number;
  studyCount: number;
  classifications: FamiliarityClassification[];
  projects: string[];
  roles: string[];
}

export interface TechnologyDistributionGroup {
  id: DistributionCategoryDefinition['id'];
  title: string;
  description: string;
  items: TechnologyMetric[];
  maxProjectCount: number;
}

const VALID_CATEGORIES = new Set<ProjectCategory>([
  'all',
  'ai-engineering',
  'systems-rust',
  'cli-concurrency',
]);

const VALID_TRACKS = new Set<ExperienceTrack>([
  'all',
  'engineering',
  'qa-reliability',
  'study',
]);

const LEGACY_PROJECT_SLUGS: Record<string, string> = {
  star: 'star-backend',
  'offline-billing': 'desktop-billing-app',
  imggen: 'img-gen',
};

const VALID_PROJECT_IDS = new Set<string>(PROJECTS.map((project) => project.id));
const VALID_NOTE_IDS = new Set<string>(TECHNICAL_NOTES.map((note) => note.id));

/**
 * Converts a display token into a clean lowercase kebab-case URL slug (RFC 3986 safe).
 */
export function slugifyUrlToken(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SKILL_BY_SLUG = new Map<string, string>();
for (const group of CAPABILITY_GROUPS) {
  for (const skill of group.skills) {
    SKILL_BY_SLUG.set(slugifyUrlToken(skill), skill);
  }
}
for (const item of PROJECT_INVENTORY) {
  for (const tech of item.technologies) {
    const canonical = tech.trim();
    const slug = slugifyUrlToken(canonical);
    if (!SKILL_BY_SLUG.has(slug)) {
      SKILL_BY_SLUG.set(slug, canonical);
    }
  }
}
for (const entry of EXPERIENCE) {
  for (const tech of entry.technologies) {
    const canonical = tech.trim();
    const slug = slugifyUrlToken(canonical);
    if (!SKILL_BY_SLUG.has(slug)) {
      SKILL_BY_SLUG.set(slug, canonical);
    }
  }
}

const TOPIC_BY_SLUG = new Map<string, string>();
for (const topic of NOTE_TOPICS) {
  TOPIC_BY_SLUG.set(slugifyUrlToken(topic), topic);
}

const SECTION_TO_PATH: Record<PortfolioSectionRoute, string> = {
  home: '/',
  projects: '/projects',
  'project-inventory': '/projects/inventory',
  experience: '/experience',
  capabilities: '/capabilities',
  writing: '/writing',
  contact: '/contact',
};

const HASH_TO_SECTION: Record<string, PortfolioSectionRoute> = {
  top: 'home',
  projects: 'projects',
  'project-inventory': 'project-inventory',
  experience: 'experience',
  capabilities: 'capabilities',
  writing: 'writing',
  contact: 'contact',
};

/**
 * Returns true when an anchor click should be intercepted for client-side History API routing.
 */
export function shouldInterceptLinkClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export interface SectionBounds {
  section: PortfolioSectionRoute;
  top: number;
}

/**
 * Resolves which portfolio section corresponds to the current scroll position.
 * Falls back to 'home' above the first tracked section and 'contact' near the bottom of the page.
 */
export function resolveActiveSectionAtScroll(
  scrollTop: number,
  viewportHeight: number,
  documentHeight: number,
  sections: SectionBounds[],
  probeOffset = 180,
): PortfolioSectionRoute {
  if (scrollTop <= 40) return 'home';

  const maxScroll = Math.max(0, documentHeight - viewportHeight);
  if (maxScroll > 0 && scrollTop >= maxScroll - 24) {
    const hasContact = sections.some((entry) => entry.section === 'contact');
    if (hasContact) return 'contact';
  }

  const probeY = scrollTop + probeOffset;
  let matched: PortfolioSectionRoute = 'home';
  for (const entry of sections) {
    if (probeY >= entry.top) {
      matched = entry.section;
    }
  }
  return matched;
}

/**
 * Allows only explicit http: and https: URLs for external links to block javascript:/data: schemes.
 */
export function isSafeExternalUrl(rawUrl: string | null | undefined): rawUrl is string {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const CANONICAL_TECHNOLOGY_MAP: Record<string, string> = {
  'angular 18': 'Angular',
  'angular 19': 'Angular',
  'nuxt 4': 'Nuxt',
  'vue 3': 'Vue',
  'svelte 5': 'Svelte',
  'tauri 2': 'Tauri',
  'prisma 6': 'Prisma',
  'prisma 7': 'Prisma',
  'rust ocr': 'Rust',
};

const CLASSIFICATION_ORDER: FamiliarityClassification[] = [
  'Professional Experience',
  'Hands-on Projects',
  'Prototype / Exploration',
  'Technical Practice',
];

export function canonicalizeTechnology(raw: string): string {
  const trimmed = raw.trim();
  const mapped = CANONICAL_TECHNOLOGY_MAP[trimmed.toLowerCase()];
  return mapped ?? trimmed;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesToken(list: string[], query: string): boolean {
  const normalized = canonicalizeTechnology(query).toLowerCase();
  if (!normalized) return true;

  // Short tokens (<= 4 chars like JWT, AWS, Rust, SQLx, Vue, Bun) use word-boundary checks to prevent false hits.
  const isShortToken = normalized.length <= 4 && /^[a-z0-9]+$/.test(normalized);
  const boundaryPattern = isShortToken
    ? new RegExp(`\\b${escapeRegex(normalized)}\\b`, 'i')
    : null;

  return list.some((item) => {
    const canonicalItem = canonicalizeTechnology(item);
    const lower = canonicalItem.toLowerCase();
    if (lower === normalized) return true;
    if (boundaryPattern) return boundaryPattern.test(canonicalItem);
    return lower.includes(normalized);
  });
}

export function getInventoryTechnologiesSet(item: ProjectInventoryItem): Set<string> {
  const set = new Set<string>();
  for (const tech of item.technologies) {
    set.add(canonicalizeTechnology(tech).toLowerCase());
  }
  return set;
}

export function inventoryMatchesSkill(item: ProjectInventoryItem, skill: string): boolean {
  const target = canonicalizeTechnology(skill).toLowerCase();
  if (!target) return true;
  return getInventoryTechnologiesSet(item).has(target);
}

export function filterInventoryBySkill(
  inventory: ProjectInventoryItem[],
  skill: string | null,
): ProjectInventoryItem[] {
  if (!skill) return inventory;
  return inventory.filter((item) => inventoryMatchesSkill(item, skill));
}

export function countInventoryProjectsForSkill(
  inventory: ProjectInventoryItem[],
  skill: string,
): number {
  return filterInventoryBySkill(inventory, skill).length;
}

export function filterProjects(
  projects: ProjectCaseStudy[],
  category: ProjectCategory,
  activeCapability: string | null,
): ProjectCaseStudy[] {
  return projects.filter((project) => {
    const categoryMatch = category === 'all' || project.categories.includes(category);
    if (!categoryMatch) return false;
    if (!activeCapability) return true;
    const normalizedTechs = project.technologies.map(canonicalizeTechnology);
    const target = canonicalizeTechnology(activeCapability).toLowerCase();
    if (normalizedTechs.some((t) => t.toLowerCase() === target)) return true;

    const searchable = [
      ...normalizedTechs,
      ...project.keyWork,
      ...project.invariants,
      project.summary,
      project.architecturalApproach,
      project.subtitle,
    ];
    return matchesToken(searchable, activeCapability);
  });
}

export function filterExperience(
  entries: ExperienceEntry[],
  track: ExperienceTrack,
): ExperienceEntry[] {
  if (track === 'all') return entries;
  return entries.filter((entry) => entry.track === track);
}

export function experienceMatchesSkill(entry: ExperienceEntry, skill: string): boolean {
  const target = canonicalizeTechnology(skill).toLowerCase();
  if (!target) return true;
  const canonicalTechs = entry.technologies.map((tech) =>
    canonicalizeTechnology(tech).toLowerCase(),
  );
  if (canonicalTechs.includes(target)) return true;
  return matchesToken([...entry.technologies, ...entry.highlights, entry.role], skill);
}

export function countProjectsForSkill(
  projects: ProjectCaseStudy[],
  skill: string,
): number {
  return filterProjects(projects, 'all', skill).length;
}

/**
 * Counts strictly employment roles (excludes independent technical study entries).
 */
export function countExperienceForSkill(entries: ExperienceEntry[], skill: string): number {
  return entries.filter((entry) => entry.track !== 'study' && experienceMatchesSkill(entry, skill))
    .length;
}

export function countStudyEntriesForSkill(entries: ExperienceEntry[], skill: string): number {
  return entries.filter((entry) => entry.track === 'study' && experienceMatchesSkill(entry, skill))
    .length;
}

export function getSkillClassifications(
  inventory: ProjectInventoryItem[],
  entries: ExperienceEntry[],
  skill: string,
): FamiliarityClassification[] {
  const found = new Set<FamiliarityClassification>();

  if (countExperienceForSkill(entries, skill) > 0) {
    found.add('Professional Experience');
  }
  if (countStudyEntriesForSkill(entries, skill) > 0) {
    found.add('Technical Practice');
  }

  for (const item of inventory) {
    if (!inventoryMatchesSkill(item, skill)) continue;
    found.add(item.classification);
  }

  if (found.size === 0) {
    found.add('Technical Practice');
  }

  return CLASSIFICATION_ORDER.filter((cls) => found.has(cls));
}

export function computeSkillMetric(
  inventory: ProjectInventoryItem[],
  entries: ExperienceEntry[],
  skill: string,
): TechnologyMetric {
  const matchingProjects = filterInventoryBySkill(inventory, skill);
  const matchingRoles = entries.filter(
    (entry) => entry.track !== 'study' && experienceMatchesSkill(entry, skill),
  );
  const studyCount = countStudyEntriesForSkill(entries, skill);

  return {
    skill,
    projectCount: matchingProjects.length,
    roleCount: matchingRoles.length,
    studyCount,
    classifications: getSkillClassifications(inventory, entries, skill),
    projects: matchingProjects.map((item) => item.name),
    roles: matchingRoles.map((entry) => `${entry.organization} (${entry.role})`),
  };
}

export function computeTechnologyDistributions(
  inventory: ProjectInventoryItem[] = PROJECT_INVENTORY,
  entries: ExperienceEntry[] = EXPERIENCE,
): TechnologyDistributionGroup[] {
  return DISTRIBUTION_CATEGORIES.map((category) => {
    const items = category.skills
      .map((skill) => computeSkillMetric(inventory, entries, skill))
      .sort(
        (a, b) =>
          b.projectCount - a.projectCount ||
          b.roleCount - a.roleCount ||
          b.studyCount - a.studyCount ||
          a.skill.localeCompare(b.skill),
      );
    const maxProjectCount = Math.max(1, ...items.map((item) => item.projectCount));
    return {
      id: category.id,
      title: category.title,
      description: category.description,
      items,
      maxProjectCount,
    };
  });
}

export function filterNotesByTopic(notes: TechnicalNote[], topic: string): TechnicalNote[] {
  if (!topic || topic === 'All') return notes;
  return notes.filter((note) => note.topic === topic);
}

export function parsePortfolioLocation(
  pathname: string,
  search = '',
  hash = '',
): PortfolioUrlState {
  const query = parsePortfolioUrlState(search);
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const segments = cleanPath === '/' ? [] : cleanPath.slice(1).split('/').map(slugifyUrlToken);

  let section: PortfolioSectionRoute = 'home';
  let project = query.project;
  let note = query.note;

  if (segments.length === 1) {
    const [first] = segments;
    if (first === 'projects') section = 'projects';
    else if (first === 'inventory') section = 'project-inventory';
    else if (first === 'experience') section = 'experience';
    else if (first === 'capabilities') section = 'capabilities';
    else if (first === 'writing') section = 'writing';
    else if (first === 'contact') section = 'contact';
  } else if (segments.length === 2) {
    const [first, second] = segments;
    if (first === 'projects') {
      if (second === 'inventory') {
        section = 'project-inventory';
      } else {
        const normalizedProject = LEGACY_PROJECT_SLUGS[second] ?? second;
        if (VALID_PROJECT_IDS.has(normalizedProject)) {
          section = 'projects';
          project = normalizedProject;
        } else {
          section = 'projects';
        }
      }
    } else if (first === 'writing') {
      section = 'writing';
      if (VALID_NOTE_IDS.has(second)) {
        note = second;
      }
    }
  }

  // Upgrade legacy hash URLs (e.g., /#projects, /#top, /#project-inventory) to clean paths.
  if (section === 'home' && hash) {
    const hashKey = hash.replace(/^#/, '').trim().toLowerCase();
    if (hashKey in HASH_TO_SECTION) {
      section = HASH_TO_SECTION[hashKey];
    }
  }

  // Infer section when opening a legacy query deep link (?project=..., ?note=..., ?category=..., ?track=..., ?topic=...).
  if (section === 'home') {
    if (project) section = 'projects';
    else if (note) section = 'writing';
    else if (query.category !== 'all') section = 'projects';
    else if (query.track !== 'all') section = 'experience';
    else if (query.topic !== 'All') section = 'writing';
  }

  return {
    section,
    category: query.category,
    track: query.track,
    skill: query.skill,
    project,
    note,
    topic: query.topic,
  };
}

export function serializePortfolioUrl(state: PortfolioUrlState): string {
  let pathname = SECTION_TO_PATH[state.section] ?? '/';

  if (state.project) {
    const slug = slugifyUrlToken(state.project);
    const canonicalProject = LEGACY_PROJECT_SLUGS[slug] ?? slug;
    if (VALID_PROJECT_IDS.has(canonicalProject)) {
      pathname = `/projects/${canonicalProject}`;
    }
  } else if (state.note) {
    const noteSlug = slugifyUrlToken(state.note);
    if (VALID_NOTE_IDS.has(noteSlug)) {
      pathname = `/writing/${noteSlug}`;
    }
  }

  const params = new URLSearchParams();
  if (state.category !== 'all') params.set('category', slugifyUrlToken(state.category));
  if (state.track !== 'all') params.set('track', slugifyUrlToken(state.track));
  if (state.skill) params.set('skill', slugifyUrlToken(state.skill));
  if (state.topic && state.topic !== 'All') {
    params.set('topic', slugifyUrlToken(state.topic));
  }

  const search = params.toString();
  return search ? `${pathname}?${search}` : pathname;
}

export function parsePortfolioUrlState(search: string): PortfolioUrlState {
  const params = new URLSearchParams(search);
  const rawCategory = params.get('category')?.trim().toLowerCase() as ProjectCategory | undefined;
  const rawTrack = params.get('track')?.trim().toLowerCase() as ExperienceTrack | undefined;

  const rawSkill = params.get('skill')?.trim() ?? '';
  const skillSlug = rawSkill ? slugifyUrlToken(rawSkill) : '';
  const resolvedSkill = skillSlug ? (SKILL_BY_SLUG.get(skillSlug) ?? null) : null;

  const rawProject = params.get('project')?.trim() ?? '';
  const projectSlug = rawProject ? slugifyUrlToken(rawProject) : '';
  const normalizedProject = LEGACY_PROJECT_SLUGS[projectSlug] ?? projectSlug;
  const resolvedProject =
    normalizedProject && VALID_PROJECT_IDS.has(normalizedProject) ? normalizedProject : null;

  const rawNote = params.get('note')?.trim() ?? '';
  const noteSlug = rawNote ? slugifyUrlToken(rawNote) : '';
  const resolvedNote = noteSlug && VALID_NOTE_IDS.has(noteSlug) ? noteSlug : null;

  const rawTopic = params.get('topic')?.trim() ?? '';
  const topicSlug = rawTopic ? slugifyUrlToken(rawTopic) : '';
  const resolvedTopic = topicSlug ? (TOPIC_BY_SLUG.get(topicSlug) ?? 'All') : 'All';

  return {
    section: 'home',
    category: rawCategory && VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'all',
    track: rawTrack && VALID_TRACKS.has(rawTrack) ? rawTrack : 'all',
    skill: resolvedSkill,
    project: resolvedProject,
    note: resolvedNote,
    topic: resolvedTopic,
  };
}

export function serializePortfolioUrlState(state: PortfolioUrlState): string {
  const params = new URLSearchParams();
  if (state.category !== 'all') params.set('category', slugifyUrlToken(state.category));
  if (state.track !== 'all') params.set('track', slugifyUrlToken(state.track));
  if (state.skill) params.set('skill', slugifyUrlToken(state.skill));
  if (state.project) {
    const slug = slugifyUrlToken(state.project);
    params.set('project', LEGACY_PROJECT_SLUGS[slug] ?? slug);
  }
  if (state.note) params.set('note', slugifyUrlToken(state.note));
  if (state.topic && state.topic !== 'All') {
    params.set('topic', slugifyUrlToken(state.topic));
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

function parseYM(ym: string): number {
  const [yearStr, monthStr] = ym.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  return year * 12 + (month - 1);
}

export interface TimelineSpanResult {
  leftPercent: number;
  widthPercent: number;
  durationMonths: number;
}

export function computeTimelineSpan(
  startYM: string,
  endYM: string | null,
  axisStartYM = '2022-10',
  axisEndYM = '2026-12',
): TimelineSpanResult {
  const axisStart = parseYM(axisStartYM);
  const axisEnd = parseYM(axisEndYM);
  const totalMonths = Math.max(1, axisEnd - axisStart + 1);
  const start = Math.max(axisStart, parseYM(startYM));
  const end = Math.min(axisEnd, endYM ? parseYM(endYM) : axisEnd);
  const durationMonths = Math.max(1, end - start + 1);

  const leftPercent = Number((((start - axisStart) / totalMonths) * 100).toFixed(2));
  const rawWidth = Number(((durationMonths / totalMonths) * 100).toFixed(2));
  const widthPercent = Number(Math.max(4, Math.min(100 - leftPercent, rawWidth)).toFixed(2));

  return {
    leftPercent,
    widthPercent,
    durationMonths,
  };
}

export function validateContactDraft(draft: ContactDraft): ContactValidationErrors {
  const errors: ContactValidationErrors = {};
  const name = draft.name.trim();
  const email = draft.email.trim();
  const subject = draft.subject.trim();
  const message = draft.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (subject.length < 3) {
    errors.subject = 'Please add a short subject line.';
  }

  if (message.length < 15) {
    errors.message = 'Please include at least 15 characters about your note or role.';
  }

  return errors;
}

export function buildInquiryMessage(draft: ContactDraft, intentLabel?: string): string {
  const lines = [
    intentLabel ? `Topic: ${intentLabel}` : null,
    `Subject: ${draft.subject.trim()}`,
    `From: ${draft.name.trim()} <${draft.email.trim()}>`,
    '',
    draft.message.trim(),
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export function buildMailtoInquiryUrl(
  recipientEmail: string,
  draft: ContactDraft,
  intentLabel?: string,
): string {
  const subjectText = draft.subject.trim();
  const bodyLines = [
    intentLabel ? `Topic: ${intentLabel}` : null,
    `From: ${draft.name.trim()} (${draft.email.trim()})`,
    '',
    draft.message.trim(),
  ].filter((line): line is string => line !== null);

  const encodedSubject = encodeURIComponent(subjectText);
  const encodedBody = encodeURIComponent(bodyLines.join('\r\n'));

  return `mailto:${recipientEmail.trim()}?subject=${encodedSubject}&body=${encodedBody}`;
}

export function buildEngineerSummary(): string {
  const employmentRoles = EXPERIENCE.filter((entry) => entry.track !== 'study');
  const projectLines = PROJECTS.map(
    (project) => `- ${project.title} (${project.subtitle}): ${project.technologies.join(', ')}`,
  );
  const roleLines = employmentRoles.map(
    (entry) => `- ${entry.role}, ${entry.organization} (${entry.period})`,
  );
  const tsCount = countInventoryProjectsForSkill(PROJECT_INVENTORY, 'TypeScript');
  const rustCount = countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Rust');
  const bunCount = countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Bun');
  const pgCount = countInventoryProjectsForSkill(PROJECT_INVENTORY, 'PostgreSQL');

  return [
    `${PROFILE.name} — ${PROFILE.title}`,
    `Location: ${PROFILE.location}`,
    `Education: ${PROFILE.education.degree}, ${PROFILE.education.institution} (${PROFILE.education.year})`,
    `Curated Inventory: ${PROJECT_INVENTORY.length} distinct qualifying projects (${PROJECTS.length} featured case studies)`,
    `Key Project Counts: TypeScript (${tsCount}), Bun (${bunCount}), PostgreSQL (${pgCount}), Rust (${rustCount})`,
    '',
    PROFILE.introduction,
    '',
    'Featured Case Studies:',
    ...projectLines,
    '',
    'Professional Experience:',
    ...roleLines,
  ].join('\n');
}
