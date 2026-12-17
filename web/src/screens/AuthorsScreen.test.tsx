// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { AuthorsScreen } from "./AuthorsScreen";
import { StoryDetails } from "../components/StoryDetails";
import { authorId } from "../data/authors";
vi.mock("@freeappstore/sdk/ui", () => ({
  useSetting: () => ["zh"],
  PageHeader: ({ title }: { title: string }) => <h1>{title}</h1>,
}));
it("offers all authors regardless of Mandarin availability and explicitly opens another reading language", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const onSelect = vi.fn();
  try {
    await act(async () =>
      root.render(
        <AuthorsScreen
          authorId={authorId("Robert Frost")}
          onAuthor={() => {}}
          onSelect={onSelect}
        />,
      ),
    );
    expect(host.textContent).toContain("American poet");
    expect(host.textContent).toContain(
      "Unavailable in your current learning language",
    );
    const button = host.querySelector("button")!;
    await act(async () => button.click());
    expect(onSelect).toHaveBeenCalledWith("road-not-taken", "en");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
it("shows unknown publication facts honestly and links the credited author from story details", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const onAuthor = vi.fn();
  try {
    await act(async () =>
      root.render(
        <StoryDetails
          template={{
            id: "test-unknown",
            title: "Test",
            author: "Unknown person",
            category: "story",
            translations: { en: ["A short text."] },
          }}
          learnLang="en"
          knownLang="zh"
          onAuthor={onAuthor}
        />,
      ),
    );
    expect(host.textContent).toContain("First published");
    expect(host.textContent).toContain("Not recorded in this catalogue");
    expect(host.textContent).toContain("3 words");
    await act(async () => host.querySelector("button")!.click());
    expect(onAuthor).toHaveBeenCalledWith(authorId("Unknown person"));
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});

it("browses countries, searches author names and countries, and opens their profiles", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const onAuthor = vi.fn();
  const click = async (text: string) => {
    const button = [...host.querySelectorAll("button")].find(
      (b) =>
        b.textContent?.includes(text) || b.getAttribute("aria-label") === text,
    );
    expect(button).toBeDefined();
    await act(async () => button!.click());
  };
  const search = async (query: string) => {
    const input = host.querySelector("input")!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!.call(input, query);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };
  try {
    await act(async () =>
      root.render(<AuthorsScreen onAuthor={onAuthor} onSelect={() => {}} />),
    );
    expect(host.textContent).toContain("United Kingdom");
    expect(host.textContent).toContain("Country not recorded / traditions");
    await search("saki");
    expect(host.textContent).toContain("United Kingdom");
    expect(host.textContent).not.toContain("Germany");
    await click("United Kingdom");
    expect(host.textContent).toContain("Saki");
    await click("Saki");
    expect(onAuthor).toHaveBeenCalledWith(authorId("Saki"));
    await click("All countries");
    await search("Germany");
    await click("Germany");
    expect(host.textContent).toContain("Brothers Grimm");
    await search("no such author 123");
    expect(host.textContent).toContain("No authors match your search");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});

it("loads every author in a selected country group without the old 24-author limit", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const { authorCountryGroups } = await import("../data/authors");
  const unknown = authorCountryGroups().find((g) => g.code === "unrecorded")!;
  const host = document.createElement("div");
  const root = createRoot(host);
  try {
    await act(async () =>
      root.render(
        <AuthorsScreen
          country="unrecorded"
          onAuthor={() => {}}
          onSelect={() => {}}
        />,
      ),
    );
    expect(unknown.authors.length).toBeGreaterThan(24);
    expect(host.querySelectorAll("li")).toHaveLength(unknown.authors.length);
    expect(host.textContent).toContain(unknown.authors.at(-1)!.name);
    expect(host.textContent).not.toContain("Show more authors");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
