<script lang="ts">
  import { ArrowUpRight } from '@lucide/svelte';
  import { revealOnScroll } from '../actions/revealOnScroll';
  import {
    CAPABILITY_GROUPS,
    EXPERIENCE,
    PROJECT_INVENTORY,
    PROJECTS,
    type FamiliarityClassification,
  } from '../data/portfolio';
  import { computeSkillMetric, shouldInterceptLinkClick } from '../utils/portfolio';

  interface Props {
    activeCapability: string | null;
    onSelectCapability: (skill: string, targetSection: 'projects' | 'experience') => void;
    onNavigate: (path: string) => void;
  }

  let { activeCapability, onSelectCapability, onNavigate }: Props = $props();
  let visible = $state(false);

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

  const employmentRoleCount = EXPERIENCE.filter((entry) => entry.track !== 'study').length;
  const studyEntryCount = EXPERIENCE.filter((entry) => entry.track === 'study').length;
</script>

<section
  id="capabilities"
  use:revealOnScroll={(isVisible) => (visible = isVisible)}
  aria-labelledby="capabilities-heading"
  class="border-b border-rule bg-paper py-20 md:py-28"
>
  <div class="mx-auto max-w-[1360px] px-6 md:px-10">
    <div
      class="reveal-block flex flex-col gap-5 border-b border-ink pb-8 lg:flex-row lg:items-end lg:justify-between"
      data-visible={visible ? 'true' : 'false'}
    >
      <div class="flex items-start gap-6">
        <span aria-hidden="true" class="plate-numeral hidden text-[4.6rem] text-ink/[0.06] sm:block">
          04
        </span>
        <div>
          <p class="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
            04. Technical Capabilities
          </p>
          <h2
            id="capabilities-heading"
            class="mt-3 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-black leading-[1.01] tracking-[-0.035em] text-ink [text-wrap:balance]"
          >
            Tools &amp; stack.
          </h2>
        </div>
      </div>

      <p class="max-w-sm text-sm leading-[1.6] text-graphite">
        Core tools grouped by how they were used across {employmentRoleCount} employment roles and
        hands-on projects — separating production work from exploratory prototypes.
      </p>
    </div>

    <div class="grid grid-cols-1 divide-y divide-rule border-b border-rule md:grid-cols-2 md:divide-y-0 lg:grid-cols-3">
      {#each CAPABILITY_GROUPS as group, idx (group.id)}
        <div
          class="flex flex-col py-8 md:px-8 md:py-10 {idx % 3 === 0
            ? 'lg:pl-0'
            : 'lg:border-l lg:border-rule'} {idx >= 3 ? 'lg:border-t lg:border-rule' : ''} {idx % 2 === 0
            ? 'md:max-lg:pl-0'
            : 'md:max-lg:border-l md:max-lg:border-rule'} {idx >= 2
            ? 'md:max-lg:border-t md:max-lg:border-rule'
            : ''}"
        >
          <div class="lg:min-h-[124px]">
            <p class="font-mono-label text-xs font-medium text-vermilion">
              {String(idx + 1).padStart(2, '0')}
            </p>
            <h3 class="mt-2 font-display text-xl font-extrabold tracking-[-0.02em] text-ink">
              {group.title}
            </h3>
            <p class="mt-2 text-sm leading-[1.6] text-graphite">{group.description}</p>
          </div>

          <ul class="mt-5 divide-y divide-rule/70 border-t border-rule/80">
            {#each group.skills as skill (skill)}
              {@const metric = computeSkillMetric(PROJECT_INVENTORY, EXPERIENCE, skill)}
              {@const totalMatches = metric.projectCount + metric.roleCount + metric.studyCount}
              {@const isActive = activeCapability === skill}
              {@const targetSection = metric.projectCount > 0 ? 'projects' : 'experience'}
              {@const classSummary = metric.classifications
                .map((cls) => SHORT_CLASS_LABEL[cls])
                .join(' · ')}
              <li class="py-2.5">
                {#if totalMatches > 0}
                  <button
                    type="button"
                    onclick={() => onSelectCapability(skill, targetSection)}
                    class="group flex w-full items-start justify-between gap-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion {isActive
                      ? 'text-vermilion font-semibold'
                      : 'text-ink hover:text-vermilion font-medium'}"
                  >
                    <div class="min-w-0">
                      <span class="block truncate text-sm">{skill}</span>
                      <span class="mt-0.5 block font-mono-label text-[10px] text-graphite/80">
                        {classSummary}
                      </span>
                    </div>
                    <span class="inline-flex items-center gap-1 font-mono-label text-[11px] text-graphite group-hover:text-vermilion shrink-0 pt-0.5">
                      <span>
                        {formatCountSummary(
                          metric.projectCount,
                          metric.roleCount,
                          metric.studyCount,
                        )}
                      </span>
                      <ArrowUpRight
                        class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                {:else}
                  <div class="flex items-center justify-between gap-3 text-sm text-graphite">
                    <span class="truncate font-medium text-ink/80">{skill}</span>
                    <span class="font-mono-label text-[11px] text-graphite/70 shrink-0">
                      Technical Practice
                    </span>
                  </div>
                {/if}
              </li>
            {/each}
          </ul>
        </div>
      {/each}

      <!-- 6th Grid Cell — Balanced 3×2 Swiss Data Specification Stamp -->
      <div class="paper-grain flex flex-col justify-between border-t border-rule bg-surface p-8 md:p-10 lg:border-l">
        <div>
          <p class="font-mono-label text-xs font-medium text-vermilion">06 · SPEC</p>
          <h3 class="mt-2 font-display text-xl font-extrabold tracking-[-0.02em] text-ink">
            Classification &amp; Count Rules
          </h3>
          <p class="mt-2 text-sm leading-[1.65] text-graphite">
            Production labels reflect paid engineering and QA roles. Project and prototype entries
            reflect hands-on exploration and architecture work. Overlapping wrappers are omitted.
          </p>

          <dl class="mt-7 divide-y divide-rule border-y border-ink/80 text-xs">
            <div class="flex items-baseline justify-between gap-3 py-3">
              <dt class="font-mono-label text-graphite">Qualifying projects</dt>
              <dd class="font-display text-2xl font-black text-ink">
                {PROJECT_INVENTORY.length}
              </dd>
            </div>
            <div class="flex items-baseline justify-between gap-3 py-3">
              <dt class="font-mono-label text-graphite">Featured case studies</dt>
              <dd class="font-display text-2xl font-black text-ink">{PROJECTS.length}</dd>
            </div>
            <div class="flex items-baseline justify-between gap-3 py-3">
              <dt class="font-mono-label text-graphite">Employment roles</dt>
              <dd class="font-display text-2xl font-black text-ink">{employmentRoleCount}</dd>
            </div>
            <div class="flex items-baseline justify-between gap-3 py-3">
              <dt class="font-mono-label text-graphite">Technical study entries</dt>
              <dd class="font-display text-2xl font-black text-vermilion">{studyEntryCount}</dd>
            </div>
          </dl>
        </div>
        <div class="mt-8">
          <a
            href="/contact"
            onclick={(event) => {
              if (shouldInterceptLinkClick(event)) {
                event.preventDefault();
                onNavigate('/contact');
              }
            }}
            class="editorial-link inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-vermilion transition-colors"
          >
            <span>Request walkthrough or CV</span>
            <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </div>
</section>
