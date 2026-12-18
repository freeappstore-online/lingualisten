import {expect,it} from 'vitest';
import {planPairedPassage} from './pairedPassages';
import {buildBilingualText, type BilingualSentence, type TextTemplate} from '../data/texts';
import {ALIGNED_PASSAGES} from '../data/alignedPassages';
it('keeps complete counterparts despite tiny legacy limits and clause maps',()=>{
 const sentence={learn:'A complete sentence that exceeds the old limit.',known:'完整的对应译文。',alignedParts:[{learn:'A complete',known:'完整的'},{learn:'sentence that exceeds the old limit.',known:'对应译文。'}]};
 expect(planPairedPassage(sentence,{maxWords:5,maxCharacters:4})).toEqual({parts:[{learn:sentence.learn,known:sentence.known}],blocked:false});
 const {alignedParts:_,...unmapped}=sentence;
 expect(planPairedPassage(unmapped,{maxWords:5,maxCharacters:4}).parts).toEqual([{learn:sentence.learn,known:sentence.known}]);
});
it('uses reviewed complete sentence maps in both directions, including one-to-many translations',()=>{
 const units=[{learn:'The fox ran home.',known:'狐狸跑了起来。他跑回了家。'},{learn:'He was hungry.',known:'他饿了。'}];
 const sentence:BilingualSentence={learn:units.map(p=>p.learn).join(' '),known:units.map(p=>p.known).join(''),alignedParts:units,alignedPartsReviewed:true,alignmentGranularity:'sentence-groups-v1'};
 expect(planPairedPassage(sentence).parts).toEqual(units);
 const reverse=units.map(p=>({learn:p.known,known:p.learn}));
 expect(planPairedPassage({...sentence,learn:sentence.known,known:sentence.learn,alignedParts:reverse}).parts).toEqual(reverse);
 expect(planPairedPassage({...sentence,alignedPartsReviewed:false}).parts).toHaveLength(1);
 expect(planPairedPassage({...sentence,alignmentGranularity:undefined}).parts).toHaveLength(1);
 expect(planPairedPassage({...sentence,alignedParts:units.slice(1)}).parts).toHaveLength(1);
});
it('does not pass a sentence mapping marker through changed source context or target text',()=>{
 const id='test-source-bound-sentences';
 const source=['The fox ran home. He was hungry.'];
 const target='狐狸跑回了家。他饿了。';
 const text:TextTemplate={id,title:'Test',author:'Test',category:'fable',translations:{en:source,zh:[target]}};
 ALIGNED_PASSAGES.works[id]={sourceSha256:'test',sourcePassages:source,passages:{0:{sourceText:source[0],targetText:target,parts:[{source:'The fox ran home.',target:'狐狸跑回了家。'},{source:'He was hungry.',target:'他饿了。'}],provenance:{origin:'assistant-correction',review:'model-reviewed',alignmentGranularity:'sentence-groups-v1'}}}};
 try {
   expect(buildBilingualText(text,'en','zh')!.sentences[0].alignmentGranularity).toBe('sentence-groups-v1');
   for(const translations of [{en:[source[0]+' Changed.'],zh:[target]},{en:source,zh:[target+'变了。']}]) {
     const sentence=buildBilingualText({...text,translations},'en','zh')!.sentences[0];
     expect(sentence.alignmentGranularity).toBeUndefined();
     expect(sentence.alignedPartsReviewed).toBe(false);
   }
 } finally {delete ALIGNED_PASSAGES.works[id];}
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
