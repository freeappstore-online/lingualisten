import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { TEXT_TEMPLATES, buildBilingualText } from "../../web/src/data/texts.ts";
import { planPairedPassage } from "../../web/src/reading/pairedPassages.ts";
import { prebuiltWorks, planPrebuiltTrack } from "./catalogue.mjs";
const audit = JSON.parse(readFileSync(new URL("../../docs/NARRATION-REPAIR-46-AUDIT.json", import.meta.url)));
const works = prebuiltWorks(audit.works);
const rapunzel = works.find(work => work.id === "classic-grimm-rapunzel-07a1c29f");
const template = TEXT_TEMPLATES.find(work => work.id === rapunzel.id);

function recordings(reader, learn, known) {
	const manifests = { en: { artifacts: [] }, zh: { artifacts: [] } };
	for (const sentence of reader.sentences) for (const part of planPairedPassage(sentence).parts)
		for (const [half, language] of [["learn", learn], ["known", known]]) {
			const key = "s1-" + createHash("sha256").update(part[half].normalize("NFC").trim()).digest("hex");
			manifests[language].artifacts.push({ key, url: `https://example.test/${language}/${key}?v=0123456789abcdef` });
		}
	return manifests;
}

test("discovers all three reviewed additions without changing the mandatory sixteen", () => {
	assert.equal(works.length, 19);
	assert.equal(new Set(works.map(work => work.id)).size, 19);
	assert.deepEqual(works.filter(work => work.required).map(work => work.id), audit.works.map(work => work.id));
	assert.deepEqual(works.filter(work => !work.required).map(work => work.title).sort(), ["Puss in Boots", "Rapunzel", "Rumpelstiltskin"]);
	assert.equal(prebuiltWorks([], [{ ...template, translations: { en: template.translations.en } }]).length, 0,
		"a source-only edition cannot acquire a prebuilt bilingual track");
});

test("complete new Rapunzel recordings produce all 104 halves in each learning direction", () => {
	for (const [learn, known] of [["zh", "en"], ["en", "zh"]]) {
		const reader = buildBilingualText(template, learn, known);
		const { segments, missing } = planPrebuiltTrack(rapunzel, reader, recordings(reader, learn, known), learn, known);
		assert.deepEqual(missing, []);
		assert.equal(segments.length, 104);
		assert.equal(segments[0].half, "learn");
		assert.equal(segments[0].rate, 0.85);
		assert.equal(segments[1].rate, 1);
		assert.equal(segments.at(-1).index, 51, "the final passage must remain present");
		assert.equal(segments.at(-1).half, "known");
	}
});

test("one pending recording skips the complete new track and never emits a partial story", () => {
	const reader = buildBilingualText(template, "zh", "en");
	const manifests = recordings(reader, "zh", "en");
	const missing = manifests.en.artifacts.pop();
	const planned = planPrebuiltTrack(rapunzel, reader, manifests, "zh", "en");
	assert.deepEqual(planned.segments, []);
	assert.deepEqual(planned.missing, [{ language: "en", key: missing.key }]);
	assert.throws(() => planPrebuiltTrack({ ...rapunzel, required: true }, reader, manifests, "zh", "en"), /Missing recording/,
		"the original regression corpus retains its strict failure behavior");
	manifests.en.artifacts.push(missing);
	assert.equal(planPrebuiltTrack(rapunzel, reader, manifests, "zh", "en").segments.length, 104);
});

test("an empty translated passage cannot silently become a partial bilingual story", () => {
	const reader = buildBilingualText(template, "zh", "en");
	const manifests = recordings(reader, "zh", "en");
	const sentence = reader.sentences[0];
	reader.sentences[0] = { ...sentence, known: "", alignedParts: undefined };
	assert.throws(() => planPrebuiltTrack(rapunzel, reader, manifests, "zh", "en"), /Blocked alignment/);
});
