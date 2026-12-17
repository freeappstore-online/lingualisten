// Rebuild public-domain historical Chinese fables; never align unrelated English editions.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
const require = createRequire(new URL("../web/package.json", import.meta.url));
const { Window } = await import(require.resolve("happy-dom"));
const root = new URL("../", import.meta.url);
const sourceUrl =
  "https://zh.wikisource.org/w/index.php?title=%E4%BC%8A%E7%B4%A2%E5%AF%93%E8%A8%80_(%E6%9E%97%E7%B4%93)&oldid=2516645";
const snapshots = ["original", "zh-hans"];
const records = [];
let units;
for (const variant of snapshots) {
  const path = `scripts/sources/aesop-linshu-2516645-${variant}.html.snapshot`;
  const bytes = await readFile(new URL(path, root));
  const html = bytes.toString("utf8");
  if (!html.includes('"wgRevisionId":2516645'))
    throw new Error("Wrong source revision");
  const window = new Window();
  window.document.write(html);
  const output = window.document.querySelector(".mw-parser-output");
  let started = false;
  const paragraphs = [];
  for (const node of output.children) {
    if (node.querySelector?.("#正文")) {
      started = true;
      continue;
    }
    if (started && node.classList.contains("licenseContainer")) break;
    if (started && node.tagName === "P") {
      const text = node.textContent.replace(/\s+/gu, " ").trim();
      if (text) paragraphs.push(text);
    }
  }
  const parsed = [];
  for (const text of paragraphs) {
    if (text.startsWith("〈")) {
      if (!parsed.length) throw new Error("Commentary without fable");
      parsed.at(-1).commentaries.push(text);
    } else parsed.push({ text, commentaries: [] });
  }
  if (parsed.length !== 299)
    throw new Error(`Source boundaries changed: ${parsed.length}`);
  if (variant === "zh-hans") units = parsed;
  records.push({
    path,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    variant,
    revision: 2516645,
    sourceUrl: sourceUrl + (variant === "zh-hans" ? "&variant=zh-hans" : ""),
  });
  await window.happyDOM.abort();
}
const excluded = [];
const segmenter = new Intl.Segmenter("zh", { granularity: "sentence" });
const stories = units.flatMap(({ text, commentaries }, index) => {
  const number = index + 1;
  if (/[□�]/u.test(text)) {
    excluded.push({
      number,
      reason:
        "Source contains unresolved missing-character markers; not silently reconstructed",
      text,
    });
    return [];
  }
  const digest = createHash("sha256").update(text).digest("hex");
  const title = `Aesop fable ${number} · Lin Shu historical Chinese edition`;
  const commentary = commentaries.join("\n");
  const note =
    "Historical Classical Chinese, mechanically displayed in simplified characters by Wikisource; not a modern Mandarin translation. Source fables are untitled: numbering and opening-text labels are editorial. This edition is not sentence-aligned to the catalogue’s Townsend English fables." +
    (commentary
      ? ` Translator commentary, retained separately from the listening text: ${commentary}`
      : "");
  return [
    {
      id: `aesop-linshu-${String(number).padStart(3, "0")}-${digest.slice(0, 8)}`,
      title,
      author: "Aesop",
      category: "fable",
      publication: {
        editionLabel:
          "Lin Shu, Yan Peinan and Yan Qu translation; preface dated 1902; Wikisource transcription",
        sourceUrl,
      },
      translations: {
        zh: [...segmenter.segment(text)]
          .map((s) => s.segment.trim())
          .filter(Boolean),
      },
      translationCredits: {
        zh: {
          title: `伊索寓言·第${number}则：${text.slice(0, 14)}…`,
          author: "Aesop",
          translator: "林纾、严培南、严璩",
          url: sourceUrl + "&variant=zh-hans",
          license: "Public domain (historical translation)",
          licenseUrl: "https://zh.wikisource.org/wiki/伊索寓言_(林紓)#正文",
          note,
        },
      },
      source: {
        name: "伊索寓言 · 林紓、嚴培南、嚴璩 historical Chinese translation",
        url: sourceUrl,
        license: "Public domain (historical translation)",
        licenseUrl: "https://zh.wikisource.org/wiki/伊索寓言_(林紓)",
        note: "Historical Classical Chinese source edition, distinct from modern translations and the Townsend English edition. Its preface is dated 1902; this is not an independently verified first-publication year. Original Traditional Chinese and Wikisource simplified-script snapshots are pinned in the repository. Translator commentaries are retained in the language credit notes, not narrated as part of the fable. No English counterpart or alignment is claimed.",
      },
    },
  ];
});
await writeFile(
  new URL("web/src/data/linshu.json", root),
  JSON.stringify(stories, null, 2) + "\n",
);
await writeFile(
  new URL("scripts/sources/linshu-provenance.json", root),
  JSON.stringify(
    {
      sourceUrl,
      revision: 2516645,
      sourceNarrativeUnits: 299,
      imported: stories.length,
      translators: ["林紓", "嚴培南", "嚴璩"],
      rights:
        "Wikisource separately identifies the translation as public domain in the US and life-plus-80-or-less jurisdictions; last credited author died 1942. Not a claim of worldwide public-domain status.",
      script:
        "Captured Wikisource zh-hans mechanical script conversion; original also retained",
      transformations:
        "One complete source narrative paragraph per fable; normalize whitespace and split Chinese sentences; preserve translator commentary separately in translationCredits.zh.note; editorial numbered/incipit titles; exclude missing-character lacunae. No English alignment or modern-language rewriting.",
      snapshots: records,
      excluded,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `${stories.length} complete historical Chinese fables imported; ${excluded.length} incomplete source units excluded.`,
);
