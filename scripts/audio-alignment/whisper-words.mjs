/** Convert measured Whisper word segments to source offsets. Never guess missing speech. */
export function whisperWords(text, result, duration, language = 'en') {
  const letters = value => [...value.normalize('NFKC').toLowerCase()].filter(c => /[\p{L}\p{N}]/u.test(c)).join('');
  const source = [];
  for (let index = 0; index < text.length;) { const c = String.fromCodePoint(text.codePointAt(index)); for (const letter of letters(c)) source.push({letter,index,end:index+c.length}); index += c.length; }
  const segments = (result.transcription ?? []).filter(s => letters(s.text));
  if (segments.map(s => letters(s.text)).join('') !== source.map(c => c.letter).join('')) throw Error('Recognized speech does not exactly cover the source; alignment rejected.');
  let cursor = 0;
  const measured = segments.map(s => {
    const count = letters(s.text).length, from = source[cursor].index, to = source[cursor + count - 1].end; cursor += count;
    const start = s.offsets?.from / 1000, end = Math.min(duration, s.offsets?.to / 1000);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) throw Error('Invalid measured timing');
    return {from,to,start,end};
  });
  const words = [];
  for (const word of new Intl.Segmenter(language, {granularity:'word'}).segment(text)) {
    if (!word.isWordLike) continue;
    const from = word.index, to = from + word.segment.length;
    const spans = measured.filter(s => s.from < to && s.to > from);
    // A segment spanning several source words has no measured boundary between them.
    if (!spans.length || spans.some(s => s.from < from || s.to > to)) throw Error('Word boundary was not measured; alignment rejected.');
    words.push({from,to,start:spans[0].start,end:spans.at(-1).end});
  }
  return words;
}
