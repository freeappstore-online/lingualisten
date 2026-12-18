import type { WordRange } from '../narration/wordTimings';
export function SpokenText({ text, language, word }: { text: string; language: string; word: WordRange | null }) {
  return <span lang={language}>{word ? <>{text.slice(0, word.from)}<mark data-spoken-word className="rounded-sm bg-paper text-ink underline decoration-accent decoration-2 underline-offset-4">{text.slice(word.from, word.to)}</mark>{text.slice(word.to)}</> : text}</span>;
}
