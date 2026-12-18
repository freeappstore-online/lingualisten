import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { componentFilter } from "./filter.mjs";
const available =
	spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;
for (const sampleRate of [48000, 24000])
	test(`normalizes ${sampleRate}Hz before adding an 800ms pause`, {
		skip: !available,
	}, () => {
		const pcm = execFileSync("ffmpeg", [
			"-nostdin",
			"-v",
			"error",
			"-f",
			"lavfi",
			"-i",
			`sine=frequency=440:sample_rate=${sampleRate}:duration=1`,
			"-af",
			componentFilter(1, 800),
			"-ar",
			"24000",
			"-ac",
			"1",
			"-f",
			"s16le",
			"pipe:1",
		]);
		assert.equal(
			pcm.length / 2,
			43200,
			"one second signal plus 800ms silence at 24kHz",
		);
		let tailPeak = 0,
			signalPeak = 0;
		for (let frame = 24000; frame < 43200; frame++)
			tailPeak = Math.max(tailPeak, Math.abs(pcm.readInt16LE(frame * 2)));
		for (let frame = 20000; frame < 23900; frame++)
			signalPeak = Math.max(signalPeak, Math.abs(pcm.readInt16LE(frame * 2)));
		assert.ok(signalPeak > 1000, "the end of the signal remains audible");
		assert.ok(tailPeak < 32, "the appended 800ms is silence");
	});
