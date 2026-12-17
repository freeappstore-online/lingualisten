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

it("groups every author by explicit country connections and keeps unknown traditions visible", async () => {
  const { authorCountryGroups, AUTHOR_COUNTRIES } = await import("./authors");
  const groups = authorCountryGroups();
  const directory = authorDirectory();
  expect(new Set(groups.flatMap((g) => g.authors.map((a) => a.id))).size).toBe(
    directory.length,
  );
  expect(
    groups.find((g) => g.code === "de")?.authors.map((a) => a.name),
  ).toContain("Brothers Grimm");
  expect(
    groups.find((g) => g.code === "ie")?.authors.map((a) => a.name),
  ).toContain("Oscar Wilde");
  expect(
    groups.find((g) => g.code === "unrecorded")?.authors.map((a) => a.name),
  ).toContain("Aesop");
  const multi = authorProfile("Example");
  multi.countries = [
    AUTHOR_COUNTRIES.ie,
    AUTHOR_COUNTRIES.gb,
    AUTHOR_COUNTRIES.ie,
  ];
  const multiple = authorCountryGroups([multi]);
  expect(multiple).toHaveLength(2);
  expect(multiple.every((g) => g.authors.length === 1)).toBe(true);
  for (const author of directory.filter((a) => a.countries?.length)) {
    expect(author.sources?.length).toBeGreaterThan(0);
    expect(author.countryNote).toBeTruthy();
  }
});
