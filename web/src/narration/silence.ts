/** Audio-backed pauses keep the browser's media session active while hidden.
 * Adapted from Sayback's app-owned player; no background speech service implied. */
const urls = new Map<number, string>();
export function silenceUrl(ms: number): string {
  const duration = Math.max(100, Math.ceil(ms / 100) * 100);
  const cached = urls.get(duration);
  if (cached) return cached;
  const rate = 8000, size = Math.round(duration * rate / 1000) * 2;
  const bytes = new ArrayBuffer(44 + size), view = new DataView(bytes);
  const text = (offset: number, value: string) => [...value].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, 36 + size, true); text(8, 'WAVE'); text(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, size, true);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
  // Bound lifetime memory even if a user changes the pause repeatedly.
  if (urls.size >= 32) { const oldest = urls.keys().next().value!; URL.revokeObjectURL(urls.get(oldest)!); urls.delete(oldest); }
  urls.set(duration, url);
  return url;
}
