import {expect,it} from 'vitest';
import {TEXT_TEMPLATES} from '../data/texts';
import {splitVoicedPassage} from './passageChunks';
const compact=(s:string)=>s.replace(/\s/gu,'');
it('keeps the reported Puss opening and names intact despite old22word/178character preferences',()=>{
 const work=TEXT_TEMPLATES.find(t=>t.title==='Puss in Boots')!;
 const source=work.translations.en![0],parts=splitVoicedPassage(source,{maxWords:22,maxCharacters:178});
 expect(parts[0]).toBe('There was a miller who left no more estate to the three sons he had than his mill, his ass, and his cat.');
 expect(compact(parts.join(''))).toBe(compact(source));
 for(const text of work.translations.en!){const units=splitVoicedPassage(text,{maxWords:1,maxCharacters:1});expect(compact(units.join(''))).toBe(compact(text));expect(units.some(p=>p.endsWith('Marquis of')||p==='Carabas.')).toBe(false);}
});
it('never chops long sentences, names, clauses or punctuation-free Unicode',()=>{
 for(const source of ['One very long sentence, with many clauses; and a name, the Marquis of Carabas, that must stay together.','word '.repeat(100),'漢語'.repeat(100),'👩‍👩‍👧‍👦'.repeat(25)])expect(splitVoicedPassage(source,{maxWords:1,maxCharacters:1})).toEqual([source.trim()]);
});
it('keeps quotations and attributions together, separating only complete sentences',()=>{
 expect(splitVoicedPassage('“Hello!” said Dr. Smith. Then he went home.')).toEqual(['“Hello!” said Dr. Smith.','Then he went home.']);
 expect(splitVoicedPassage('“First sentence. Second sentence.” He left.')).toEqual(['“First sentence. Second sentence.”','He left.']);
 expect(splitVoicedPassage('你好。再见！')).toEqual(['你好。','再见！']);expect(splitVoicedPassage('  ')).toEqual([]);
});
it('uses optional semicolon clauses only above a soft preference',()=>{
 const source='First complete clause with several words; second complete clause stays intact.';
 expect(splitVoicedPassage(source,{maxWords:100,maxCharacters:600,splitAtSemicolons:true})).toEqual([source]);
 expect(splitVoicedPassage(source,{maxWords:5,maxCharacters:40,splitAtSemicolons:true})).toEqual(['First complete clause with several words;','second complete clause stays intact.']);
 expect(splitVoicedPassage('The Marquis of Carabas has an extremely long name but no semicolon.',{maxWords:1,maxCharacters:1,splitAtSemicolons:true})).toHaveLength(1);
});
