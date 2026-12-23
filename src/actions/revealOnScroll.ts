import type { Action } from 'svelte/action';

/**
 * Svelte action that marks an element visible (`data-visible="true"`) once it enters the viewport.
 * Falls back immediately to visible when reduced motion is requested or IntersectionObserver is unavailable.
 */
export const revealOnScroll: Action<HTMLElement, ((visible: boolean) => void) | undefined> = (
  node,
  onVisible,
) => {
  const shouldRevealImmediately =
    typeof window === 'undefined' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    typeof IntersectionObserver === 'undefined';

  if (shouldRevealImmediately) {
    node.setAttribute('data-visible', 'true');
    onVisible?.(true);
    return {};
  }

  node.setAttribute('data-visible', 'false');
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        node.setAttribute('data-visible', 'true');
        onVisible?.(true);
        observer.disconnect();
      }
    },
    { rootMargin: '0px 0px -48px 0px', threshold: 0.08 },
  );

  observer.observe(node);
  return {
    destroy() {
      observer.disconnect();
    },
  };
};
