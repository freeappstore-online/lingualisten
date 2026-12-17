// Build-time only: the reader ships the generated transcripts, not this dictionary.
import { pinyin } from "pinyin-pro";

export function transcribeMandarin(text: string): string {
  return pinyin(text.normalize("NFC").trim(), {
    toneType: "symbol",
    nonZh: "consecutive",
  });
}
