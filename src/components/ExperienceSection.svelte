<script lang="ts">
  import { X } from '@lucide/svelte';
  import { revealOnScroll } from '../actions/revealOnScroll';
  import {
    EXPERIENCE,
    EXPERIENCE_TRACKS,
    PROFILE,
    type ExperienceEntry,
    type ExperienceTrack,
  } from '../data/portfolio';
  import { handleTabListKeyDown } from '../utils/keyboard';
  import {
    computeTimelineSpan,
    experienceMatchesSkill,
    filterExperience,
  } from '../utils/portfolio';

  interface Props {
    selectedTrack: ExperienceTrack;
    activeCapability: string | null;
    onSelectTrack: (track: ExperienceTrack) => void;
    onClearCapability: () => void;
  }

  let { selectedTrack, activeCapability, onSelectTrack, onClearCapability }: Props = $props();

  const TIMELINE_YEARS = ['2022', '2023', '2024', '2025', '2026'];
  const trackIds = EXPERIENCE_TRACKS.map((track) => track.id);

  let hoveredEntry = $state<ExperienceEntry | null>(null);
  let visible = $state(false);

  const trackFiltered = $derived(filterExperience(EXPERIENCE, selectedTrack));
  const visibleEntries = $derived(
    activeCapability
      ? trackFiltered.filter((entry) => experienceMatchesSkill(entry, activeCapability))
      : trackFiltered,
  );
  const hasSkillMatch = $derived(
    activeCapability
      ? EXPERIENCE.some((entry) => experienceMatchesSkill(entry, activeCapability))
      : false,
  );
  const entriesToRender = $derived(
    activeCapability && hasSkillMatch ? visibleEntries : trackFiltered,
  );
  const hoveredSpan = $derived(
    hoveredEntry ? computeTimelineSpan(hoveredEntry.startYM, hoveredEntry.endYM) : null,
  );
  const employmentCount = EXPERIENCE.filter((entry) => entry.track !== 'study').length;
  const studyCount = EXPERIENCE.filter((entry) => entry.track === 'study').length;
</script>

<section
  id="experience"
  use:revealOnScroll={(isVisible) => (visible = isVisible)}
  aria-labelledby="experience-heading"
  class="border-b border-rule bg-surface py-20 md:py-28"
>
  <div class="mx-auto max-w-[1360px] px-6 md:px-10">
    <div
      class="reveal-block flex flex-col gap-6 border-b border-ink pb-8 lg:flex-row lg:items-end lg:justify-between"
      data-visible={visible ? 'true' : 'false'}
    >
      <div class="flex items-start gap-6">
        <span aria-hidden="true" class="plate-numeral hidden text-[4.6rem] text-ink/[0.06] sm:block">
          03
        </span>
        <div>
          <p class="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
            03. Professional Experience
          </p>
          <h2
            id="experience-heading"
            class="mt-3 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-black leading-[1.01] tracking-[-0.035em] text-ink [text-wrap:balance]"
          >
            Engineering &amp; QA.
          </h2>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Filter experience timeline"
        tabindex="0"
        class="flex flex-wrap items-center gap-1.5 lg:flex-nowrap lg:shrink-0"
        onkeydown={(event) =>
          handleTabListKeyDown(event, trackIds, selectedTrack, onSelectTrack)}
      >
        {#each EXPERIENCE_TRACKS as track (track.id)}
          {@const active = selectedTrack === track.id}
          <button
            type="button"
            role="tab"
            aria-selected={active}
            onclick={() => onSelectTrack(track.id)}
            class="min-h-[40px] border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion {active
              ? 'border-ink bg-ink text-white'
              : 'border-rule bg-paper text-graphite hover:border-ink hover:text-ink'}"
          >
            {track.label}
          </button>
        {/each}
      </div>
    </div>

    <!-- Proportional Career Arc Strip (2022–2026) with locked readout row to prevent hover flicker -->
    <div class="no-print border-b border-rule py-7">
      <div class="mb-3 flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
        <p class="h-[20px] min-w-0 truncate font-mono-label text-[11px] leading-[20px] text-graphite">
          {#if hoveredEntry && hoveredSpan}
            <span class="font-semibold text-ink">{hoveredEntry.role}</span>
            <span class="hidden lg:inline"> · {hoveredEntry.organization}</span>
            {' · '}
            <span class="text-vermilion">
              {hoveredEntry.period} ({hoveredSpan.durationMonths} mo)
            </span>
          {:else}
            Career arc · Oct 2022 – Present (hover to inspect or click to filter)
          {/if}
        </p>
        <p class="h-[20px] shrink-0 whitespace-nowrap font-mono-label text-[11px] leading-[20px] text-graphite">
          {employmentCount} employment roles · {studyCount} technical study entry
        </p>
      </div>

      <div
        role="group"
        aria-label="Career timeline spans"
        class="relative h-10 overflow-hidden border border-ink/80 bg-paper"
        onmouseleave={() => (hoveredEntry = null)}
      >
        {#each [20, 40, 60, 80] as pct (pct)}
          <span
            aria-hidden="true"
            class="pointer-events-none absolute top-0 bottom-0 w-px bg-ink/10"
            style="left: {pct}%"
          ></span>
        {/each}

        {#each EXPERIENCE as entry (entry.id)}
          {@const span = computeTimelineSpan(entry.startYM, entry.endYM)}
          {@const isHighlighted =
            selectedTrack === entry.track ||
            (activeCapability ? experienceMatchesSkill(entry, activeCapability) : false)}
          {@const isCurrent = entry.endYM === null}
          {@const isStudy = entry.track === 'study'}
          <button
            type="button"
            onmouseenter={() => (hoveredEntry = entry)}
            onfocus={() => (hoveredEntry = entry)}
            onblur={() => (hoveredEntry = null)}
            onclick={() => onSelectTrack(selectedTrack === entry.track ? 'all' : entry.track)}
            title="{entry.role} · {entry.organization} ({entry.period})"
            aria-label="{entry.role} at {entry.organization}, {entry.period}. Filter to {entry.track} track."
            class="absolute top-1.5 bottom-1.5 border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-vermilion {isCurrent
              ? 'border-vermilion bg-vermilion text-white hover:bg-vermilion-dark'
              : isHighlighted
                ? 'border-ink bg-ink text-white'
                : isStudy
                  ? 'border-dashed border-ink/50 bg-surface text-ink hover:border-ink hover:bg-ink hover:text-white'
                  : 'border-ink/45 bg-surface text-ink hover:border-ink hover:bg-ink hover:text-white'}"
            style="left: {span.leftPercent}%; width: {span.widthPercent}%"
          >
            <span class="sr-only">{entry.role}</span>
          </button>
        {/each}
      </div>

      <div class="mt-2 flex justify-between font-mono-label text-[11px] text-graphite">
        {#each TIMELINE_YEARS as year (year)}
          <span>{year}</span>
        {/each}
      </div>
    </div>

    <!-- Active Capability Cross-Filter Banner -->
    {#if activeCapability && hasSkillMatch}
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-rule bg-paper px-5 py-3 text-sm">
        <p class="text-graphite">
          Showing roles referencing <span class="font-semibold text-ink">{activeCapability}</span>
          <span class="ml-2 font-mono-label text-xs">
            ({entriesToRender.length} of {EXPERIENCE.length})
          </span>
        </p>
        <button
          type="button"
          onclick={onClearCapability}
          class="inline-flex min-h-[34px] items-center gap-1.5 font-semibold text-vermilion hover:text-ink transition-colors whitespace-nowrap shrink-0"
        >
          <X class="h-4 w-4" aria-hidden="true" />
          <span>Clear filter</span>
        </button>
      </div>
    {/if}

    <!-- Chronological Ledger -->
    {#if entriesToRender.length === 0}
      <div class="border-b border-rule py-12 text-center">
        <p class="font-display text-lg font-bold text-ink">
          No roles match this track and capability filter.
        </p>
        <button
          type="button"
          onclick={() => {
            onSelectTrack('all');
            onClearCapability();
          }}
          class="mt-4 inline-flex min-h-[40px] items-center bg-ink px-5 py-2 text-xs font-semibold text-white hover:bg-vermilion transition-colors"
        >
          Reset timeline filters
        </button>
      </div>
    {:else}
      <ol class="divide-y divide-rule border-b border-rule">
        {#each entriesToRender as entry (entry.id)}
          {@const skillMatched = activeCapability
            ? experienceMatchesSkill(entry, activeCapability)
            : false}
          {@const isStudy = entry.track === 'study'}
          {@const span = computeTimelineSpan(entry.startYM, entry.endYM)}
          <li
            data-testid="experience-item-{entry.id}"
            onmouseenter={() => (hoveredEntry = entry)}
            onmouseleave={() => (hoveredEntry = null)}
            class="swiss-top-rule grid grid-cols-1 gap-4 py-8 transition-colors hover:bg-paper/60 md:grid-cols-12 md:gap-8 md:py-10 sm:px-3 sm:-mx-3 {skillMatched
              ? 'bg-paper/80'
              : ''}"
          >
            <div class="md:col-span-3">
              <p class="font-mono-label text-xs text-graphite">{entry.period}</p>
              <p class="mt-1 font-mono-label text-[11px] text-ink/55">
                {span.durationMonths} {span.durationMonths === 1 ? 'month' : 'months'}{isStudy
                  ? ' · Study'
                  : ''}
              </p>
              {#if entry.endYM === null}
                <p class="mt-1.5 inline-flex items-center gap-1.5 font-mono-label text-[11px] font-medium text-vermilion">
                  <span aria-hidden="true" class="h-1.5 w-1.5 bg-vermilion"></span>
                  <span>Current role</span>
                </p>
              {/if}
            </div>

            <div class="md:col-span-4">
              <h3 class="font-display text-xl font-extrabold leading-tight tracking-[-0.02em] text-ink">
                {entry.role}
              </h3>
              <p class="mt-1.5 text-sm font-medium text-graphite">{entry.organization}</p>
            </div>

            <div class="md:col-span-5">
              <ul class="space-y-2 text-sm leading-[1.65] text-ink">
                {#each entry.highlights as highlight (highlight)}
                  <li class="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      class="mt-2 h-1.5 w-1.5 shrink-0 {isStudy
                        ? 'border border-ink bg-transparent'
                        : 'bg-ink'}"
                    ></span>
                    <span>{highlight}</span>
                  </li>
                {/each}
              </ul>
              <p class="mt-4 font-mono-label text-xs text-graphite">
                {entry.technologies.join(' · ')}
              </p>
            </div>
          </li>
        {/each}
      </ol>
    {/if}

    <!-- Education Row -->
    <div class="mt-12 grid grid-cols-1 gap-4 border-t border-ink pt-8 md:grid-cols-12 md:items-baseline md:gap-8">
      <div class="md:col-span-3">
        <p class="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">Education</p>
      </div>
      <div class="md:col-span-4">
        <h3 class="font-display text-lg font-extrabold text-ink">{PROFILE.education.degree}</h3>
      </div>
      <div class="flex flex-wrap items-baseline justify-between gap-2 md:col-span-5">
        <p class="text-sm font-medium text-graphite">{PROFILE.education.institution}</p>
        <span class="font-mono-label text-xs font-medium text-ink">{PROFILE.education.year}</span>
      </div>
    </div>
  </div>
</section>
