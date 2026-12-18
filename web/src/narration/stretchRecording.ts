/** Exact legacy 0.3.0 API; newer SoundTouch packages have a different contract. */
export async function stretchRecording(
  buffer: AudioBuffer,
  tempo: number,
  signal: AbortSignal,
): Promise<Float32Array> {
  const frames = Math.ceil(buffer.length / tempo),
    output = new Float32Array(frames);
  const left = buffer.getChannelData(0),
    right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left;
  if (tempo === 1) {
    for (let i = 0; i < frames; i++) output[i] = (left[i] + right[i]) / 2;
    return output;
  }
  const { SoundTouch, SimpleFilter } = await import("soundtouchjs");
  const pipe = new SoundTouch();
  pipe.stretch.setParameters(buffer.sampleRate, 0, 0, 0);
  pipe.tempo = tempo;
  pipe.pitch = 1;
  pipe.rate = 1;
  // Feed padding to flush the DSP tail, then retain exactly the requested duration.
  const source = {
    extract(target: Float32Array, count: number, position: number) {
      const n = Math.max(
        0,
        Math.min(count, buffer.length + buffer.sampleRate - position),
      );
      for (let i = 0; i < n; i++) {
        target[i * 2] = left[position + i] ?? 0;
        target[i * 2 + 1] = right[position + i] ?? 0;
      }
      return n;
    },
  };
  const filter = new SimpleFilter(source, pipe),
    chunk = new Float32Array(4096 * 2);
  let offset = 0;
  while (offset < frames) {
    signal.throwIfAborted();
    const n = filter.extract(chunk, Math.min(4096, frames - offset));
    if (!n) throw Error("A recording could not be prepared completely.");
    for (let i = 0; i < n; i++)
      output[offset + i] = (chunk[i * 2] + chunk[i * 2 + 1]) / 2;
    offset += n;
    if (offset % 32768 === 0)
      await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return output;
}
