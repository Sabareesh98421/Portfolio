<script lang="ts">
  import { Menu, X } from '@lucide/svelte';
  import { PROFILE } from '../data/portfolio';
  import { shouldInterceptLinkClick } from '../utils/portfolio';

  const NAV_ITEMS = [
    { id: 'projects', href: '/projects', label: 'Projects' },
    { id: 'experience', href: '/experience', label: 'Experience' },
    { id: 'capabilities', href: '/capabilities', label: 'Capabilities' },
    { id: 'writing', href: '/writing', label: 'Writing' },
  ] as const;

  interface Props {
    onNavigate: (path: string) => void;
  }

  let { onNavigate }: Props = $props();

  let menuOpen = $state(false);
  let activeSection = $state('');
  let scrollProgress = $state(0);

  $effect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        menuOpen = false;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  $effect(() => {
    let rafId = 0;

    const updateScrollMetrics = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      const probeY = scrollTop + 180;
      let matched = '';
      for (const item of NAV_ITEMS) {
        const element = document.getElementById(item.id);
        if (!element) continue;
        const top = element.offsetTop;
        const bottom = top + element.offsetHeight;
        if (probeY >= top && probeY < bottom) {
          matched = item.id;
          break;
        }
      }
      activeSection = matched;
    };

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollMetrics);
    };

    updateScrollMetrics();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  });

  function navigate(event: MouseEvent, path: string, closeMenu = false) {
    if (shouldInterceptLinkClick(event)) {
      event.preventDefault();
      if (closeMenu) {
        menuOpen = false;
      }
      onNavigate(path);
    }
  }
</script>

<header class="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-sm">
  <div class="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-6 md:px-10">
    <a
      href="/"
      onclick={(event) => navigate(event, '/')}
      class="font-display text-lg font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
    >
      {PROFILE.shortMark}
    </a>

    <nav aria-label="Primary navigation" class="hidden md:flex items-center gap-8">
      {#each NAV_ITEMS as item (item.href)}
        {@const isActive = activeSection === item.id}
        <a
          href={item.href}
          onclick={(event) => navigate(event, item.href)}
          aria-current={isActive ? 'page' : undefined}
          class="editorial-link text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion {isActive
            ? 'text-vermilion'
            : 'text-graphite hover:text-ink'}"
        >
          {item.label}
        </a>
      {/each}
    </nav>

    <div class="flex items-center gap-3 shrink-0">
      <a
        href="/contact"
        onclick={(event) => navigate(event, '/contact')}
        class="hidden md:inline-flex items-center justify-center bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-vermilion transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
      >
        Contact
      </a>

      <button
        type="button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
        onclick={() => (menuOpen = !menuOpen)}
        class="inline-flex h-11 w-11 items-center justify-center border border-rule text-ink hover:border-ink transition-colors md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
      >
        {#if menuOpen}
          <X class="h-5 w-5" aria-hidden="true" />
        {:else}
          <Menu class="h-5 w-5" aria-hidden="true" />
        {/if}
      </button>
    </div>
  </div>

  <!-- Subtle 2px reading progress hairline anchored along header bottom rule -->
  <div
    aria-hidden="true"
    class="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-vermilion transition-transform duration-75"
    style="transform: scaleX({scrollProgress})"
  ></div>

  {#if menuOpen}
    <nav
      id="mobile-navigation"
      aria-label="Mobile navigation"
      class="border-t border-rule bg-surface px-6 py-5 md:hidden"
    >
      <div class="flex flex-col gap-1">
        {#each NAV_ITEMS as item (item.href)}
          {@const isActive = activeSection === item.id}
          <a
            href={item.href}
            onclick={(event) => navigate(event, item.href, true)}
            aria-current={isActive ? 'page' : undefined}
            class="flex min-h-[44px] items-center justify-between border-b border-rule/70 py-2 text-base font-medium transition-colors {isActive
              ? 'text-vermilion'
              : 'text-ink hover:text-vermilion'}"
          >
            <span>{item.label}</span>
          </a>
        {/each}
        <a
          href="/contact"
          onclick={(event) => navigate(event, '/contact', true)}
          class="mt-4 inline-flex min-h-[44px] items-center justify-center bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-vermilion transition-colors"
        >
          Contact
        </a>
      </div>
    </nav>
  {/if}
</header>
