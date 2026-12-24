import assert from 'node:assert/strict';
import test from 'node:test';
import { EXPERIENCE, PROJECT_INVENTORY, PROJECTS, TECHNICAL_NOTES } from '../data/portfolio';
import {
  buildEngineerSummary,
  buildInquiryMessage,
  buildMailtoInquiryUrl,
  canonicalizeTechnology,
  computeTechnologyDistributions,
  computeTimelineSpan,
  countExperienceForSkill,
  countInventoryProjectsForSkill,
  countStudyEntriesForSkill,
  filterExperience,
  filterNotesByTopic,
  filterProjects,
  getSkillClassifications,
  isSafeExternalUrl,
  parsePortfolioLocation,
  parsePortfolioUrlState,
  resolveActiveSectionAtScroll,
  serializePortfolioUrl,
  serializePortfolioUrlState,
  slugifyUrlToken,
  validateContactDraft,
} from './portfolio';

test('curated PROJECT_INVENTORY contains exactly 13 distinct qualifying projects', () => {
  assert.equal(PROJECT_INVENTORY.length, 13);
  const ids = new Set(PROJECT_INVENTORY.map((item) => item.id));
  assert.equal(ids.size, 13);

  const qwinhub = PROJECT_INVENTORY.find((item) => item.id === 'qwinhub');
  assert.ok(qwinhub);
  assert.equal(qwinhub.status, 'prototype');
  assert.equal(qwinhub.classification, 'Prototype / Exploration');
  assert.equal(qwinhub.featuredProjectId, undefined);

  const star = PROJECTS.find((p) => p.id === 'star-backend');
  assert.ok(star);
  assert.ok(!star.architecturalApproach.includes('QwinHub'));
  assert.ok(!star.technologies.includes('Rust'));
  assert.ok(!star.technologies.includes('Ollama'));

  const billing = PROJECTS.find((p) => p.id === 'desktop-billing-app');
  assert.ok(billing);
  assert.ok(!billing.technologies.includes('Ollama'));
  assert.ok(!billing.architecturalApproach.includes('Ollama'));
});

test('canonicalizeTechnology normalizes versioned names and Rust OCR cleanly', () => {
  assert.equal(canonicalizeTechnology('Angular 19'), 'Angular');
  assert.equal(canonicalizeTechnology('Angular 18'), 'Angular');
  assert.equal(canonicalizeTechnology('Svelte 5'), 'Svelte');
  assert.equal(canonicalizeTechnology('Tauri 2'), 'Tauri');
  assert.equal(canonicalizeTechnology('Nuxt 4'), 'Nuxt');
  assert.equal(canonicalizeTechnology('Vue 3'), 'Vue');
  assert.equal(canonicalizeTechnology('Prisma 7'), 'Prisma');
  assert.equal(canonicalizeTechnology('Prisma 6'), 'Prisma');
  assert.equal(canonicalizeTechnology('Rust OCR'), 'Rust');
});

test('recalculated project and role counts match curated inventory with zero double-counting', () => {
  // Core language / runtime / database / tooling counts
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'TypeScript'), 7);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'TypeScript'), 1);

  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Rust'), 4);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'Rust'), 0);

  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Bun'), 5);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Elysia'), 4);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Node.js'), 4);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'Node.js'), 1);

  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'JavaScript'), 3);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Python'), 1);

  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'PostgreSQL'), 5);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Redis'), 2);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Valkey'), 1);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Prisma'), 2);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'SQLite'), 1);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'SQLx'), 1);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'MySQL'), 1);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'MongoDB'), 1);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'MongoDB'), 1);

  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Angular'), 3);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'Angular'), 1);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Tailwind'), 3);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'DaisyUI'), 2);

  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Playwright'), 2);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'Playwright'), 1);

  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'WebSockets'), 2);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'WebSockets'), 1);

  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Ollama'), 1);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'OpenAI API'), 1);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Google Generative AI'), 1);
  assert.equal(countInventoryProjectsForSkill(PROJECT_INVENTORY, 'Docker Compose'), 1);

  // Study entry stays separate from employment role counts
  assert.equal(countExperienceForSkill(EXPERIENCE, 'Linux'), 1);
  assert.equal(countStudyEntriesForSkill(EXPERIENCE, 'Linux'), 1);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'Systems Security'), 0);
  assert.equal(countStudyEntriesForSkill(EXPERIENCE, 'Systems Security'), 1);

  assert.equal(countExperienceForSkill(EXPERIENCE, 'Grafana'), 1);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'AWS'), 1);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'JWT'), 1);
  assert.equal(countExperienceForSkill(EXPERIENCE, 'Meta Graph API'), 1);
});

test('getSkillClassifications returns accurate multi-category classifications', () => {
  assert.deepEqual(getSkillClassifications(PROJECT_INVENTORY, EXPERIENCE, 'TypeScript'), [
    'Professional Experience',
    'Hands-on Projects',
    'Prototype / Exploration',
  ]);
  assert.deepEqual(getSkillClassifications(PROJECT_INVENTORY, EXPERIENCE, 'Ollama'), [
    'Prototype / Exploration',
  ]);
  assert.deepEqual(getSkillClassifications(PROJECT_INVENTORY, EXPERIENCE, 'Rust'), [
    'Hands-on Projects',
    'Prototype / Exploration',
  ]);
  assert.deepEqual(getSkillClassifications(PROJECT_INVENTORY, EXPERIENCE, 'Linux'), [
    'Professional Experience',
    'Technical Practice',
  ]);
});

test('computeTechnologyDistributions produces all 7 requested categories', () => {
  const groups = computeTechnologyDistributions(PROJECT_INVENTORY, EXPERIENCE);
  assert.equal(groups.length, 7);
  assert.deepEqual(
    groups.map((g) => g.id),
    [
      'languages',
      'frontend',
      'backend',
      'databases-storage',
      'ai-llm',
      'automation-browser',
      'infra-devops',
    ],
  );
  const languages = groups.find((g) => g.id === 'languages');
  assert.equal(languages?.items[0].skill, 'TypeScript');
  assert.equal(languages?.items[0].projectCount, 7);
});

test('filterProjects returns all 3 featured case studies separately from the 13-project inventory', () => {
  const result = filterProjects(PROJECTS, 'all', null);
  assert.equal(result.length, 3);
  assert.equal(PROJECT_INVENTORY.length, 13);
});

test('filterProjects narrows by category and intersects capability cleanly', () => {
  const rustProjects = filterProjects(PROJECTS, 'systems-rust', null);
  assert.deepEqual(
    rustProjects.map((project) => project.id),
    ['desktop-billing-app'],
  );

  const cliProjects = filterProjects(PROJECTS, 'cli-concurrency', null);
  assert.deepEqual(
    cliProjects.map((project) => project.id),
    ['img-gen'],
  );

  const matches = filterProjects(PROJECTS, 'cli-concurrency', 'OpenAI API');
  assert.deepEqual(
    matches.map((project) => project.id),
    ['img-gen'],
  );

  const empty = filterProjects(PROJECTS, 'cli-concurrency', 'SQLite');
  assert.equal(empty.length, 0);
});

test('filterExperience filters by track without mutating original entries', () => {
  const all = filterExperience(EXPERIENCE, 'all');
  assert.equal(all.length, EXPERIENCE.length);

  const qa = filterExperience(EXPERIENCE, 'qa-reliability');
  assert.deepEqual(
    qa.map((entry) => entry.id),
    ['zipydo', 'infocerv-infra'],
  );

  const study = filterExperience(EXPERIENCE, 'study');
  assert.deepEqual(
    study.map((entry) => entry.id),
    ['cybersecurity-study'],
  );
});

test('URL state parsing and serialization enforce lowercase kebab-case slugs and legacy aliases', () => {
  assert.equal(slugifyUrlToken('API Contract Testing'), 'api-contract-testing');
  assert.equal(slugifyUrlToken('Next.js'), 'next-js');
  assert.equal(slugifyUrlToken('AI Orchestration'), 'ai-orchestration');

  const parsed = parsePortfolioUrlState(
    '?category=systems-rust&track=engineering&skill=api-contract-testing&project=star-backend&note=anonymous-peer-review&topic=ai-orchestration',
  );
  assert.deepEqual(parsed, {
    section: 'home',
    category: 'systems-rust',
    track: 'engineering',
    skill: 'API Contract Testing',
    project: 'star-backend',
    note: 'anonymous-peer-review',
    topic: 'AI Orchestration',
  });

  const query = serializePortfolioUrlState(parsed);
  assert.equal(
    query,
    '?category=systems-rust&track=engineering&skill=api-contract-testing&project=star-backend&note=anonymous-peer-review&topic=ai-orchestration',
  );
  assert.deepEqual(parsePortfolioUrlState(query), parsed);

  // Legacy short slugs & mixed-case params resolve cleanly and re-serialize canonically
  const legacy = parsePortfolioUrlState(
    '?skill=Next.js&project=offline-billing&topic=System+Design',
  );
  assert.equal(legacy.skill, 'Next.js');
  assert.equal(legacy.project, 'desktop-billing-app');
  assert.equal(legacy.topic, 'System Design');
  assert.equal(
    serializePortfolioUrlState(legacy),
    '?skill=next-js&project=desktop-billing-app&topic=system-design',
  );

  const fallback = parsePortfolioUrlState('?category=unknown&track=nope&project=missing&note=nope&skill=nonexistent-tool');
  assert.equal(fallback.category, 'all');
  assert.equal(fallback.track, 'all');
  assert.equal(fallback.project, null);
  assert.equal(fallback.note, null);
  assert.equal(fallback.skill, null);
  assert.equal(serializePortfolioUrlState(fallback), '');
});

test('path-based router produces clean hash-free URLs and upgrades legacy hashes', () => {
  const home = parsePortfolioLocation('/', '', '#top');
  assert.equal(home.section, 'home');
  assert.equal(serializePortfolioUrl(home), '/');

  const projectsHash = parsePortfolioLocation('/', '', '#projects');
  assert.equal(projectsHash.section, 'projects');
  assert.equal(serializePortfolioUrl(projectsHash), '/projects');

  const inventory = parsePortfolioLocation('/projects/inventory');
  assert.equal(inventory.section, 'project-inventory');
  assert.equal(serializePortfolioUrl(inventory), '/projects/inventory');

  const caseStudy = parsePortfolioLocation('/projects/star-backend');
  assert.equal(caseStudy.section, 'projects');
  assert.equal(caseStudy.project, 'star-backend');
  assert.equal(serializePortfolioUrl(caseStudy), '/projects/star-backend');

  const legacyCaseStudy = parsePortfolioLocation('/', '?project=offline-billing');
  assert.equal(legacyCaseStudy.project, 'desktop-billing-app');
  assert.equal(serializePortfolioUrl(legacyCaseStudy), '/projects/desktop-billing-app');

  const note = parsePortfolioLocation('/writing/anonymous-peer-review');
  assert.equal(note.section, 'writing');
  assert.equal(note.note, 'anonymous-peer-review');
  assert.equal(serializePortfolioUrl(note), '/writing/anonymous-peer-review');

  const filtered = parsePortfolioLocation('/experience', '?track=qa-reliability&skill=API+Contract+Testing');
  assert.equal(filtered.section, 'experience');
  assert.equal(
    serializePortfolioUrl(filtered),
    '/experience?track=qa-reliability&skill=api-contract-testing',
  );

  const unknown = parsePortfolioLocation('/nonexistent/route');
  assert.equal(unknown.section, 'home');
  assert.equal(serializePortfolioUrl(unknown), '/');
});

test('computeTimelineSpan produces bounded horizontal percentages', () => {
  const span = computeTimelineSpan('2022-10', '2023-07', '2022-10', '2026-12');
  assert.equal(span.leftPercent, 0);
  assert.ok(span.widthPercent > 0 && span.widthPercent < 100);
  assert.equal(span.durationMonths, 10);

  const current = computeTimelineSpan('2026-06', null, '2022-10', '2026-12');
  assert.ok(current.leftPercent > 80);
  assert.ok(current.leftPercent + current.widthPercent <= 100.01);
  assert.equal(current.durationMonths, 7);
});

test('filterNotesByTopic narrows writing index', () => {
  assert.equal(filterNotesByTopic(TECHNICAL_NOTES, 'All').length, TECHNICAL_NOTES.length);
  const concurrency = filterNotesByTopic(TECHNICAL_NOTES, 'Concurrency');
  assert.equal(concurrency.length, 1);
  assert.equal(concurrency[0].id, 'bounded-worker-pools');
});

test('validateContactDraft catches invalid fields and accepts valid input', () => {
  const invalid = validateContactDraft({
    name: 'A',
    email: 'not-an-email',
    subject: 'Hi',
    message: 'Too short',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.subject);
  assert.ok(invalid.message);

  const valid = validateContactDraft({
    name: 'Asha Menon',
    email: 'asha@example.com',
    subject: 'Systems engineering role',
    message: 'Would love to talk about architecture and multi-model orchestration.',
  });
  assert.deepEqual(valid, {});
});

test('buildInquiryMessage and buildEngineerSummary produce clean updated plain text', () => {
  const message = buildInquiryMessage(
    {
      name: '  Asha Menon ',
      email: ' asha@example.com ',
      subject: ' Architecture discussion ',
      message: '  Interested in learning more about STAR-Backend.  ',
    },
    'Project Walkthrough',
  );
  assert.equal(
    message,
    [
      'Topic: Project Walkthrough',
      'Subject: Architecture discussion',
      'From: Asha Menon <asha@example.com>',
      '',
      'Interested in learning more about STAR-Backend.',
    ].join('\n'),
  );

  const mailtoUrl = buildMailtoInquiryUrl(
    'padmanabhansubramanian28@gmail.com',
    {
      name: '  Asha Menon ',
      email: ' asha@example.com ',
      subject: ' Architecture discussion ',
      message: '  Interested in learning more about STAR-Backend.  ',
    },
    'Project Walkthrough',
  );
  assert.ok(mailtoUrl.startsWith('mailto:padmanabhansubramanian28@gmail.com?'));
  assert.ok(mailtoUrl.includes('subject=Architecture%20discussion'));
  assert.ok(!mailtoUrl.includes('+'));
  assert.ok(mailtoUrl.includes('From%3A%20Asha%20Menon%20(asha%40example.com)'));
  assert.ok(mailtoUrl.includes('Interested%20in%20learning%20more%20about%20STAR-Backend.'));

  const summary = buildEngineerSummary();
  assert.ok(summary.includes('13 distinct qualifying projects'));
  assert.ok(summary.includes('TypeScript (7)'));
  assert.ok(summary.includes('Rust (4)'));
  assert.ok(summary.includes('STAR-Backend'));
  assert.ok(summary.includes('Zipydo Technologies'));
  assert.ok(!summary.includes('Independent Technical Study'));
});

test('isSafeExternalUrl allows only http(s) URLs and blocks unsafe schemes', () => {
  assert.equal(isSafeExternalUrl('https://github.com/example/repo'), true);
  assert.equal(isSafeExternalUrl('http://example.com/repo'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('JAVASCRIPT:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeExternalUrl('vbscript:msgbox(1)'), false);
  assert.equal(isSafeExternalUrl('//evil.example/path'), false);
  assert.equal(isSafeExternalUrl('not-a-url'), false);
  assert.equal(isSafeExternalUrl(''), false);
  assert.equal(isSafeExternalUrl(null), false);
});

test('resolveActiveSectionAtScroll tracks top hero, middle sections, and bottom contact footer', () => {
  const sections = [
    { section: 'projects' as const, top: 1400 },
    { section: 'experience' as const, top: 3200 },
    { section: 'capabilities' as const, top: 4400 },
    { section: 'writing' as const, top: 5300 },
    { section: 'contact' as const, top: 6100 },
  ];

  assert.equal(resolveActiveSectionAtScroll(0, 900, 6800, sections), 'home');
  assert.equal(resolveActiveSectionAtScroll(35, 900, 6800, sections), 'home');
  assert.equal(resolveActiveSectionAtScroll(800, 900, 6800, sections), 'home');
  assert.equal(resolveActiveSectionAtScroll(1250, 900, 6800, sections), 'projects');
  assert.equal(resolveActiveSectionAtScroll(3100, 900, 6800, sections), 'experience');
  assert.equal(resolveActiveSectionAtScroll(4300, 900, 6800, sections), 'capabilities');
  assert.equal(resolveActiveSectionAtScroll(5200, 900, 6800, sections), 'writing');
  assert.equal(resolveActiveSectionAtScroll(5890, 900, 6800, sections), 'contact');
});
