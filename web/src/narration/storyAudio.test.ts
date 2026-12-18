import { expect, it } from "vitest";
import { storySegments, encodeStoryWav } from "./storyAudio";
import { stretchRecording } from "./stretchRecording";
it("preflights every planned half, preserving role speeds/order and gaps", () => {
  const plans = [
    { blocked: false, parts: [{ learn: "中", known: "English" }] },
  ];
  expect(() =>
    storySegments(
      plans,
      { "zh\u0000中": "zh" },
      "zh",
      "en",
      "alternating",
      0.85,
      1,
      800,
    ),
  ).toThrow("1 voiced parts");
  const out = storySegments(
    plans,
    { "zh\u0000中": "zh", "en\u0000English": "en" },
    "zh",
    "en",
    "reversed",
    0.85,
    1,
    800,
  );
  expect(out.map((s) => [s.url, s.rate, s.pauseMs])).toEqual([
    ["en", 1, 800],
    ["zh", 0.85, 800],
  ]);
});
it("encodes one complete local WAV with correct PCM duration", async () => {
  const blob = encodeStoryWav(new Float32Array([0, 0.5, -0.5, 1]), 24000);
  const bytes = await blob.arrayBuffer();
  const view = new DataView(bytes);
  expect(view.getUint32(40, true)).toBe(8);
  expect(view.getUint32(24, true)).toBe(24000);
  expect(bytes.byteLength).toBe(52);
});
it("pins the legacy DSP API and changes duration while preserving a voiced tone pitch", async () => {
  const rate = 24000,
    samples = new Float32Array(rate * 2);
  for (let i = 0; i < samples.length; i++)
    samples[i] = 0.5 * Math.sin((2 * Math.PI * 220 * i) / rate);
  const buffer = {
    length: samples.length,
    sampleRate: rate,
    numberOfChannels: 1,
    getChannelData: () => samples,
  } as unknown as AudioBuffer;
  const output = await stretchRecording(
    buffer,
    0.8,
    new AbortController().signal,
  );
  expect(output.length).toBe(Math.ceil(samples.length / 0.8));
  let crossings = 0;
  for (let i = rate / 2; i < rate * 1.5; i++)
    if (output[i - 1] < 0 && output[i] >= 0) crossings++;
  expect(crossings).toBeGreaterThan(205);
  expect(crossings).toBeLessThan(235);
  expect(output.slice(-2400).some((v) => Math.abs(v) > 0.1)).toBe(true);
});
