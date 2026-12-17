import { expect, it } from "vitest";
import {
  authorDirectory,
  authorProfile,
  authorStories,
  storyAuthorName,
} from "./authors";
import { TEXT_TEMPLATES } from "./texts";
it("gives every credited author a stable reachable profile and all their works", () => {
  const directory = authorDirectory();
  expect(new Set(directory.map((a) => a.id)).size).toBe(directory.length);
  for (const story of TEXT_TEMPLATES) {
    const name = storyAuthorName(story);
    expect(directory.find((a) => a.name === name)).toBeDefined();
    expect(authorStories(name)).toContain(story);
  }
  expect(authorStories("Aesop").length).toBeGreaterThan(300);
});
it("uses sourced biographies and licensed portraits without inventing missing author facts", () => {
  for (const name of [
    "Saki",
    "Oscar Wilde",
    "Brothers Grimm",
    "Hans Christian Andersen",
  ]) {
    const author = authorProfile(name);
    expect(author.biography).toBeTruthy();
    expect(author.sources?.length).toBeGreaterThan(0);
    expect(author.portrait?.src).toMatch(/^\/authors\//);
    expect(author.portrait?.license).toBe("Public domain");
    expect(author.portrait?.sourceUrl).toMatch(/^https:/);
  }
  expect(authorProfile("Unrecorded author").biography).toBeUndefined();
  expect(authorProfile("Aesop").biography).toContain("uncertain");
});
