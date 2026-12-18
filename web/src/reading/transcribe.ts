// Used at build time and lazily for custom-sized Mandarin passages in the reader.
import { customPinyin, pinyin } from "pinyin-pro";

// The potential complement in “cannot reach” is zháo, not the durative particle zhe.
// Keep this bound to the complete phrase; changing 着 alone breaks 看着/站着, etc.
customPinyin({ 够不着: "gòu bù zháo" });

export function transcribeMandarin(text: string): string {
  return pinyin(text.normalize("NFC").trim(), {
    toneType: "symbol",
    nonZh: "consecutive",
  });
}
