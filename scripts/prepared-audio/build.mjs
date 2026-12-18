import fs from "node:fs/promises";
import { PREBUILT_COMPILER, componentFilter } from "./filter.mjs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
	TEXT_TEMPLATES,
	buildBilingualText,
} from "../../web/src/data/texts.ts";
import { preparedStoryKey } from "../../web/src/narration/preparedStoryIdentity.ts";
import { planPairedPassage } from "../../web/src/reading/pairedPassages.ts";
const root = path.resolve(import.meta.dirname, "../.."),
	output = path.join(root, "web/public/prepared"),
	cache = path.join(root, ".prepared-cache");
const compiler = PREBUILT_COMPILER,
	hash = (b) => createHash("sha256").update(b).digest("hex");
const config = JSON.parse(
		await fs.readFile(path.join(root, "web/public/narration.json")),
	),
	audit = JSON.parse(
		await fs.readFile(path.join(root, "docs/NARRATION-REPAIR-46-AUDIT.json")),
	);
await fs.mkdir(output, { recursive: true });
await fs.mkdir(cache, { recursive: true });
async function json(url) {
	const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
	if (!r.ok) throw Error("HTTP " + r.status + " " + url);
	return r.json();
}
const manifests = Object.fromEntries(
	await Promise.all(
		["en", "zh"].map(async (lang) => [
			lang,
			await json(
				"https://api.freeappstore.online/v1/apps/lingualisten/generation/sets/" +
					config.sets[lang].id +
					"/manifest",
			),
		]),
	),
);
let previous;
try {
	previous = await json(
		"https://lingualisten.freeappstore.online/prepared/manifest.json",
	);
} catch {}
const index = { version: 1, compiler, tracks: {} },
	components = new Map();
let reused = 0,
	generated = 0;
async function component(segment) {
	const id = hash(
		JSON.stringify([compiler, segment.url, segment.rate, segment.pauseMs]),
	);
	if (components.has(id)) return components.get(id);
	const promise = (async () => {
		const source = path.join(cache, hash(segment.url) + ".m4a"),
			pcm = path.join(cache, id + ".pcm"),
			expected = new URL(segment.url).searchParams.get("v");
		try {
			if (!expected || !hash(await fs.readFile(source)).startsWith(expected))
				throw Error("Invalid cached recording");
		} catch {
			const r = await fetch(segment.url, {
				signal: AbortSignal.timeout(30000),
			});
			if (!r.ok) throw Error("Recording HTTP " + r.status);
			const bytes = Buffer.from(await r.arrayBuffer());
			if (!expected || !hash(bytes).startsWith(expected))
				throw Error("Recording version changed");
			await fs.writeFile(source, bytes);
		}
		// atempo flushes its full output; never trim to a target duration or cut the tail.
		// Only this process's completed promise is reused; interrupted PCM files
		// from a previous invocation must never become a shortened speech clip.
		{
			const filter = componentFilter(segment.rate, segment.pauseMs);
			execFileSync("ffmpeg", [
				"-nostdin",
				"-v",
				"error",
				"-y",
				"-i",
				source,
				"-af",
				filter,
				"-ar",
				"24000",
				"-ac",
				"1",
				"-f",
				"s16le",
				pcm + ".tmp",
			]);
			await fs.rename(pcm + ".tmp", pcm);
		}
		const stat = await fs.stat(pcm);
		if (stat.size <= segment.pauseMs * 48 || stat.size % 2)
			throw Error("Invalid rendered component");
		return { file: pcm, frames: stat.size / 2 };
	})();
	components.set(id, promise);
	return promise;
}
for (const work of audit.works) {
	const template = TEXT_TEMPLATES.find((t) => t.id === work.id);
	if (!template) throw Error("Missing work " + work.id);
	for (const [learn, known] of [
		["zh", "en"],
		["en", "zh"],
	]) {
		const reader = buildBilingualText(template, learn, known),
			segments = [];
		if (!reader?.hasKnownTranslation) throw Error("No aligned pair");
		reader.sentences.forEach((sentence, index) =>
			planPairedPassage(sentence).parts.forEach((part, chunk) => {
				for (const half of ["learn", "known"]) {
					const lang = half === "learn" ? learn : known,
						clipKey = "s1-" + hash(part[half].normalize("NFC").trim()),
						artifact = manifests[lang].artifacts.find((a) => a.key === clipKey);
					if (!artifact)
						throw Error("Missing recording " + work.id + "/" + clipKey);
					segments.push({
						index,
						chunk,
						half,
						url: artifact.url,
						rate: half === "learn" ? 0.85 : 1,
						pauseMs: 800,
					});
				}
			}),
		);
		const fingerprint = await preparedStoryKey(segments),
			old =
				previous?.compiler === compiler ? previous.tracks?.[fingerprint] : null;
		if (
			old &&
			new RegExp(`^/prepared/${fingerprint}-[a-f0-9]{16}\\.m4a$`).test(old.url)
		) {
			try {
				const r = await fetch(
					"https://lingualisten.freeappstore.online" + old.url,
					{ signal: AbortSignal.timeout(30000) },
				);
				if (!r.ok) throw Error("Cache HTTP");
				const bytes = Buffer.from(await r.arrayBuffer());
				if (hash(bytes) !== old.sha256) throw Error("Cache hash");
				await fs.writeFile(path.join(output, path.basename(old.url)), bytes);
				index.tracks[fingerprint] = old;
				reused++;
				continue;
			} catch {}
		}
		const parts = [];
		for (let n = 0; n < segments.length; n += 4)
			parts.push(
				...(await Promise.all(segments.slice(n, n + 4).map(component))),
			);
		const raw = path.join(cache, fingerprint + ".pcm"),
			handle = await fs.open(raw, "w"),
			timeline = [];
		let offset = 0;
		try {
			for (const [n, p] of parts.entries()) {
				await handle.writeFile(await fs.readFile(p.file));
				const s = segments[n];
				timeline.push({
					recordingUrl: s.url,
					rate: s.rate,
					index: s.index,
					chunk: s.chunk,
					half: s.half,
					start: offset / 24000,
					end: (offset + p.frames) / 24000,
				});
				offset += p.frames;
			}
		} finally {
			await handle.close();
		}
		const temporary = path.join(cache, fingerprint + ".m4a");
		execFileSync("ffmpeg", [
			"-nostdin",
			"-v",
			"error",
			"-y",
			"-f",
			"s16le",
			"-ar",
			"24000",
			"-ac",
			"1",
			"-i",
			raw,
			"-c:a",
			"aac",
			"-b:a",
			"96000",
			"-movflags",
			"+faststart",
			temporary,
		]);
		const bytes = await fs.readFile(temporary),
			sha256 = hash(bytes),
			file = fingerprint + "-" + sha256.slice(0, 16) + ".m4a";
		if (bytes.length > 25 * 1024 * 1024)
			throw Error("Track exceeds hosting file budget");
		await fs.writeFile(path.join(output, file), bytes);
		index.tracks[fingerprint] = {
			url: "/prepared/" + file,
			duration: offset / 24000,
			timeline,
			sha256,
		};
		generated++;
		console.log(
			JSON.stringify({
				title: work.title,
				learn,
				seconds: offset / 24000,
				bytes: bytes.length,
			}),
		);
	}
}
await fs.writeFile(path.join(output, "manifest.json"), JSON.stringify(index));
console.log(
	JSON.stringify({
		tracks: Object.keys(index.tracks).length,
		generated,
		reused,
	}),
);
