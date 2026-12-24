<script lang="ts">
  import { ArrowUpRight } from '@lucide/svelte';
  import { revealOnScroll } from '../actions/revealOnScroll';
  import {
    HERO_MEDIA,
    NOTE_TOPICS,
    TECHNICAL_NOTES,
    type TechnicalNote,
  } from '../data/portfolio';
  import { handleTabListKeyDown } from '../utils/keyboard';
  import { filterNotesByTopic } from '../utils/portfolio';

  interface Props {
    selectedTopic: string;
    onSelectTopic: (topic: string) => void;
    onOpenNote: (note: TechnicalNote) => void;
  }

  let { selectedTopic, onSelectTopic, onOpenNote }: Props = $props();

  let imageFailed = $state(false);
  let visible = $state(false);

  const visibleNotes = $derived(filterNotesByTopic(TECHNICAL_NOTES, selectedTopic));
  const featuredNote = $derived(visibleNotes[0]);
  const restNotes = $derived(visibleNotes.slice(1));
</script>

<section
  id="writing"
  use:revealOnScroll={(isVisible) => (visible = isVisible)}
  aria-labelledby="writing-heading"
  class="bg-surface py-20 md:py-28"
>
  <div class="mx-auto max-w-[1360px] px-6 md:px-10">
    <div
      class="reveal-block flex flex-col gap-6 border-b border-ink pb-8 lg:flex-row lg:items-end lg:justify-between"
      data-visible={visible ? 'true' : 'false'}
    >
      <div class="flex items-start gap-6">
        <span aria-hidden="true" class="plate-numeral hidden text-[4.6rem] text-ink/[0.06] sm:block">
          05
        </span>
        <div>
          <p class="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
            05. Technical Explorations &amp; Writing
          </p>
          <h2
            id="writing-heading"
            class="mt-3 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-black leading-[1.01] tracking-[-0.035em] text-ink [text-wrap:balance]"
          >
            Technical notes.
          </h2>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Filter essays by topic"
        tabindex="0"
        class="flex flex-wrap items-center gap-1.5 lg:flex-nowrap lg:shrink-0"
        onkeydown={(event) =>
          handleTabListKeyDown(event, NOTE_TOPICS, selectedTopic, onSelectTopic)}
      >
        {#each NOTE_TOPICS as topic (topic)}
          {@const active = selectedTopic === topic}
          <button
            type="button"
            role="tab"
            aria-selected={active}
            onclick={() => onSelectTopic(topic)}
            class="min-h-[38px] border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion {active
              ? 'border-ink bg-ink text-white'
              : 'border-rule bg-paper text-graphite hover:border-ink hover:text-ink'}"
          >
            {topic}
          </button>
        {/each}
      </div>
    </div>

    <!-- Featured Essay + Architectural Photography Split -->
    {#if featuredNote}
      <div class="group mt-12 grid grid-cols-1 gap-10 border-b border-ink pb-12 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        <figure class="flex flex-col lg:col-span-5">
          <div class="flex-1 overflow-hidden border border-ink bg-paper">
            {#if !imageFailed}
              <img
                src={HERO_MEDIA.architectureForms}
                alt="Monochrome close-up photograph of a software developer typing on a mechanical keyboard in front of a laptop displaying split code editor panes"
                referrerpolicy="no-referrer"
                onerror={() => (imageFailed = true)}
                class="editorial-photo h-full min-h-[250px] w-full object-cover"
              />
            {:else}
              <div class="flex h-full min-h-[250px] w-full items-center justify-center bg-paper p-6 text-sm text-graphite">
                Code Editor &amp; Mechanical Keyboard
              </div>
            {/if}
          </div>
          <figcaption class="mt-3 flex items-center justify-between gap-2 font-mono-label text-[11px] text-graphite">
            <span>Structural restraint as an engineering principle.</span>
            <span class="shrink-0 text-ink/45">FIG. 02</span>
          </figcaption>
        </figure>

        <div class="flex flex-col justify-between lg:col-span-7">
          <div>
            <p class="font-mono-label text-xs uppercase tracking-[0.08em] text-vermilion">
              Featured Note · {featuredNote.index} · {featuredNote.topic} · {featuredNote.readTime}
            </p>
            <h3 class="mt-4 font-display text-[clamp(1.8rem,3.1vw,2.75rem)] font-black leading-[1.05] tracking-[-0.032em] text-ink [text-wrap:balance] transition-colors group-hover:text-vermilion">
              {featuredNote.title}
            </h3>
            <div class="mt-5 h-[1px] w-12 bg-ink" aria-hidden="true"></div>
            <p class="mt-5 max-w-[62ch] text-[15.5px] leading-[1.75] text-graphite">
              {featuredNote.excerpt}
            </p>
          </div>

          <div class="mt-8 pt-4">
            <button
              type="button"
              onclick={() => onOpenNote(featuredNote)}
              class="inline-flex min-h-[44px] items-center gap-2 bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-vermilion transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion whitespace-nowrap shrink-0"
            >
              <span>Read note</span>
              <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    {/if}

    <!-- Secondary Editorial Index -->
    {#if restNotes.length > 0}
      <div class="divide-y divide-rule border-b border-rule">
        {#each restNotes as note (note.id)}
          <article class="swiss-top-rule">
            <button
              type="button"
              onclick={() => onOpenNote(note)}
              class="group grid w-full grid-cols-1 gap-3 py-8 text-left transition-colors hover:bg-paper/65 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vermilion md:grid-cols-12 md:items-baseline md:gap-8 sm:px-3 sm:-mx-3"
            >
              <div class="flex items-center gap-3 text-xs text-graphite md:col-span-3">
                <span class="font-mono-label font-medium text-vermilion">{note.index}</span>
                <span aria-hidden="true">·</span>
                <span>{note.topic}</span>
              </div>

              <div class="md:col-span-5">
                <h3 class="font-display text-xl font-extrabold leading-snug tracking-[-0.02em] text-ink group-hover:text-vermilion transition-colors">
                  {note.title}
                </h3>
                <p class="mt-2 max-w-[56ch] text-sm leading-[1.62] text-graphite">{note.excerpt}</p>
              </div>

              <div class="flex items-center justify-between md:col-span-4 md:justify-end md:gap-6">
                <span class="font-mono-label text-xs text-graphite">{note.readTime}</span>
                <ArrowUpRight
                  class="h-5 w-5 shrink-0 text-graphite transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-vermilion"
                  aria-hidden="true"
                />
              </div>
            </button>
          </article>
        {/each}
      </div>
    {/if}
  </div>
</section>
