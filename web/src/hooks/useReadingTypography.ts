import { useSetting } from '@freeappstore/sdk/ui';
export function readingSize(value: number, fallback = 18) {
  return Number.isFinite(value) && value >= 12 ? Math.min(40, value) : fallback;
}
export function useReadingTypography(language: string) {
  const [text, setText] = useSetting<number>(`textSize-${language}`);
  const [transcription, setTranscription] = useSetting<number>(`transcriptionSize-${language}`);
  const [legacyTranscription] = useSetting<number>('pinyinFontSize');
  return { text: readingSize(text), transcription: readingSize(transcription, readingSize(legacyTranscription, 16)), setText, setTranscription };
}
