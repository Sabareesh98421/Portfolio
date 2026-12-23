<script lang="ts">
  import { revealOnScroll } from '../actions/revealOnScroll';
  import { HERO_MEDIA, PHILOSOPHY_PRINCIPLES, PROFILE } from '../data/portfolio';

  let imageFailed = $state(false);
  let visible = $state(false);
</script>

<section
  id="philosophy"
  use:revealOnScroll={(isVisible) => (visible = isVisible)}
  aria-labelledby="philosophy-heading"
  class="border-b border-rule bg-surface py-20 md:py-28"
>
  <div class="mx-auto max-w-[1360px] px-6 md:px-10">
    <div
      class="reveal-block grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14"
      data-visible={visible ? 'true' : 'false'}
    >
      <!-- Left Anchor Column -->
      <div class="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="font-mono-label text-xs uppercase tracking-[0.1em] text-vermilion">
              01. Engineering Philosophy
            </p>
            <h2
              id="philosophy-heading"
              class="mt-3 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-black leading-[1.01] tracking-[-0.035em] text-ink [text-wrap:balance]"
            >
              Clear boundaries.
            </h2>
          </div>
          <span aria-hidden="true" class="plate-numeral hidden text-[4.2rem] text-ink/[0.06] sm:block">
            01
          </span>
        </div>

        <figure class="group mt-10 overflow-hidden border border-ink bg-paper">
          {#if !imageFailed}
            <div class="overflow-hidden">
              <img
                src={HERO_MEDIA.workspaceStudy}
                alt="Monochrome architectural desk study with ruler, technical pen on grid paper, and minimalist keyboard"
                referrerpolicy="no-referrer"
                onerror={() => (imageFailed = true)}
                class="editorial-photo aspect-[4/3] w-full object-cover"
              />
            </div>
          {:else}
            <div class="flex aspect-[4/3] w-full items-center justify-center bg-paper p-6 text-sm text-graphite">
              Architectural Drafting Study
            </div>
          {/if}
          <figcaption class="flex items-center justify-between gap-3 border-t border-rule px-4 py-3 font-mono-label text-[11px] text-graphite">
            <span>Decomposing systems before writing abstractions.</span>
            <span class="shrink-0 text-ink/45">FIG. 01</span>
          </figcaption>
        </figure>
      </div>

      <!-- Right Prose & Numbered Principles -->
      <div class="flex flex-col justify-between lg:col-span-7 lg:pt-2">
        <div class="max-w-[64ch] space-y-6">
          <p class="font-display text-xl font-bold leading-[1.36] tracking-[-0.018em] text-ink md:text-[1.65rem]">
            {PROFILE.philosophyLead}
          </p>
          <div class="h-[1px] w-12 bg-vermilion" aria-hidden="true"></div>
          <p class="text-[15.5px] leading-[1.78] text-graphite">
            {PROFILE.philosophyBody}
          </p>
        </div>

        <div class="mt-14 grid grid-cols-1 divide-y divide-rule border-y border-ink sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {#each PHILOSOPHY_PRINCIPLES as principle, idx (principle.index)}
            <article
              class="swiss-top-rule reveal-block py-7 sm:px-6 sm:first:pl-0 sm:last:pr-0"
              data-visible={visible ? 'true' : 'false'}
              style="--reveal-delay: {120 + idx * 80}ms"
            >
              <p class="font-mono-label text-xs font-medium text-vermilion">
                {principle.index}
              </p>
              <h3 class="mt-3 font-display text-lg font-extrabold leading-snug tracking-[-0.02em] text-ink sm:min-h-[2.75em]">
                {principle.title}
              </h3>
              <p class="mt-2.5 text-sm leading-[1.68] text-graphite">{principle.summary}</p>
            </article>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>
