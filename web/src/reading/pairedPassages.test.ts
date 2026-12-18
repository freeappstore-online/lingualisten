import {expect,it} from 'vitest';
import {planPairedPassage} from './pairedPassages';
it('keeps complete counterparts despite tiny legacy limits and clause maps',()=>{
 const sentence={learn:'A complete sentence that exceeds the old limit.',known:'完整的对应译文。',alignedParts:[{learn:'A complete',known:'完整的'},{learn:'sentence that exceeds the old limit.',known:'对应译文。'}]};
 expect(planPairedPassage(sentence,{maxWords:5,maxCharacters:4})).toEqual({parts:[{learn:sentence.learn,known:sentence.known}],blocked:false});
 const {alignedParts:_,...unmapped}=sentence;
 expect(planPairedPassage(unmapped,{maxWords:5,maxCharacters:4}).parts).toEqual([{learn:sentence.learn,known:sentence.known}]);
});
it('does not guess sentence correspondences between languages',()=>{
 const sentence={learn:'First. Second.',known:'一个完整的对应译文。'};
 expect(planPairedPassage(sentence).parts).toEqual([sentence]);
 expect(planPairedPassage(sentence,undefined,true).parts).toEqual([{learn:'First.',known:''},{learn:'Second.',known:''}]);
});
it('requires reviewed corresponding semicolon boundaries',()=>{
 const parts=[{learn:'The first meaningful clause stays intact;',known:'第一个完整分句保持完整；'},{learn:'the second meaningful clause is also complete.',known:'第二个分句也保持完整。'}];
 const sentence={learn:parts.map(p=>p.learn).join(' '),known:parts.map(p=>p.known).join(''),alignedParts:parts};
 const options={maxWords:5,maxCharacters:40,splitAtSemicolons:true};
 expect(planPairedPassage(sentence,options).parts).toHaveLength(1);
 expect(planPairedPassage({...sentence,alignedPartsReviewed:true},options).parts).toEqual(parts);
});
