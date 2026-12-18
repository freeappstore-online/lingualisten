import {expect,it} from 'vitest';
import {boundaryWord,validWordTimings,wordAt} from './wordTimings';
import measured from './fixtures/redcap-curtains.words.json';
import mandarin from './fixtures/fox-mandarin.words.json';
const text='Then he put on her clothes, dressed himself in her cap, laid himself in bed and drew the curtains.';
it('uses measured words from the corrected native recording, including its final noun',()=>{
 expect(validWordTimings(measured,text)).toHaveLength(19);
 expect(text.slice(wordAt(measured,4.7)!.from,wordAt(measured,4.7)!.to)).toBe('curtains');
 expect(wordAt(measured,5.3)).toBeNull();
 expect(wordAt(measured,.01)).toBeNull();
});
it('rejects malformed ranges, backwards times and non-word spans',()=>{
 for(const words of [[{from:0,to:999,start:0,end:1}],[{from:0,to:4,start:2,end:1}],[{from:4,to:5,start:0,end:1}], [{from:0,to:4,start:0,end:1},{from:5,to:7,start:.5,end:2}]])expect(validWordTimings(words,text)).toEqual([]);
});
it('maps actual speech boundaries across Latin and Mandarin text without punctuation guessing',()=>{
 expect(boundaryWord('Hello, world.','en',7)).toEqual({from:7,to:12});
 const chinese=boundaryWord('小女孩走进森林。','zh',0);expect(chinese).not.toBeNull();expect(chinese!.from).toBe(0);
 expect(boundaryWord('Hello, world.','en',5)).toBeNull();
});
it('keeps measured Mandarin word ranges source-complete and silent between spoken words',()=>{
 for(const recording of mandarin){
  const words=validWordTimings(recording.words,recording.text);
  expect(words).toHaveLength(recording.words.length);
  expect(recording.sourceMeanScore-recording.negativeControlMeanScore).toBeGreaterThan(.6);
  const covered=new Set(words.flatMap(w=>Array.from({length:w.to-w.from},(_,i)=>w.from+i)));
  [...recording.text].forEach((character,index)=>{if(/[\p{L}\p{N}]/u.test(character))expect(covered.has(index)).toBe(true);});
  expect(wordAt(words,.01)).toBeNull();
  const last=words.at(-1)!;
  expect(recording.text.slice(last.from,last.to)).toBe(recording===mandarin[0]?'上':'熟');
  expect(wordAt(words,last.end+.01)).toBeNull();
 }
 expect(mandarin[0].text.slice(wordAt(mandarin[0].words,.5)!.from,wordAt(mandarin[0].words,.5)!.to)).toBe('饥肠辘辘');
});
