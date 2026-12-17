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
