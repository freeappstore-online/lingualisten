// @vitest-environment happy-dom
import {act} from 'react';
import {createRoot, type Root} from 'react-dom/client';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {usePassageTranscription} from './usePassageTranscription';
const {transcribe}=vi.hoisted(()=>({transcribe:vi.fn()}));
vi.mock('../reading/transcription',()=>({transcribePassage:transcribe}));
let root:Root,host:HTMLDivElement,language:string,texts:string[],result:Record<string,string>;
function Harness(){result=usePassageTranscription(texts,language,true);return null;}
async function render(){
 await act(async()=>{root.render(<Harness/>);});
 await act(async()=>{await new Promise(resolve=>setTimeout(resolve,10));});
}
beforeEach(()=>{
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);transcribe.mockReset();
 host=document.createElement('div');document.body.append(host);root=createRoot(host);
});
afterEach(async()=>{await act(async()=>root.unmount());host.remove();vi.unstubAllGlobals();});
it('ignores an old engine result that resolves after a newer language finishes',async()=>{
 let finishOld!:(value:string)=>void;
 transcribe.mockImplementation((text:string)=>text==='Slow'?new Promise(resolve=>{finishOld=resolve;}):Promise.resolve('bɔ̃ʒuʁ'));
 texts=['Slow'];language='en';await render();
 texts=['Bonjour'];language='fr';await render();
 expect(result).toEqual({Bonjour:'bɔ̃ʒuʁ'});
 await act(async()=>{finishOld('sloʊ');await new Promise(resolve=>setTimeout(resolve,5));});
 expect(result).toEqual({Bonjour:'bɔ̃ʒuʁ'});
});
it('retains successful guides if a later passage fails',async()=>{
 transcribe.mockImplementation((text:string)=>text==='Hello'?Promise.resolve('həˈloʊ'):Promise.reject(new Error('engine failed')));
 texts=['Hello','Later'];language='en';await render();
 expect(result).toEqual({Hello:'həˈloʊ'});
});
