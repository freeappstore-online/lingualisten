import { expect, it } from "vitest";

it("puts aligned Mandarin ahead of Chinese-only source editions and deduplicates shared text at its highest priority", () => {
  const templates: TextTemplate[] = [
    {
      id: "historical",
      title: "Historical",
      author: "Aesop",
      category: "fable",
      translations: { zh: ["共有。", "古译。"] },
    },
    {
      id: "paired-modern",
      title: "Paired",
      author: "Traditional",
      category: "proverb",
      translations: { en: ["Shared."], zh: ["共有。"] },
    },
  ];
  expect(narrationBacklog(templates, "zh")).toEqual([
    { text: "共有。", priority: 1000 },
    { text: "古译。", priority: 800 },
  ]);
  expect(narrationBacklog(templates, "en")).toEqual([
    { text: "Shared.", priority: 900 },
  ]);
});
import type { TextTemplate } from "../data/texts";
import { narrationBacklog } from "./backlog";

it("promotes aligned English–Mandarin clips without duplicating existing recordings", () => {
  const templates: TextTemplate[] = [
    {
      id: "plain",
      title: "Plain",
      author: "Test",
      category: "story",
      translations: { en: ["Shared", "Other"] },
    },
    {
      id: "paired",
      title: "Paired",
      author: "Test",
      category: "story",
      translations: { en: [" Shared "], zh: ["共享"], fr: ["Partagé"] },
    },
  ];
  expect(narrationBacklog(templates, "en")).toEqual([
    { text: "Shared", priority: 900 },
    { text: "Other", priority: 0 },
  ]);
  expect(narrationBacklog(templates, "zh")).toEqual([
    { text: "共享", priority: 1000 },
  ]);
  expect(narrationBacklog(templates, "fr")).toEqual([
    { text: "Partagé", priority: 0 },
  ]);
  expect(
    narrationBacklog(
      [{ ...templates[1], translations: { en: ["One", "Two"], zh: ["一"] } }],
      "en",
    ).every((c) => c.priority === 0),
  ).toBe(true);
});

it("puts newly queued Mandarin ahead of older paired English and other-language work", () => {
  const template: TextTemplate = {
    id: "paired",
    title: "Paired",
    author: "Test",
    category: "story",
    translations: { en: ["Hello"], zh: ["你好"], fr: ["Bonjour"] },
  };
  // FAS claims highest priority first, then oldest creation time. The English
  // backlog already exists when Mandarin is added, so equal priorities lose.
  const queued = [
    { language: "en", createdAt: 1, ...narrationBacklog([template], "en")[0] },
    { language: "fr", createdAt: 1, ...narrationBacklog([template], "fr")[0] },
    { language: "zh", createdAt: 2, ...narrationBacklog([template], "zh")[0] },
  ];
  queued.sort((a, b) => b.priority - a.priority || a.createdAt - b.createdAt);
  expect(queued.map((job) => job.language)).toEqual(["zh", "en", "fr"]);
  expect(queued.map((job) => job.priority)).toEqual([1000, 900, 0]);
});
