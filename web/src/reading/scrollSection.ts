import { readingScrollBehavior } from './scrollBehavior';
/** Align below the shell header, adding tail room only if the last section needs it. */
export function scrollReadingSection(element: HTMLElement) {
  const content = element.closest<HTMLElement>('[data-reading-content]');
  if (content) content.style.paddingBottom = '';
  const header = Number.parseFloat(getComputedStyle(element).getPropertyValue('--fas-header-height')) ||
    document.querySelector('header')?.getBoundingClientRect().height || 49;
  const inset = header + 8;
  element.style.scrollMarginTop = `${inset}px`;
  const scroll = document.scrollingElement;
  if (content && scroll) {
    const desired = window.scrollY + element.getBoundingClientRect().top - inset;
    const extra = Math.max(0, desired - (scroll.scrollHeight - window.innerHeight));
    if (extra) content.style.paddingBottom = `${(Number.parseFloat(getComputedStyle(content).paddingBottom) || 0) + extra}px`;
  }
  element.scrollIntoView({ behavior: readingScrollBehavior(), block: 'start' });
}
