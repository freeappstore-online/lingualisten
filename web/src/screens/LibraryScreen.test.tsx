// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { LibraryScreen } from "./LibraryScreen";

vi.mock("@freeappstore/sdk/ui", () => ({
  PageHeader: ({ title }: { title: string }) => <h1>{title}</h1>,
  useSetting: (key: string) => [key === "learnLang" ? "en" : "zh"],
}));

it("starts English–Mandarin learners with translated stories while keeping English-only browsing available", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const selectText = vi.fn();
  try {
    await act(async () => root.render(<LibraryScreen onSelect={selectText} />));
    expect(host.querySelector('[role="status"]')?.textContent).toBe("54 texts available · showing 24");
    const cards = [...host.querySelectorAll<HTMLButtonElement>('ul[aria-label="Short texts"] li > button')];
    expect(cards).toHaveLength(24);
    expect(cards.every(button => button.textContent?.includes("English / 普通话（简体中文）"))).toBe(true);
    await act(async () => cards[0].click());
    expect(selectText).toHaveBeenCalledWith("asp-0001");

    const coverage = host.querySelectorAll("select")[1];
    await act(async () => {
      coverage.value = "all";
      coverage.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(host.querySelector('[role="status"]')?.textContent).toBe("622 texts available · showing 24");
    expect(host.textContent).toContain("English only");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});

it("composes author, label and origin filters without dropping the selected translation pair", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const change = async (name:string, value:string) => {
    const select=host.querySelector<HTMLSelectElement>(`select[aria-label="${name}"]`)!;
    await act(async()=>{select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));});
  };
  try {
    await act(async()=>root.render(<LibraryScreen onSelect={()=>{}}/>));
    await change('Author','Aesop');
    await change('Label','Classics');
    expect(host.textContent).toContain('No texts match these filters');
    expect(host.querySelector<HTMLSelectElement>('select[aria-label="Translation"]')?.value).toBe('bilingual');
    await change('Translation','all');
    await change('Country / cultural origin','greek-tradition');
    expect(host.querySelector('[role="status"]')?.textContent).toBe('312 texts available · showing 24');
    const cards=[...host.querySelectorAll<HTMLButtonElement>('ul[aria-label="Short texts"] li > button')];
    expect(cards.every(button=>button.textContent?.includes('Classics') && button.textContent.includes('Greek tradition (ancient)'))).toBe(true);
    expect(cards[0].textContent).not.toContain('translated by');
    expect(host.textContent).toContain('George Fyler Townsend'); // Credit remains in source details.
    await change('Country / cultural origin','ghana');
    expect(host.textContent).toContain('No texts match these filters');
    const clear=[...host.querySelectorAll<HTMLButtonElement>('button')].find(b=>b.textContent==='Clear filters')!;
    await act(async()=>clear.click());
    expect(host.querySelector('[role="status"]')?.textContent).toBe('54 texts available · showing 24');
    expect(host.querySelector<HTMLSelectElement>('select[aria-label="Author"]')?.value).toBe('all');
  } finally { await act(async()=>root.unmount());vi.unstubAllGlobals(); }
});
