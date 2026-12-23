import type { KeyboardEvent } from 'react';

export function handleTabListKeyDown<T extends string>(
  event: KeyboardEvent<HTMLElement>,
  items: readonly T[],
  current: T,
  onSelect: (next: T) => void,
) {
  const index = items.indexOf(current);
  if (index === -1) return;

  let nextIndex: number | null = null;
  if (event.key === 'ArrowRight') {
    nextIndex = (index + 1) % items.length;
  } else if (event.key === 'ArrowLeft') {
    nextIndex = (index - 1 + items.length) % items.length;
  } else if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = items.length - 1;
  }

  if (nextIndex !== null) {
    event.preventDefault();
    onSelect(items[nextIndex]);
  }
}
