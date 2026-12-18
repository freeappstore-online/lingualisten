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
import { buildBilingualText, TEXT_TEMPLATES, type TextTemplate } from "../data/texts";
import { planPairedPassage } from "../reading/pairedPassages";
import { narrationBacklog } from "./backlog";
import { splitVoicedPassage } from "../reading/passageChunks";
import { narrationText } from "./identity";

it("queues reusable default chunks ahead of long legacy clips without removing their identities", () => {
  const text = "A short clause, followed by another useful phrase; ".repeat(12).trim();
  const chunks = splitVoicedPassage(text);
  const templates: TextTemplate[] = [{
    id: "long", title: "Long", author: "Test", category: "story",
    translations: { en: [text], zh: ["中文。"] },
  }];
  const jobs = narrationBacklog(templates, "en");
  expect(chunks).toEqual([text]);
  expect(jobs).toContainEqual({ text, priority: 900 });
  for (const chunk of new Set(chunks)) expect(jobs).toContainEqual({ text: chunk, priority: 900 });
  expect(new Set(jobs.map((job) => job.text)).size).toBe(jobs.length);
});

it("splits raw source before normalizing the recording key, matching player boundaries", () => {
  const text = ("e\u0301".repeat(42) + ", ").repeat(5);
  const template: TextTemplate = { id: "unicode", title: "Unicode", author: "Test", category: "story", translations: { en: [text] } };
  const requested = narrationBacklog([template], "en").map((job) => job.text);
  for (const chunk of splitVoicedPassage(text)) expect(requested).toContain(narrationText(chunk));
  expect(requested).toContain(narrationText(text));
});

it("keeps newly split Mandarin jobs inside the generation API's priority range", () => {
  const text = "这是一段需要分成短句的中文。".repeat(30);
  const template: TextTemplate = { id: "long-paired", title: "Long", author: "Test", category: "story", translations: { en: ["Aligned source."], zh: [text] } };
  const jobs = narrationBacklog([template], "zh");
  expect(jobs.length).toBeGreaterThan(1);
  expect(jobs.every((job) => job.priority >= 0 && job.priority <= 1000)).toBe(true);
  expect(jobs).toContainEqual({ text, priority: 1000 });
  expect(jobs).toContainEqual({ text: "这是一段需要分成短句的中文。", priority: 999 });
});

it("claims every current Mandarin reader clip before older legacy variants without losing source identities", () => {
  const paired = TEXT_TEMPLATES.filter(template =>
    template.translations.en?.length && template.translations.en.length === template.translations.zh?.length);
  const current = new Set(paired.flatMap(template =>
    buildBilingualText(template, "en", "zh")!.sentences.flatMap(sentence =>
      planPairedPassage(sentence).parts.map(part => narrationText(part.known)))));
  expect(current.size).toBe(164);

  const jobs = narrationBacklog(TEXT_TEMPLATES, "zh");
  const currentJobs = jobs.filter(job => current.has(job.text));
  const legacyJobs = jobs.filter(job => !current.has(job.text));
  expect(currentJobs).toHaveLength(current.size);
  expect(currentJobs.every(job => job.priority === 1000)).toBe(true);
  expect(legacyJobs.length).toBeGreaterThan(0);
  expect(legacyJobs.every(job => job.priority < 1000)).toBe(true);
  for (const template of paired) {
    for (const source of template.translations.zh!) {
      const text = narrationText(source);
      expect(jobs).toContainEqual({ text, priority: current.has(text) ? 1000 : 999 });
    }
  }

  const queued = jobs.map(job => ({ ...job, createdAt: current.has(job.text) ? 2 : 1 }));
  queued.sort((a, b) => b.priority - a.priority || a.createdAt - b.createdAt);
  expect(new Set(queued.slice(0, current.size).map(job => job.text))).toEqual(current);
});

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
