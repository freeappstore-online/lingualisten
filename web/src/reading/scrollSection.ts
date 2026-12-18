import { readingScrollBehavior } from './scrollBehavior';
/** Align below the shell header, adding tail room only if the last section needs it. */
export function scrollReadingSection(element: HTMLElement) {
  const content = element.closest<HTMLElement>('[data-reading-content]');
  if (content) content.style.paddingBottom = '';
  const header = Math.max(49,
    Number.parseFloat(getComputedStyle(element).getPropertyValue('--fas-header-height')) || 0,
    document.querySelector('header')?.getBoundingClientRect().bottom || 0);
  const inset = header + 8;
  element.style.scrollMarginTop = `${inset}px`;
  const scroll = document.scrollingElement;
  if (content && scroll) {
    const desired = window.scrollY + element.getBoundingClientRect().top - inset;
    // Shell min-height can floor document height at the viewport even when
    // the actual reading content ends much earlier. Account for that empty room.
    const naturalBottom = window.scrollY + content.getBoundingClientRect().bottom;
    const availableBottom = Math.min(scroll.scrollHeight, naturalBottom);
    const extra = Math.max(0, desired + window.innerHeight - availableBottom);
    if (extra) content.style.paddingBottom = `${(Number.parseFloat(getComputedStyle(content).paddingBottom) || 0) + extra}px`;
  }
  element.scrollIntoView({ behavior: readingScrollBehavior(), block: 'start' });
}
