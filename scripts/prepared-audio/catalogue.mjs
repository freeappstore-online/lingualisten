import { createHash } from "node:crypto";
import { TEXT_TEMPLATES, buildBilingualText } from "../../web/src/data/texts.ts";
import { planPairedPassage } from "../../web/src/reading/pairedPassages.ts";

/** Retain mandatory regression coverage, then discover newly reviewed pairs. */
export function prebuiltWorks(requiredWorks, templates = TEXT_TEMPLATES) {
	const works = new Map(requiredWorks.map(work => [work.id, { ...work, required: true }]));
	for (const template of templates) {
		if (works.has(template.id)) continue;
		const reader = buildBilingualText(template, "zh", "en");
		if (reader?.hasKnownTranslation && reader.sentences.length &&
			reader.sentences.every(sentence => sentence.alignedPartsReviewed)) {
			works.set(template.id, { id: template.id, title: template.title, required: false });
		}
	}
	return [...works.values()];
}

/** A track is all-or-nothing: never omit missing audio or a blocked passage. */
export function planPrebuiltTrack(work, reader, manifests, learn, known) {
	if (!reader?.hasKnownTranslation || !reader.sentences.length) throw Error("No aligned pair");
	const segments = [], missing = [];
	reader.sentences.forEach((sentence, index) => {
		const plan = planPairedPassage(sentence);
		if (plan.blocked || !plan.parts.length || plan.parts.some(part => !part.learn.trim() || !part.known.trim()))
			throw Error("Blocked alignment " + work.id);
		plan.parts.forEach((part, chunk) => {
			for (const half of ["learn", "known"]) {
				const language = half === "learn" ? learn : known;
				const key = "s1-" + createHash("sha256").update(part[half].normalize("NFC").trim()).digest("hex");
				const artifact = manifests[language].artifacts.find(item => item.key === key);
				if (!artifact) { missing.push({ language, key }); continue; }
				segments.push({ index, chunk, half, url: artifact.url, rate: half === "learn" ? 0.85 : 1, pauseMs: 800 });
			}
		});
	});
	if (missing.length && work.required) throw Error("Missing recording " + work.id + "/" + missing[0].key);
	return { segments: missing.length ? [] : segments, missing };
}
