import { ArrowUpRight } from 'lucide-react';
import {
  CAPABILITY_GROUPS,
  EXPERIENCE,
  PROJECT_INVENTORY,
  PROJECTS,
  type FamiliarityClassification,
} from '../data/portfolio';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { computeSkillMetric, shouldInterceptLinkClick } from '../utils/portfolio';

interface CapabilitiesSectionProps {
  activeCapability: string | null;
  onSelectCapability: (skill: string, targetSection: 'projects' | 'experience') => void;
  onNavigate: (path: string) => void;
}

const SHORT_CLASS_LABEL: Record<FamiliarityClassification, string> = {
  'Professional Experience': 'Professional',
  'Hands-on Projects': 'Hands-on',
  'Prototype / Exploration': 'Prototype',
  'Technical Practice': 'Practice',
};

function formatCountSummary(projectCount: number, roleCount: number, studyCount: number): string {
  const parts: string[] = [];
  if (projectCount > 0) {
    parts.push(`${projectCount} ${projectCount === 1 ? 'project' : 'projects'}`);
  }
  if (roleCount > 0) {
    parts.push(`${roleCount} ${roleCount === 1 ? 'role' : 'roles'}`);
  }
  if (parts.length === 0 && studyCount > 0) {
    parts.push(`${studyCount} study`);
  }
  return parts.join(' · ') || 'Practice';
}

export function CapabilitiesSection({
  activeCapability,
  onSelectCapability,
  onNavigate,
}: CapabilitiesSectionProps) {
  const employmentRoleCount = EXPERIENCE.filter((entry) => entry.track !== 'study').length;
  const studyEntryCount = EXPERIENCE.filter((entry) => entry.track === 'study').length;
  const { ref, visible } = useRevealOnScroll<HTMLElement>();

  return (
    <section
      id="capabilities"
      ref={ref}
      aria-labelledby="capabilities-heading"
      className="border-b border-rule bg-paper py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        <div
          className="reveal-block flex flex-col gap-5 border-b border-ink pb-8 lg:flex-row lg:items-end lg:justify-between"
          data-visible={visible}
        >
          <div className="flex items-start gap-6">
            <span
              aria-hidden="true"
              className="plate-numeral hidden text-[4.6rem] text-ink/[0.06] sm:block"
            >
              04
            </span>
            <div>
              <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
                04. Technical Capabilities
              </p>
              <h2
                id="capabilities-heading"
                className="mt-3 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-black leading-[1.01] tracking-[-0.035em] text-ink [text-wrap:balance]"
              >
                Tools &amp; stack.
              </h2>
            </div>
          </div>

          <p className="max-w-sm text-sm leading-[1.6] text-graphite">
            A focused shortlist of core tools across {employmentRoleCount} employment roles and{' '}
            AI-assisted projects. Overlapping tools are omitted.
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-rule border-b border-rule md:grid-cols-2 md:divide-y-0 lg:grid-cols-3">
          {CAPABILITY_GROUPS.map((group, idx) => (
            <div
              key={group.id}
              className={`flex flex-col py-8 md:px-8 md:py-10 ${
                idx % 3 === 0 ? 'lg:pl-0' : 'lg:border-l lg:border-rule'
              } ${idx >= 3 ? 'lg:border-t lg:border-rule' : ''} ${
                idx % 2 === 0 ? 'md:max-lg:pl-0' : 'md:max-lg:border-l md:max-lg:border-rule'
              } ${idx >= 2 ? 'md:max-lg:border-t md:max-lg:border-rule' : ''}`}
            >
              <div className="lg:min-h-[124px]">
                <p className="font-mono-label text-xs font-medium text-vermilion">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 font-display text-xl font-extrabold tracking-[-0.02em] text-ink">
                  {group.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.6] text-graphite">{group.description}</p>
              </div>

              <ul className="mt-5 divide-y divide-rule/70 border-t border-rule/80">
                {group.skills.map((skill) => {
                  const metric = computeSkillMetric(PROJECT_INVENTORY, EXPERIENCE, skill);
                  const totalMatches = metric.projectCount + metric.roleCount + metric.studyCount;
                  const isActive = activeCapability === skill;
                  const targetSection: 'projects' | 'experience' =
                    metric.projectCount > 0 ? 'projects' : 'experience';
                  const classSummary = metric.classifications
                    .map((cls) => SHORT_CLASS_LABEL[cls])
                    .join(' · ');

                  return (
                    <li key={skill} className="py-2.5">
                      {totalMatches > 0 ? (
                        <button
                          type="button"
                          onClick={() => onSelectCapability(skill, targetSection)}
                          className={`group flex w-full items-start justify-between gap-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion ${
                            isActive
                              ? 'text-vermilion font-semibold'
                              : 'text-ink hover:text-vermilion font-medium'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="block truncate text-sm">{skill}</span>
                            <span className="mt-0.5 block font-mono-label text-[10px] text-graphite/80">
                              {classSummary}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 font-mono-label text-[11px] text-graphite group-hover:text-vermilion shrink-0 pt-0.5">
                            <span>
                              {formatCountSummary(
                                metric.projectCount,
                                metric.roleCount,
                                metric.studyCount,
                              )}
                            </span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between gap-3 text-sm text-graphite">
                          <span className="truncate font-medium text-ink/80">{skill}</span>
                          <span className="font-mono-label text-[11px] text-graphite/70 shrink-0">
                            Technical Practice
                          </span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* 6th Grid Cell — Balanced 3×2 Swiss Data Specification Stamp */}
          <div className="paper-grain flex flex-col justify-between border-t border-rule bg-surface p-8 md:p-10 lg:border-l">
            <div>
              <p className="font-mono-label text-xs font-medium text-vermilion">06 · SPEC</p>
              <h3 className="mt-2 font-display text-xl font-extrabold tracking-[-0.02em] text-ink">
                Classification &amp; Count Rules
              </h3>
              <p className="mt-2 text-sm leading-[1.65] text-graphite">
                Counts reflect usage across roles and AI-assisted projects—not exhaustive
                documentation mastery. Redundant tools and overlapping wrappers are omitted here.
              </p>

              <dl className="mt-7 divide-y divide-rule border-y border-ink/80 text-xs">
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="font-mono-label text-graphite">Qualifying projects</dt>
                  <dd className="font-display text-2xl font-black text-ink">
                    {PROJECT_INVENTORY.length}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="font-mono-label text-graphite">Featured case studies</dt>
                  <dd className="font-display text-2xl font-black text-ink">{PROJECTS.length}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="font-mono-label text-graphite">Employment roles</dt>
                  <dd className="font-display text-2xl font-black text-ink">
                    {employmentRoleCount}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="font-mono-label text-graphite">Technical study entries</dt>
                  <dd className="font-display text-2xl font-black text-vermilion">
                    {studyEntryCount}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="mt-8">
              <a
                href="/contact"
                onClick={(event) => {
                  if (shouldInterceptLinkClick(event)) {
                    event.preventDefault();
                    onNavigate('/contact');
                  }
                }}
                className="editorial-link inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-vermilion transition-colors"
              >
                <span>Request walkthrough or CV</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
