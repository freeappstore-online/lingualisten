import { expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import stories from "./shixie.json";
import { TEXT_TEMPLATES, buildBilingualText, type TextTemplate } from "./texts";
import { catalogueMetadata } from "./catalogueMetadata";

it("bundles complete identifiable historical Chinese Grimm editions without invented alignment", () => {
  expect(stories).toHaveLength(2);
  const snow = stories.find((story) => story.id.endsWith("snow-white"))!;
  const sleeping = stories.find((story) => story.id.endsWith("sleeping-beauty"))!;
  expect(snow.translations.zh[0]).toContain("仲冬之月");
  expect(snow.translations.zh.at(-1)).toContain("享国甚久");
  expect(sleeping.translations.zh[0]).toContain("昔有一国王");
  expect(sleeping.translations.zh.at(-1)).toContain("而二人遂偕老焉");
  for (const story of stories) {
    expect(TEXT_TEMPLATES).toContainEqual(story);
    expect(Object.keys(story.translations)).toEqual(["zh"]);
    expect(story.translations.zh.join("")).not.toMatch(/[□�]|\[1\]|原刊于|下一回/);
    expect(story.translationCredits.zh.translator).toContain("Anonymous");
    expect(story.translationCredits.zh.note).toContain("not a modern Mandarin adaptation");
    expect(story.publication.editionYear).toBe(1915);
    expect(buildBilingualText(story as TextTemplate, "zh", "en")?.hasKnownTranslation).toBe(false);
    expect(catalogueMetadata(story as TextTemplate).labels).toContain("Classical Chinese");
    expect(catalogueMetadata(story as TextTemplate).origin?.id).toBe("german-literature");
  }
});

it("pins original and simplified source revisions and the separate anonymous-translation rights notice", () => {
  const root = new URL("../../../", import.meta.url);
  const snapshots = JSON.parse(readFileSync(new URL("scripts/sources/shixie-snapshots.json", root), "utf8"));
  expect(snapshots).toHaveLength(6);
  for (const snapshot of snapshots) {
    const bytes = readFileSync(new URL(snapshot.path, root));
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(snapshot.sha256);
    expect(bytes.toString()).toContain(`"wgRevisionId":${snapshot.revision}`);
  }
  const rights = readFileSync(new URL(snapshots.find((s: { slug: string; variant: string }) => s.slug === "index" && s.variant === "original").path, root), "utf8");
  expect(rights).toContain("PD-anon-expired");
});
