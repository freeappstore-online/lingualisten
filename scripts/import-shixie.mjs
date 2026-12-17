// Complete historical Grimm translations; source editions are not falsely aligned.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
const require = createRequire(new URL("../web/package.json", import.meta.url));
const { Window } = await import(require.resolve("happy-dom"));
const root = new URL("../", import.meta.url);
const snapshots = JSON.parse(await readFile(new URL("scripts/sources/shixie-snapshots.json", root), "utf8"));
const selected = [
  { slug: "snow-white", title: "Snow White", chinese: "雪霙", paragraphs: 17, opening: "仲冬之月", ending: "享国甚久。" },
  { slug: "sleeping-beauty", title: "Sleeping Beauty", chinese: "玫瑰花萼", paragraphs: 15, opening: "昔有一国王", ending: "而二人遂偕老焉。" },
];
const rights = snapshots.find((s) => s.slug === "index" && s.variant === "original").url;
const parsed = new Map();
for (const snapshot of snapshots) {
  const bytes = await readFile(new URL(snapshot.path, root));
  if (createHash("sha256").update(bytes).digest("hex") !== snapshot.sha256) throw new Error(`Source hash changed: ${snapshot.path}`);
  const html = bytes.toString("utf8");
  if (!html.includes(`"wgRevisionId":${snapshot.revision}`)) throw new Error(`Wrong source revision: ${snapshot.path}`);
  const window = new Window();
  window.document.write(html);
  const output = window.document.querySelector(".mw-parser-output");
  if (snapshot.slug === "index") {
    if (!/PD-anon-expired/.test(html) || !output.textContent.includes("1915")) throw new Error("Missing anonymous-translation rights statement");
  } else {
    const paragraphs = [...output.children].filter((node) => node.tagName === "P")
      .map((node) => node.textContent.replace(/\s+/gu, " ").trim())
      .filter((text) => text && !/^原刊[于於]/u.test(text))
      .map((text) => text.replace(/\[1\]/gu, ""));
    if (paragraphs.some((text) => /[□�]/u.test(text))) throw new Error("Unresolved transcription characters");
    parsed.set(`${snapshot.slug}:${snapshot.variant}`, paragraphs);
  }
  await window.happyDOM.abort();
}
const segmenter = new Intl.Segmenter("zh", { granularity: "sentence" });
const stories = selected.map((selected) => {
  const paragraphs = parsed.get(`${selected.slug}:zh-hans`);
  const original = parsed.get(`${selected.slug}:original`);
  if (paragraphs.length !== selected.paragraphs || original.length !== paragraphs.length) throw new Error(`Paragraph count changed: ${selected.slug} (${paragraphs.length})`);
  if (!paragraphs[0].startsWith(selected.opening) || !paragraphs.at(-1).endsWith(selected.ending)) throw new Error(`Incomplete narrative: ${selected.slug}`);
  const snapshot = snapshots.find((s) => s.slug === selected.slug && s.variant === "zh-hans");
  const sourceUrl = snapshots.find((s) => s.slug === selected.slug && s.variant === "original").url;
  const note = "Historical Classical Chinese, mechanically displayed in simplified characters; not a modern Mandarin adaptation. Anonymous translation from 时谐 (1915), serialized from 1909. This edition has no aligned English counterpart here. The English title is an editorial discovery alias. One inline [1] footnote marker in Snow White is omitted from narration; no narrative words are reconstructed.";
  return {
    id: `classic-grimm-shixie-${selected.slug}`,
    title: `${selected.title} · historical Chinese edition`,
    author: "Brothers Grimm", category: "story",
    publication: { editionYear: 1915, editionLabel: "时谐 (1915); anonymous Classical Chinese translation", sourceUrl: rights },
    translations: { zh: paragraphs.flatMap((paragraph) => [...segmenter.segment(paragraph)].map((s) => s.segment.trim()).filter(Boolean)) },
    translationCredits: { zh: {
      title: `${selected.chinese} · ${selected.title}`, author: "Brothers Grimm", translator: "Anonymous (时谐, 1915)",
      url: snapshot.url, license: "Public domain (historical anonymous translation)", licenseUrl: rights, note,
    } },
    source: { name: "时谐 · historical Chinese Grimm translation (1915)", url: sourceUrl, license: "Public domain (historical anonymous translation)", licenseUrl: rights, note },
  };
});
const output = JSON.stringify(stories, null, 2) + "\n";
const path = new URL("web/src/data/shixie.json", root);
if (process.argv.includes("--check")) {
  if (await readFile(path, "utf8") !== output) throw new Error("Historical Chinese classics are stale");
} else await writeFile(path, output);
console.log(`${stories.length} complete historical Chinese Grimm editions ${process.argv.includes("--check") ? "verified" : "imported"}`);
