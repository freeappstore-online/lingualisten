// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getPreference, setPreference } from '@freeappstore/sdk/persist';
import App from '../App';

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', async () => new Response('null', { status: 200 }));
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  setPreference('lingualisten.settings', 'learnLang', 'zh');
  setPreference('lingualisten.settings', 'knownLang', 'en');
  host = document.createElement('div'); document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove(); localStorage.clear(); vi.unstubAllGlobals();
});
async function render() {
  await act(async () => { root.render(<App/>); await import('./LibraryScreen'); });
}
async function click(label: string) {
  const control = [...host.querySelectorAll<HTMLButtonElement | HTMLAnchorElement>('button,a')]
    .find(node => node.getAttribute('aria-label') === label || node.textContent?.startsWith(label));
  expect(control, label).toBeDefined();
  await act(async () => control!.click());
}
async function select(label: string, value: string) {
  const input = host.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)!;
  expect(input).not.toBeNull();
  await act(async () => { input.value = value; input.dispatchEvent(new Event('change', { bubbles: true })); });
}
const preference = (key: string) => getPreference('lingualisten.settings', key);
const selected = (label: string) => host.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)?.value;

it('restores real persisted filter choices on a fresh mount and after a temporary collection recovery', async () => {
  await render(); await click('Filters');
  await select('Author', 'Brothers Grimm');
  await select('Type', 'story');
  await select('Catalogue view', 'bilingual');
  expect(preference('filterAuthor')).toEqual({ ok: true, value: 'Brothers Grimm' });
  expect(localStorage.getItem('fas:lingualisten.settings:filterCatalogueCoverage')).toBe('"bilingual"');
  await act(async () => root.unmount());
  root = createRoot(host);
  await render(); await click('Filters');
  expect(selected('Author')).toBe('Brothers Grimm');
  expect(selected('Type')).toBe('story');
  expect(selected('Catalogue view')).toBe('bilingual');

  setPreference('lingualisten', 'favourites', ['road-not-taken']);
  await click('My favourites');
  expect(host.textContent).toContain('The Road Not Taken');
  expect(preference('filterAuthor')).toEqual({ ok: true, value: 'Brothers Grimm' });
  expect(preference('filterCatalogueCoverage')).toEqual({ ok: true, value: 'bilingual' });
  await click('All');
  expect(selected('Author')).toBe('Brothers Grimm');
  expect(selected('Catalogue view')).toBe('bilingual');
  expect(host.textContent).toContain('Little Red-Cap');
});
