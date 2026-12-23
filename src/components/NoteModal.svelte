<script lang="ts">
  import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Link2, X } from '@lucide/svelte';
  import type { TechnicalNote } from '../data/portfolio';

  interface Props {
    note: TechnicalNote | null;
    allNotes: TechnicalNote[];
    onClose: () => void;
    onSelectNote: (note: TechnicalNote) => void;
    onOpenRelatedProject?: (projectId: string) => void;
  }

  let { note, allNotes, onClose, onSelectNote, onOpenRelatedProject }: Props = $props();

  let closeButton = $state<HTMLButtonElement | undefined>(undefined);
  let articleEl = $state<HTMLElement | undefined>(undefined);
  let readProgress = $state(0);
  let linkCopied = $state(false);

  const currentIndex = $derived(note ? allNotes.findIndex((item) => item.id === note.id) : -1);
  const prevNote = $derived(
    currentIndex >= 0 ? allNotes[(currentIndex - 1 + allNotes.length) % allNotes.length] : null,
  );
  const nextNote = $derived(
    currentIndex >= 0 ? allNotes[(currentIndex + 1) % allNotes.length] : null,
  );

  $effect(() => {
    if (!note) return;
    readProgress = 0;
    linkCopied = false;
    if (articleEl) {
      articleEl.scrollTop = 0;
    }
  });

  $effect(() => {
    if (!note) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  function handleScroll() {
    if (!articleEl) return;
    const max = articleEl.scrollHeight - articleEl.clientHeight;
    readProgress = max > 0 ? Math.min(1, Math.max(0, articleEl.scrollTop / max)) : 1;
  }

  async function handleCopyDeepLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Ignore clipboard failures in restricted environments.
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

{#if note}
  <div
    role="presentation"
    class="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 md:p-8"
    onclick={handleBackdropClick}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
      class="animate-modal-enter relative flex max-h-[88vh] w-full max-w-[780px] flex-col overflow-hidden border border-ink bg-surface"
    >
      <div class="relative flex items-start justify-between gap-4 border-b border-ink bg-paper px-6 py-5 md:px-8">
        <div class="min-w-0">
          <p class="font-mono-label text-xs text-vermilion">
            Note {note.index} · {note.topic} · {note.readTime}
          </p>
          <h2
            id="note-modal-title"
            class="mt-1.5 font-display text-2xl font-black leading-tight tracking-[-0.025em] text-ink [text-wrap:balance]"
          >
            {note.title}
          </h2>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onclick={handleCopyDeepLink}
            class="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 border border-rule bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink transition-colors whitespace-nowrap shrink-0"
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
            aria-label="Close note {note.title}"
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-ink bg-surface text-ink hover:bg-ink hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
          >
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div
          aria-hidden="true"
          class="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-vermilion transition-transform duration-100"
          style="transform: scaleX({readProgress})"
        ></div>
      </div>

      <article
        bind:this={articleEl}
        onscroll={handleScroll}
        class="overflow-y-auto px-6 py-8 md:px-8 md:py-10"
      >
        <p class="font-display text-lg font-medium leading-[1.55] text-ink">
          {note.excerpt}
        </p>

        <div class="mt-8 space-y-7 border-t border-rule pt-7">
          {#each note.sections as section, idx (section.heading)}
            <section>
              <p class="font-mono-label text-[11px] text-vermilion">0{idx + 1}</p>
              <h3 class="mt-1 font-display text-lg font-bold text-ink">{section.heading}</h3>
              <p class="mt-2.5 max-w-[65ch] text-[15px] leading-[1.75] text-graphite">
                {section.body}
              </p>
            </section>
          {/each}
        </div>

        {#if note.relatedProjectId && onOpenRelatedProject}
          <div class="mt-10 border-t border-ink pt-6">
            <button
              type="button"
              onclick={() => {
                const projectId = note.relatedProjectId!;
                onClose();
                onOpenRelatedProject(projectId);
              }}
              class="inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-vermilion transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
            >
              <span>Open related case study</span>
              <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        {/if}
      </article>

      {#if prevNote && nextNote && allNotes.length > 1}
        <div class="flex items-center justify-between gap-4 border-t border-ink bg-paper px-6 py-4 md:px-8">
          <button
            type="button"
            onclick={() => onSelectNote(prevNote)}
            class="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
            <span class="max-w-[140px] truncate sm:max-w-[220px]">{prevNote.title}</span>
          </button>
          <span class="hidden font-mono-label text-[11px] text-graphite sm:inline">
            {currentIndex + 1} / {allNotes.length}
          </span>
          <button
            type="button"
            onclick={() => onSelectNote(nextNote)}
            class="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink hover:text-vermilion transition-colors whitespace-nowrap shrink-0"
          >
            <span class="max-w-[140px] truncate sm:max-w-[220px]">{nextNote.title}</span>
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      {/if}
    </div>
  </div>
{/if}
