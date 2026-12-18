// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { PinyinText } from "./PinyinText";

it("keeps each contextual syllable with its character and highlights using source offsets", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  try {
    await act(async () => root.render(<PinyinText text="😀银行。" transcript="😀 yín háng 。" size={24} word={{ from: 2, to: 4 }} />));
    expect([...host.querySelectorAll('[data-hanzi]')].map(node => node.textContent).join('')).toBe('😀银行。');
    const pairs = [...host.querySelectorAll('.pinyin-annotated')];
    expect(pairs.map(pair => [...pair.children].map(child => child.textContent))).toEqual([['银', 'yín'], ['行', 'háng']]);
    expect([...host.querySelectorAll('[data-spoken-word]')].map(node => node.textContent).join('')).toBe('银行');
    expect(host.querySelector<HTMLElement>('.pinyin-text')?.style.getPropertyValue('--pinyin-size')).toBe('1.5rem');
    expect([...host.querySelectorAll('.pinyin-syllable')].every(node => node.getAttribute('aria-hidden') === 'true')).toBe(true);
    await act(async () => root.render(<PinyinText text="😀银行。" transcript="broken" size={24} word={{ from: 2, to: 4 }} />));
    expect(host.textContent).toBe('😀银行。');
    expect(host.querySelector('.pinyin-text')).toBeNull();
    expect(host.querySelector('[data-spoken-word]')?.textContent).toBe('银行');
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
