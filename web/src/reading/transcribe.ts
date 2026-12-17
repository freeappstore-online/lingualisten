// Used at build time and lazily for custom-sized Mandarin passages in the reader.
import { pinyin } from "pinyin-pro";

export function transcribeMandarin(text: string): string {
  return pinyin(text.normalize("NFC").trim(), {
    toneType: "symbol",
    nonZh: "consecutive",
  });
}
