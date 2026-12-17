// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { CatalogueCoverage } from "./CatalogueCoverage";
import type { TextTemplate } from "../data/texts";

const classic: TextTemplate = {
  id: "aesop-coverage-example",
  title: "A classic fable",
  author: "Aesop",
  category: "fable",
  translations: { en: ["A complete short fable."] },
};

it("explains missing target translations and offers author discovery without changing languages", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const onAuthors = vi.fn();
  const include = vi.fn();
  try {
    await act(async () =>
      root.render(
        <CatalogueCoverage
          texts={[classic]}
          learnLang="zh"
          knownLang="en"
          coverage="bilingual"
          query=""
          onIncludeUntranslated={include}
          onAuthors={onAuthors}
        />,
      ),
    );
    expect(host.textContent).toContain(
      "no aligned Mandarin (Simplified Chinese) text",
    );
    await act(async () =>
      host.querySelector<HTMLButtonElement>("button")!.click(),
    );
    expect(onAuthors).toHaveBeenCalledOnce();
    expect(include).not.toHaveBeenCalled();
    await act(async () =>
      root.render(
        <CatalogueCoverage
          texts={[classic]}
          learnLang="zh"
          knownLang="en"
          coverage="bilingual"
          query="not-in-this-catalogue"
          onIncludeUntranslated={include}
          onAuthors={onAuthors}
        />,
      ),
    );
    expect(host.textContent).toBe("");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});

it("reveals existing Chinese-only editions explicitly without pretending they have English pairs", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const include = vi.fn();
  const chinese: TextTemplate = {
    ...classic,
    id: "aesop-linshu-coverage",
    translations: { zh: ["古译寓言。"] },
  };
  try {
    await act(async () =>
      root.render(
        <CatalogueCoverage
          texts={[chinese]}
          learnLang="zh"
          knownLang="en"
          coverage="bilingual"
          query=""
          onIncludeUntranslated={include}
        />,
      ),
    );
    expect(host.textContent).toContain(
      "1 Chinese text has no aligned English version",
    );
    expect(host.querySelector("button")?.textContent).toBe(
      "Include Chinese-only texts",
    );
    await act(async () =>
      host.querySelector<HTMLButtonElement>("button")!.click(),
    );
    expect(include).toHaveBeenCalledOnce();
    await act(async () =>
      root.render(
        <CatalogueCoverage
          texts={[chinese]}
          learnLang="zh"
          knownLang="en"
          coverage="all"
          query=""
          onIncludeUntranslated={include}
        />,
      ),
    );
    expect(host.textContent).toBe("");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});

it("lets English learners explicitly include classics hidden by known-language coverage", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const include = vi.fn();
  try {
    await act(async () =>
      root.render(
        <CatalogueCoverage
          texts={[classic]}
          learnLang="en"
          knownLang="zh"
          coverage="bilingual"
          query=""
          onIncludeUntranslated={include}
        />,
      ),
    );
    expect(host.textContent).toContain("hidden by the translation filter");
    await act(async () =>
      host.querySelector<HTMLButtonElement>("button")!.click(),
    );
    expect(include).toHaveBeenCalledOnce();
    await act(async () =>
      root.render(
        <CatalogueCoverage
          texts={[classic]}
          learnLang="en"
          knownLang="zh"
          coverage="all"
          query=""
          onIncludeUntranslated={include}
        />,
      ),
    );
    expect(host.textContent).toBe("");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
