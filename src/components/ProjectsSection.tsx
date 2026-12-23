import { ArrowUpRight, Lock, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PROJECT_CATEGORIES,
  PROJECT_INVENTORY,
  PROJECTS,
  type ProjectCaseStudy,
  type ProjectCategory,
  type ProjectInventoryStatus,
} from '../data/portfolio';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { handleTabListKeyDown } from '../utils/keyboard';
import { filterInventoryBySkill } from '../utils/portfolio';
import { ArchitectureDiagram } from './ArchitectureDiagram';

interface ProjectsSectionProps {
  projects: ProjectCaseStudy[];
  totalCount: number;
  selectedCategory: ProjectCategory;
  activeCapability: string | null;
  onSelectCategory: (category: ProjectCategory) => void;
  onClearCapability: () => void;
  onOpenProject: (project: ProjectCaseStudy) => void;
  onRequestWalkthrough: (project: ProjectCaseStudy) => void;
}

type InventoryStatusFilter = 'all' | ProjectInventoryStatus;

export function ProjectsSection({
  projects,
  totalCount,
  selectedCategory,
  activeCapability,
  onSelectCategory,
  onClearCapability,
  onOpenProject,
  onRequestWalkthrough,
}: ProjectsSectionProps) {
  const categoryIds = PROJECT_CATEGORIES.map((category) => category.id);
  const [statusFilter, setStatusFilter] = useState<InventoryStatusFilter>('all');
  const { ref: sectionRef, visible: sectionVisible } = useRevealOnScroll<HTMLElement>();

  const capabilityFilteredInventory = useMemo(
    () => filterInventoryBySkill(PROJECT_INVENTORY, activeCapability),
    [activeCapability],
  );

  const visibleInventory = useMemo(() => {
    if (statusFilter === 'all') return capabilityFilteredInventory;
    return capabilityFilteredInventory.filter((item) => item.status === statusFilter);
  }, [capabilityFilteredInventory, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts = {
      all: capabilityFilteredInventory.length,
      project: 0,
      prototype: 0,
      professional: 0,
    };
    for (const item of capabilityFilteredInventory) {
      counts[item.status] += 1;
    }
    return counts;
  }, [capabilityFilteredInventory]);

  const statusTabs: { id: InventoryStatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: statusCounts.all },
    { id: 'project', label: 'Hands-on', count: statusCounts.project },
    { id: 'prototype', label: 'Prototype', count: statusCounts.prototype },
    { id: 'professional', label: 'Professional', count: statusCounts.professional },
  ];

  const handleOpenById = (featuredProjectId: string) => {
    const match = PROJECTS.find((p) => p.id === featuredProjectId);
    if (match) {
      onOpenProject(match);
    }
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="border-b border-rule bg-paper py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-6 md:px-10">
        {/* Section Header */}
        <div
          className="reveal-block flex flex-col gap-6 border-b border-ink pb-8 lg:flex-row lg:items-end lg:justify-between"
          data-visible={sectionVisible}
        >
          <div className="flex items-start gap-6">
            <span
              aria-hidden="true"
              className="plate-numeral hidden text-[4.6rem] text-ink/[0.06] sm:block"
            >
              02
            </span>
            <div>
              <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
                02. Selected Technical Projects · {totalCount} Featured of{' '}
                {PROJECT_INVENTORY.length} Qualifying
              </p>
              <h2
                id="projects-heading"
                className="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] font-black leading-[1] tracking-[-0.038em] text-ink [text-wrap:balance]"
              >
                Reliable systems.
              </h2>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by engineering area"
            className="flex flex-wrap items-center gap-1.5"
            onKeyDown={(event) =>
              handleTabListKeyDown(event, categoryIds, selectedCategory, onSelectCategory)
            }
          >
            {PROJECT_CATEGORIES.map((category) => {
              const active = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(category.id)}
                  className={`min-h-[40px] border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion ${
                    active
                      ? 'border-ink bg-ink text-white'
                      : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Capability Filter Banner */}
        {activeCapability && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule bg-surface px-5 py-3.5 text-sm">
            <p className="text-graphite">
              Filtering projects matching{' '}
              <span className="font-semibold text-ink">{activeCapability}</span>
              <span className="ml-2 font-mono-label text-xs">
                ({capabilityFilteredInventory.length} of {PROJECT_INVENTORY.length} qualifying
                projects · {projects.length} of {totalCount} featured)
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                onClearCapability();
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-vermilion hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Clear filter</span>
            </button>
          </div>
        )}

        {/* Featured Case Study Index */}
        {projects.length === 0 ? (
          <div className="border-b border-rule bg-surface px-6 py-16 text-center">
            <p className="font-display text-xl font-bold text-ink">
              {activeCapability && capabilityFilteredInventory.length > 0
                ? `No featured case studies use ${activeCapability}, see ${capabilityFilteredInventory.length} matching ${capabilityFilteredInventory.length === 1 ? 'project' : 'projects'} in the inventory below.`
                : 'No featured case studies match this filter combination.'}
            </p>
            <p className="mt-2 text-sm text-graphite">
              Clear the active capability or switch back to All Projects to view every featured
              case study.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                setStatusFilter('all');
                onClearCapability();
              }}
              className="mt-6 inline-flex min-h-[44px] items-center bg-ink px-6 py-2.5 text-sm font-semibold text-white hover:bg-vermilion transition-colors"
            >
              Show all projects
            </button>
          </div>
        ) : (
          <div className="divide-y divide-ink border-b border-ink">
            {projects.map((project, idx) => {
              const reverseOnDesktop = idx % 2 === 1;
              return (
                <article
                  key={project.id}
                  data-testid={`project-card-${project.id}`}
                  className="group grid grid-cols-1 gap-8 py-12 lg:grid-cols-12 lg:items-start lg:gap-12 md:py-16"
                >
                  {/* Narrative Column */}
                  <div
                    className={`flex flex-col justify-between lg:col-span-5 ${
                      reverseOnDesktop ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-graphite">
                        <span className="font-mono-label font-medium text-vermilion">
                          PLATE {project.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.subtitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>Private repo</span>
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-[clamp(1.9rem,3.1vw,2.85rem)] font-black leading-[1] tracking-[-0.032em] text-ink transition-colors group-hover:text-vermilion">
                        {project.title}
                      </h3>

                      <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.7] text-graphite">
                        {project.summary}
                      </p>

                      <ul className="mt-6 space-y-2.5 border-t border-rule pt-5 text-sm leading-[1.6] text-ink">
                        {project.keyWork.slice(0, 3).map((item) => (
                          <li key={item} className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-vermilion"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 flex flex-col gap-5">
                      <p className="font-mono-label text-xs leading-relaxed text-graphite">
                        {project.technologies.join(' · ')}
                      </p>

                      <div className="flex flex-wrap items-center gap-5">
                        <button
                          type="button"
                          onClick={() => onOpenProject(project)}
                          className="inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-vermilion focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion whitespace-nowrap shrink-0"
                        >
                          <span>Inspect Case Study</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                        {project.repository.configuredUrl ? (
                          <a
                            href={project.repository.configuredUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="editorial-link inline-flex min-h-[44px] items-center text-sm font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
                          >
                            View repository
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onRequestWalkthrough(project)}
                            className="editorial-link inline-flex min-h-[44px] items-center text-sm font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
                          >
                            Request walkthrough
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Blueprint Column */}
                  <div
                    className={`lg:col-span-7 ${
                      reverseOnDesktop ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="swiss-top-rule border border-ink bg-surface p-4 md:p-5 transition-colors group-hover:border-ink">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-label text-graphite">
                        <span className="inline-flex items-center gap-2">
                          <span aria-hidden="true" className="h-1.5 w-1.5 bg-vermilion" />
                          <span>Interactive Architecture Blueprint</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenProject(project)}
                          className="inline-flex items-center gap-1 font-medium text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                        >
                          <span>Open walkthrough &amp; lab</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <ArchitectureDiagram project={project} compact />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Curated 13-Project Qualifying Inventory Ledger */}
        <div
          id="project-inventory"
          data-testid="project-inventory-section"
          className="mt-16 pt-4 md:mt-20"
        >
          <div className="flex flex-col gap-5 border-b border-ink pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
                Curated Project Inventory · {PROJECT_INVENTORY.length} Distinct Qualifying Projects
              </p>
              <h3 className="mt-2 font-display text-2xl font-black tracking-[-0.03em] text-ink md:text-[2.1rem]">
                Full project inventory.
              </h3>
              <p className="mt-2 max-w-xl text-xs leading-[1.6] text-graphite">
                CashBook frontend/backend and Infocerv repositories each count as one application.
                STAR-Backend and QwinHub are independent projects. Mirrors, forks, and starter
                templates are excluded.
              </p>
            </div>

            {/* Quiet Underline Classification Filter */}
            <div
              role="tablist"
              aria-label="Filter inventory by classification"
              className="flex flex-wrap items-center gap-5 lg:shrink-0"
              onKeyDown={(event) =>
                handleTabListKeyDown(
                  event,
                  statusTabs.map((t) => t.id),
                  statusFilter,
                  setStatusFilter,
                )
              }
            >
              {statusTabs.map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`relative pb-2 font-mono-label text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion ${
                      active
                        ? 'font-semibold text-vermilion'
                        : 'text-graphite hover:text-ink'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="ml-1.5 text-[11px] opacity-70">{tab.count}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-[2px] bg-vermilion"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-rule font-mono-label text-[11px] uppercase tracking-[0.06em] text-graphite">
                  <th className="py-3.5 pr-4 font-medium">#</th>
                  <th className="py-3.5 pr-6 font-medium">Project</th>
                  <th className="py-3.5 pr-6 font-medium">Classification</th>
                  <th className="py-3.5 font-medium">Technologies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule text-sm">
                {visibleInventory.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm text-graphite">
                      No inventory projects match this filter.
                    </td>
                  </tr>
                ) : (
                  visibleInventory.map((item, idx) => (
                    <tr
                      key={item.id}
                      data-testid={`inventory-row-${item.id}`}
                      className="group align-top transition-colors hover:bg-surface"
                    >
                      <td className="py-4 pr-4 font-mono-label text-xs text-graphite group-hover:text-vermilion transition-colors">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-4 pr-6">
                        <div className="flex items-center gap-2.5">
                          <span className="font-semibold text-ink">{item.name}</span>
                          {item.featuredProjectId && (
                            <button
                              type="button"
                              onClick={() => handleOpenById(item.featuredProjectId!)}
                              className="inline-flex items-center gap-0.5 font-mono-label text-[11px] text-vermilion hover:text-ink transition-colors whitespace-nowrap shrink-0"
                            >
                              <span>Case study</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        {item.note && (
                          <p className="mt-1 text-xs text-graphite">{item.note}</p>
                        )}
                      </td>
                      <td className="py-4 pr-6 font-mono-label text-xs whitespace-nowrap">
                        <span
                          className={
                            item.status === 'prototype'
                              ? 'text-vermilion'
                              : item.status === 'professional'
                                ? 'font-semibold text-ink'
                                : 'text-graphite'
                          }
                        >
                          {item.classification}
                        </span>
                      </td>
                      <td
                        className="py-4 font-mono-label text-xs leading-relaxed text-graphite whitespace-nowrap group-hover:text-ink transition-colors"
                        title={item.technologies.join(' · ')}
                      >
                        {item.techSummary}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
