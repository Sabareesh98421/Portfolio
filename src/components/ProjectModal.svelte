<script lang="ts">
  import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    Check,
    Link2,
    Lock,
    X,
  } from '@lucide/svelte';
  import type { ProjectCaseStudy } from '../data/portfolio';
  import ArchitectureDiagram from './ArchitectureDiagram.svelte';
  import ProjectSimulation from './ProjectSimulation.svelte';

  interface Props {
    project: ProjectCaseStudy | null;
    allProjects: ProjectCaseStudy[];
    onClose: () => void;
    onSelectProject: (project: ProjectCaseStudy) => void;
    onRequestWalkthrough: (project: ProjectCaseStudy) => void;
  }

  let { project, allProjects, onClose, onSelectProject, onRequestWalkthrough }: Props = $props();

  let closeButton = $state<HTMLButtonElement | undefined>(undefined);
  let bodyEl = $state<HTMLDivElement | undefined>(undefined);
  let selectedNodeId = $state('');
  let linkCopied = $state(false);

  const currentIndex = $derived(
    project ? allProjects.findIndex((item) => item.id === project.id) : -1,
  );
  const prevProject = $derived(
    currentIndex >= 0
      ? allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length]
      : null,
  );
  const nextProject = $derived(
    currentIndex >= 0 ? allProjects[(currentIndex + 1) % allProjects.length] : null,
  );

  $effect(() => {
    if (!project) return;
    selectedNodeId = project.architecture.nodes[0]?.id ?? '';
    linkCopied = false;
    if (bodyEl) {
      bodyEl.scrollTop = 0;
    }
  });

  $effect(() => {
    if (!project) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (
        event.key === 'ArrowLeft' &&
        event.altKey &&
        prevProject &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        onSelectProject(prevProject);
      } else if (
        event.key === 'ArrowRight' &&
        event.altKey &&
        nextProject &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        onSelectProject(nextProject);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  async function handleCopyDeepLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
    linkCopied = true;
    window.setTimeout(() => (linkCopied = false), 2000);
  }

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }
</script>

{#if project}
  <div
    role="presentation"
    class="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 md:p-8"
    onclick={handleBackdropClick}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      class="animate-modal-enter relative flex max-h-[92vh] w-full max-w-[1060px] flex-col overflow-hidden border border-ink bg-surface"
    >
      <!-- Modal Header -->
      <div class="flex items-start justify-between gap-4 border-b border-ink bg-paper px-6 py-5 md:px-8">
        <div class="min-w-0">
          <p class="font-mono-label text-xs text-vermilion">
            Case Study {project.index} · {project.subtitle}
          </p>
          <h2
            id="case-study-title"
            class="mt-1.5 font-display text-2xl font-black tracking-[-0.03em] text-ink md:text-3xl"
          >
            {project.title}
          </h2>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onclick={handleCopyDeepLink}
            class="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 border border-rule bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
          >
            {#if linkCopied}
              <Check class="h-3.5 w-3.5 text-vermilion" aria-hidden="true" />
              <span>Link copied</span>
            {:else}
              <Link2 class="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy link</span>
            {/if}
          </button>
          <button
            bind:this={closeButton}
            type="button"
            onclick={onClose}
            aria-label="Close {project.title} case study"
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-ink bg-surface text-ink hover:bg-ink hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
          >
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <!-- Modal Body -->
      <div bind:this={bodyEl} class="overflow-y-auto px-6 py-8 md:px-8 md:py-10">
        <p class="font-mono-label text-xs text-graphite">
          {project.technologies.join(' · ')}
        </p>

        <div class="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div>
            <h3 class="font-display text-base font-bold text-ink">Problem context</h3>
            <p class="mt-2.5 text-sm leading-[1.7] text-graphite">{project.problemContext}</p>
          </div>
          <div>
            <h3 class="font-display text-base font-bold text-ink">Architectural approach</h3>
            <p class="mt-2.5 text-sm leading-[1.7] text-graphite">
              {project.architecturalApproach}
            </p>
          </div>
        </div>

        <div class="mt-10 border-t border-rule pt-8">
          <div class="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 class="font-display text-lg font-bold text-ink">
              Interactive Architecture Breakdown
            </h3>
            <p class="text-xs text-graphite">{project.architecture.caption}</p>
          </div>
          <ArchitectureDiagram
            {project}
            {selectedNodeId}
            onSelectNode={(nodeId) => (selectedNodeId = nodeId)}
          />
        </div>

        <div class="mt-10">
          <ProjectSimulation
            projectId={project.id}
            onSyncDiagramNode={(nodeId) => (selectedNodeId = nodeId)}
          />
        </div>

        <div class="mt-10 grid grid-cols-1 gap-8 border-t border-rule pt-8 md:grid-cols-12">
          <div class="space-y-8 md:col-span-7">
            <div>
              <h3 class="font-display text-lg font-bold text-ink">Key engineering work</h3>
              <ul class="mt-4 space-y-3 text-sm leading-[1.65] text-ink">
                {#each project.keyWork as item (item)}
                  <li class="flex items-start gap-3">
                    <span aria-hidden="true" class="mt-2 h-1.5 w-1.5 shrink-0 bg-vermilion"></span>
                    <span>{item}</span>
                  </li>
                {/each}
              </ul>
            </div>

            <div class="border-t border-rule pt-6">
              <h3 class="font-display text-base font-bold text-ink">Core invariants</h3>
              <ul class="mt-3 space-y-2.5 text-sm leading-[1.65] text-graphite">
                {#each project.invariants as item (item)}
                  <li class="flex items-start gap-3">
                    <span aria-hidden="true" class="mt-2 h-1.5 w-1.5 shrink-0 border border-ink"></span>
                    <span>{item}</span>
                  </li>
                {/each}
              </ul>
            </div>
          </div>

          <div class="space-y-6 md:col-span-5">
            <div class="border border-rule bg-paper p-5">
              <h4 class="font-display text-sm font-bold text-ink">Design trade-off</h4>
              <p class="mt-2 text-sm leading-[1.65] text-graphite">{project.tradeoff}</p>
            </div>

            <div class="border border-rule bg-paper p-5">
              <h4 class="font-display text-sm font-bold text-ink">Reliability takeaway</h4>
              <p class="mt-2 text-sm leading-[1.65] text-graphite">{project.reliabilityNote}</p>
            </div>

            <div class="border border-ink bg-surface p-5">
              <div class="flex items-center gap-2 text-xs font-semibold text-ink">
                <Lock class="h-3.5 w-3.5 text-vermilion" aria-hidden="true" />
                <span>{project.repository.label}</span>
              </div>
              <p class="mt-2 text-xs leading-[1.6] text-graphite">{project.repository.note}</p>
              <button
                type="button"
                onclick={() => onRequestWalkthrough(project)}
                class="mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-2 bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-vermilion transition-colors"
              >
                <span>Request walkthrough</span>
                <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Footer Traversal -->
      {#if prevProject && nextProject && allProjects.length > 1}
        <div class="flex items-center justify-between gap-4 border-t border-ink bg-paper px-6 py-4 md:px-8">
          <button
            type="button"
            onclick={() => onSelectProject(prevProject)}
            class="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
            <span class="hidden sm:inline">Previous:</span>
            <span>{prevProject.title}</span>
          </button>

          <span class="hidden font-mono-label text-[11px] text-graphite md:inline">
            {currentIndex + 1} / {allProjects.length}
          </span>

          <button
            type="button"
            onclick={() => onSelectProject(nextProject)}
            class="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
          >
            <span class="hidden sm:inline">Next:</span>
            <span>{nextProject.title}</span>
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      {/if}
    </div>
  </div>
{/if}
