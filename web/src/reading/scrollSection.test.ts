// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { scrollReadingSection } from './scrollSection';
afterEach(() => { document.body.innerHTML = ''; vi.unstubAllGlobals(); vi.restoreAllMocks(); });
function fixture(top: number, height: number) {
  const content = document.createElement('div'); content.dataset.readingContent = ''; content.style.paddingBottom = '112px';
  const section = document.createElement('button'); section.style.setProperty('--fas-header-height','70px'); content.append(section); document.body.append(content);
  section.getBoundingClientRect = () => ({top,height} as DOMRect);
  content.getBoundingClientRect = () => ({bottom:1000} as DOMRect);
  section.scrollIntoView = vi.fn();
  Object.defineProperty(document, 'scrollingElement', { configurable:true, value:{scrollHeight:1000} });
  vi.stubGlobal('innerHeight',800); vi.stubGlobal('scrollY',0); vi.stubGlobal('matchMedia',()=>({matches:true}));
  return {section,content};
}
it('aligns the beginning of a tall section below a variable-height header', () => {
  const {section,content} = fixture(200,1200);
  scrollReadingSection(section);
  expect(section.style.scrollMarginTop).toBe('78px');
  expect(section.scrollIntoView).toHaveBeenCalledWith({block:'start',behavior:'instant'});
  expect(content.style.paddingBottom).toBe('');
});
it('makes enough tail space for a short final section, without retaining it on a previous section', () => {
  const {section,content} = fixture(900,30);
  scrollReadingSection(section);
  expect(Number.parseFloat(content.style.paddingBottom)).toBeGreaterThanOrEqual(622);
  section.getBoundingClientRect = () => ({top:150,height:100} as DOMRect);
  scrollReadingSection(section);
  expect(content.style.paddingBottom).toBe('');
});

it('keeps the section below a safe-area header even before its CSS measurement catches up', () => {
  const {section} = fixture(200,100);
  const header = document.createElement('header');
  header.getBoundingClientRect = () => ({bottom:96,height:49} as DOMRect);
  document.body.prepend(header);
  scrollReadingSection(section);
  expect(section.style.scrollMarginTop).toBe('104px');
});

it('aligns a section when the entire story is shorter than the shell minimum height', () => {
  const {section,content} = fixture(300,50);
  Object.defineProperty(document, 'scrollingElement', { configurable:true, value:{scrollHeight:800} });
  content.getBoundingClientRect = () => ({bottom:460} as DOMRect);
  scrollReadingSection(section);
  // 222px desired scroll needs a 1022px page, not merely padding up to 800px.
  expect(Number.parseFloat(content.style.paddingBottom)).toBe(562);
});
