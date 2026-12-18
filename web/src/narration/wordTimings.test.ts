import {expect,it} from 'vitest';
import {boundaryWord,validWordTimings,wordAt} from './wordTimings';
import measured from './fixtures/redcap-curtains.words.json';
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
