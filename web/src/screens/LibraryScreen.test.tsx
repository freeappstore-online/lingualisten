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
