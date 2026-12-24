<script lang="ts">
  import { ArrowUpRight, Lock, X } from '@lucide/svelte';
  import { revealOnScroll } from '../actions/revealOnScroll';
  import {
    PROJECT_CATEGORIES,
    PROJECT_INVENTORY,
    PROJECTS,
    type ProjectCaseStudy,
    type ProjectCategory,
    type ProjectInventoryStatus,
  } from '../data/portfolio';
  import { handleTabListKeyDown } from '../utils/keyboard';
  import { filterInventoryBySkill, isSafeExternalUrl } from '../utils/portfolio';
  import ArchitectureDiagram from './ArchitectureDiagram.svelte';

  interface Props {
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

  let {
    projects,
    totalCount,
    selectedCategory,
    activeCapability,
    onSelectCategory,
    onClearCapability,
    onOpenProject,
    onRequestWalkthrough,
  }: Props = $props();

  const categoryIds = PROJECT_CATEGORIES.map((category) => category.id);
  let statusFilter = $state<InventoryStatusFilter>('all');
  let sectionVisible = $state(false);

  const capabilityFilteredInventory = $derived(
    filterInventoryBySkill(PROJECT_INVENTORY, activeCapability),
  );

  const visibleInventory = $derived(
    statusFilter === 'all'
      ? capabilityFilteredInventory
      : capabilityFilteredInventory.filter((item) => item.status === statusFilter),
  );

  const statusCounts = $derived.by(() => {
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
  });

  const statusTabs = $derived<{ id: InventoryStatusFilter; label: string; count: number }[]>([
    { id: 'all', label: 'All', count: statusCounts.all },
    { id: 'project', label: 'Hands-on', count: statusCounts.project },
    { id: 'prototype', label: 'Prototype', count: statusCounts.prototype },
    { id: 'professional', label: 'Professional', count: statusCounts.professional },
  ]);

  function handleOpenById(featuredProjectId: string) {
    const match = PROJECTS.find((p) => p.id === featuredProjectId);
    if (match) {
      onOpenProject(match);
    }
  }
</script>

<section
  id="projects"
  use:revealOnScroll={(isVisible) => (sectionVisible = isVisible)}
  aria-labelledby="projects-heading"
  class="border-b border-rule bg-paper py-20 md:py-28"
>
  <div class="mx-auto max-w-[1360px] px-6 md:px-10">
    <!-- Section Header -->
    <div
      class="reveal-block flex flex-col gap-6 border-b border-ink pb-8 lg:flex-row lg:items-end lg:justify-between"
      data-visible={sectionVisible ? 'true' : 'false'}
    >
      <div class="flex items-start gap-6">
        <span aria-hidden="true" class="plate-numeral hidden text-[4.6rem] text-ink/[0.06] sm:block">
          02
        </span>
        <div>
          <p class="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
            02. Selected Technical Projects · {totalCount} Featured of {PROJECT_INVENTORY.length}
            Qualifying
          </p>
          <h2
            id="projects-heading"
            class="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] font-black leading-[1] tracking-[-0.038em] text-ink [text-wrap:balance]"
          >
            Reliable systems.
          </h2>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Filter projects by engineering area"
        tabindex="0"
        class="flex flex-wrap items-center gap-1.5"
        onkeydown={(event) =>
          handleTabListKeyDown(event, categoryIds, selectedCategory, onSelectCategory)}
      >
        {#each PROJECT_CATEGORIES as category (category.id)}
          {@const active = selectedCategory === category.id}
          <button
            type="button"
            role="tab"
            aria-selected={active}
            onclick={() => onSelectCategory(category.id)}
            class="min-h-[40px] border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion {active
              ? 'border-ink bg-ink text-white'
              : 'border-rule bg-surface text-graphite hover:border-ink hover:text-ink'}"
          >
            {category.label}
          </button>
        {/each}
      </div>
    </div>

    <!-- Active Capability Filter Banner -->
    {#if activeCapability}
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-rule bg-surface px-5 py-3.5 text-sm">
        <p class="text-graphite">
          Filtering projects matching
          <span class="font-semibold text-ink">{activeCapability}</span>
          <span class="ml-2 font-mono-label text-xs">
            ({capabilityFilteredInventory.length} of {PROJECT_INVENTORY.length} qualifying projects
            · {projects.length} of {totalCount} featured)
          </span>
        </p>
        <button
          type="button"
          onclick={() => {
            statusFilter = 'all';
            onClearCapability();
          }}
          class="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-vermilion hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
        >
          <X class="h-4 w-4" aria-hidden="true" />
          <span>Clear filter</span>
        </button>
      </div>
    {/if}

    <!-- Featured Case Study Index -->
    {#if projects.length === 0}
      <div class="border-b border-rule bg-surface px-6 py-16 text-center">
        <p class="font-display text-xl font-bold text-ink">
          {#if activeCapability && capabilityFilteredInventory.length > 0}
            No featured case studies use {activeCapability}, see {capabilityFilteredInventory.length}
            matching {capabilityFilteredInventory.length === 1 ? 'project' : 'projects'} in the
            inventory below.
          {:else}
            No featured case studies match this filter combination.
          {/if}
        </p>
        <p class="mt-2 text-sm text-graphite">
          Clear the active capability or switch back to All Projects to view every featured case
          study.
        </p>
        <button
          type="button"
          onclick={() => {
            onSelectCategory('all');
            statusFilter = 'all';
            onClearCapability();
          }}
          class="mt-6 inline-flex min-h-[44px] items-center bg-ink px-6 py-2.5 text-sm font-semibold text-white hover:bg-vermilion transition-colors"
        >
          Show all projects
        </button>
      </div>
    {:else}
      <div class="divide-y divide-ink border-b border-ink">
        {#each projects as project, idx (project.id)}
          {@const reverseOnDesktop = idx % 2 === 1}
          <article
            data-testid="project-card-{project.id}"
            class="group grid grid-cols-1 gap-8 py-12 lg:grid-cols-12 lg:items-start lg:gap-12 md:py-16"
          >
            <!-- Narrative Column -->
            <div
              class="flex flex-col justify-between lg:col-span-5 {reverseOnDesktop
                ? 'lg:order-2'
                : 'lg:order-1'}"
            >
              <div>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-graphite">
                  <span class="font-mono-label font-medium text-vermilion">
                    PLATE {project.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{project.subtitle}</span>
                  <span aria-hidden="true">·</span>
                  <span class="inline-flex items-center gap-1">
                    <Lock class="h-3 w-3" aria-hidden="true" />
                    <span>Private repo</span>
                  </span>
                </div>

                <h3 class="mt-3 font-display text-[clamp(1.9rem,3.1vw,2.85rem)] font-black leading-[1] tracking-[-0.032em] text-ink transition-colors group-hover:text-vermilion">
                  {project.title}
                </h3>

                <p class="mt-4 max-w-[60ch] text-[15px] leading-[1.7] text-graphite">
                  {project.summary}
                </p>

                <ul class="mt-6 space-y-2.5 border-t border-rule pt-5 text-sm leading-[1.6] text-ink">
                  {#each project.keyWork.slice(0, 3) as item (item)}
                    <li class="flex items-start gap-3">
                      <span aria-hidden="true" class="mt-2 h-1.5 w-1.5 shrink-0 bg-vermilion"></span>
                      <span>{item}</span>
                    </li>
                  {/each}
                </ul>
              </div>

              <div class="mt-8 flex flex-col gap-5">
                <p class="font-mono-label text-xs leading-relaxed text-graphite">
                  {project.technologies.join(' · ')}
                </p>

                <div class="flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onclick={() => onOpenProject(project)}
                    class="inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-vermilion focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion whitespace-nowrap shrink-0"
                  >
                    <span>Inspect Case Study</span>
                    <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
                  </button>
                  {#if isSafeExternalUrl(project.repository.configuredUrl)}
                    <a
                      href={project.repository.configuredUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="editorial-link inline-flex min-h-[44px] items-center text-sm font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
                    >
                      View repository
                    </a>
                  {:else}
                    <button
                      type="button"
                      onclick={() => onRequestWalkthrough(project)}
                      class="editorial-link inline-flex min-h-[44px] items-center text-sm font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
                    >
                      Request walkthrough
                    </button>
                  {/if}
                </div>
              </div>
            </div>

            <!-- Interactive Blueprint Column -->
            <div class="lg:col-span-7 {reverseOnDesktop ? 'lg:order-1' : 'lg:order-2'}">
              <div class="swiss-top-rule border border-ink bg-surface p-4 md:p-5 transition-colors group-hover:border-ink">
                <div class="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-label text-graphite">
                  <span class="inline-flex items-center gap-2">
                    <span aria-hidden="true" class="h-1.5 w-1.5 bg-vermilion"></span>
                    <span>Interactive Architecture Blueprint</span>
                  </span>
                  <button
                    type="button"
                    onclick={() => onOpenProject(project)}
                    class="inline-flex items-center gap-1 font-medium text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                  >
                    <span>Open walkthrough &amp; lab</span>
                    <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <ArchitectureDiagram {project} compact={true} />
              </div>
            </div>
          </article>
        {/each}
      </div>
    {/if}

    <!-- Curated 13-Project Qualifying Inventory Ledger -->
    <div id="project-inventory" data-testid="project-inventory-section" class="mt-16 pt-4 md:mt-20">
      <div class="flex flex-col gap-5 border-b border-ink pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
            Curated Project Inventory · {PROJECT_INVENTORY.length} Distinct Qualifying Projects
          </p>
          <h3 class="mt-2 font-display text-2xl font-black tracking-[-0.03em] text-ink md:text-[2.1rem]">
            Full project inventory.
          </h3>
          <p class="mt-2 max-w-xl text-xs leading-[1.6] text-graphite">
            CashBook frontend/backend and Infocerv repositories each count as one application.
            STAR-Backend and QwinHub are independent projects. Mirrors, forks, and starter templates
            are excluded.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter inventory by classification"
          tabindex="0"
          class="flex flex-wrap items-center gap-5 lg:shrink-0"
          onkeydown={(event) =>
            handleTabListKeyDown(
              event,
              statusTabs.map((t) => t.id),
              statusFilter,
              (next) => (statusFilter = next),
            )}
        >
          {#each statusTabs as tab (tab.id)}
            {@const active = statusFilter === tab.id}
            <button
              type="button"
              role="tab"
              aria-selected={active}
              onclick={() => (statusFilter = tab.id)}
              class="relative pb-2 font-mono-label text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion {active
                ? 'font-semibold text-vermilion'
                : 'text-graphite hover:text-ink'}"
            >
              <span>{tab.label}</span>
              <span class="ml-1.5 text-[11px] opacity-70">{tab.count}</span>
              {#if active}
                <span aria-hidden="true" class="absolute right-0 bottom-0 left-0 h-[2px] bg-vermilion"></span>
              {/if}
            </button>
          {/each}
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr class="border-b border-rule font-mono-label text-[11px] uppercase tracking-[0.06em] text-graphite">
              <th class="py-3.5 pr-4 font-medium">#</th>
              <th class="py-3.5 pr-6 font-medium">Project</th>
              <th class="py-3.5 pr-6 font-medium">Classification</th>
              <th class="py-3.5 font-medium">Technologies</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-rule text-sm">
            {#if visibleInventory.length === 0}
              <tr>
                <td colspan="4" class="py-10 text-center text-sm text-graphite">
                  No inventory projects match this filter.
                </td>
              </tr>
            {:else}
              {#each visibleInventory as item, idx (item.id)}
                <tr
                  data-testid="inventory-row-{item.id}"
                  class="group align-top transition-colors hover:bg-surface"
                >
                  <td class="py-4 pr-4 font-mono-label text-xs text-graphite group-hover:text-vermilion transition-colors">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td class="py-4 pr-6">
                    <div class="flex items-center gap-2.5">
                      <span class="font-semibold text-ink">{item.name}</span>
                      {#if item.featuredProjectId}
                        <button
                          type="button"
                          onclick={() => handleOpenById(item.featuredProjectId!)}
                          class="inline-flex items-center gap-0.5 font-mono-label text-[11px] text-vermilion hover:text-ink transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Case study</span>
                          <ArrowUpRight class="h-3 w-3" aria-hidden="true" />
                        </button>
                      {/if}
                    </div>
                    {#if item.note}
                      <p class="mt-1 text-xs text-graphite">{item.note}</p>
                    {/if}
                  </td>
                  <td class="py-4 pr-6 font-mono-label text-xs whitespace-nowrap">
                    <span
                      class={item.status === 'prototype'
                        ? 'text-vermilion'
                        : item.status === 'professional'
                          ? 'font-semibold text-ink'
                          : 'text-graphite'}
                    >
                      {item.classification}
                    </span>
                  </td>
                  <td
                    class="py-4 font-mono-label text-xs leading-relaxed text-graphite whitespace-nowrap group-hover:text-ink transition-colors"
                    title={item.technologies.join(' · ')}
                  >
                    {item.techSummary}
                  </td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</section>
