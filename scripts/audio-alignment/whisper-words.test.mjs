import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whisperWords } from './whisper-words.mjs';
test('maps measured words without inventing timing for source punctuation',()=>{
 assert.deepEqual(whisperWords('“Hello,” she said.',{transcription:[{text:'Hello,',offsets:{from:100,to:450}},{text:' she',offsets:{from:500,to:650}},{text:' said.',offsets:{from:680,to:900}}]},1),[{from:1,to:6,start:.1,end:.45},{from:9,to:12,start:.5,end:.65},{from:13,to:17,start:.68,end:.9}]);
});
test('refuses missing final words and sentence-only estimates',()=>{
 assert.throws(()=>whisperWords('drew the curtains.',{transcription:[{text:'drew the',offsets:{from:0,to:900}}]},1),/cover/);
 assert.throws(()=>whisperWords('drew the curtains.',{transcription:[{text:'drew the curtains',offsets:{from:0,to:900}}]},1),/boundary/);
});
