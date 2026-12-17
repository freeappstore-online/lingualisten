import { expect, it } from 'vitest';
import { planPairedPassage } from './pairedPassages';
const parts = [
  {learn:'Once she gave her a little cap of red velvet,', known:'有一次，外婆送给她一顶红丝绒做的小帽子，'},
  {learn:'which suited her so well that she would never wear anything else;', known:'她戴着非常合适，便再也不愿戴别的帽子了；'},
  {learn:'so she was always called “Little Red-Cap.”', known:'所以大家总是叫她“小红帽”。'},
];
const sentence = {learn:parts.map(p=>p.learn).join(' '),known:parts.map(p=>p.known).join(' '),alignedParts:parts};
it('aggregates shared semantic units according to both learner bounds',()=>{
  expect(planPairedPassage(sentence, {maxWords:35,maxCharacters:200}).parts).toEqual([{learn:sentence.learn,known:sentence.known}]);
  const planned = planPairedPassage(sentence,{maxWords:24,maxCharacters:150});
  expect(planned.parts).toHaveLength(2);
  expect(planned.parts[0].learn).toBe(parts[0].learn+' '+parts[1].learn);
  expect(planned.parts[1]).toEqual(parts[2]);
  expect(planPairedPassage(sentence,{maxWords:13,maxCharacters:100}).parts).toEqual(parts);
});
it('does not use independently split translations or guess punctuation alignment',()=>{
  const {alignedParts:_,...unmapped}=sentence;
  expect(planPairedPassage(unmapped,{maxWords:13,maxCharacters:100})).toEqual({parts:[],blocked:true});
});
it('blocks limits smaller than meaningful pairs while retaining independent single-language reading',()=>{
  expect(planPairedPassage(sentence,{maxWords:5,maxCharacters:40}).blocked).toBe(true);
  const mono=planPairedPassage(sentence,{maxWords:5,maxCharacters:40},true);
  expect(mono.blocked).toBe(false);
  expect(mono.parts.every(p=>p.learn.length<=40 && !p.known)).toBe(true);
});
it('enforces translated-side limits and does not accept empty paired units',()=>{
  expect(planPairedPassage({learn:'Short.',known:'长'.repeat(45),alignedParts:[{learn:'Short.',known:'长'.repeat(45)}]},{maxWords:5,maxCharacters:40}).blocked).toBe(true);
  expect(planPairedPassage({...sentence,alignedParts:[{learn:'',known:'Some words.'}]},{maxWords:5,maxCharacters:40}).blocked).toBe(true);
});
