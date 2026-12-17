import { expect, it } from "vitest";
import type { TextTemplate } from "../data/texts";
import { narrationBacklog } from "./backlog";

it("promotes aligned English–Mandarin clips without duplicating existing recordings", () => {
  const templates: TextTemplate[] = [
    { id: "plain", title: "Plain", author: "Test", category: "story", translations: { en: ["Shared", "Other"] } },
    { id: "paired", title: "Paired", author: "Test", category: "story", translations: { en: [" Shared "], zh: ["共享"], fr: ["Partagé"] } },
  ];
  expect(narrationBacklog(templates, "en")).toEqual([{ text: "Shared", priority: 1000 }, { text: "Other", priority: 0 }]);
  expect(narrationBacklog(templates, "zh")).toEqual([{ text: "共享", priority: 1000 }]);
  expect(narrationBacklog(templates, "fr")).toEqual([{ text: "Partagé", priority: 0 }]);
  expect(narrationBacklog([{ ...templates[1], translations: { en: ["One", "Two"], zh: ["一"] } }], "en").every(c => c.priority === 0)).toBe(true);
});
