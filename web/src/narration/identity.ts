/** Public, curated text only. The same normalized input is used by publisher and player. */
export function narrationText(text: string): string {
  return text.normalize("NFC").trim();
}
export async function narrationKey(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(narrationText(text)));
  return `s1-${Array.from(new Uint8Array(bytes), (value) => value.toString(16).padStart(2, "0")).join("")}`;
}
