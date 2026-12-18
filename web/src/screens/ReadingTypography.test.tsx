// @vitest-environment happy-dom
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {it,expect,vi} from 'vitest';
import {setPreference} from '@freeappstore/sdk/persist';
import App from '../App';
it('keeps each language text and transcription size independent across a fresh mount, retaining existing pinyin preferences',async()=>{
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);vi.stubGlobal('fetch',async()=>new Response('null'));
 localStorage.clear();
 for(const [key,value]of Object.entries({learnLang:'zh',knownLang:'en',showPinyin:true,pinyinFontSize:24,'textSize-zh':28,'textSize-en':20,'transcriptionSize-en':14}))setPreference('lingualisten.settings',key,value);
 window.history.replaceState({},'','/player/aesop-the-fox-and-the-grapes-f5ee9a14');
 const host=document.createElement('div');document.body.append(host);let root=createRoot(host);
 const mount=async()=>act(async()=>{root.render(<App/>);await Promise.all([import('./PlayerScreen'),import('../components/ReaderNavbar')]);});
 try{
  await mount();
  const check=()=>{
   expect(host.querySelector<HTMLSpanElement>('[aria-label="Text passages"] span[lang="zh"]')?.closest('button')?.style.fontSize).toBe('1.75rem');
   expect(host.querySelector<HTMLSpanElement>('[aria-label="Text passages"] span[lang="en"]')?.closest('button')?.style.fontSize).toBe('1.25rem');
   expect(host.querySelector<HTMLElement>('.pinyin-text')?.style.getPropertyValue('--pinyin-size')).toBe('1.5rem');
  };check();
  await act(async()=>root.unmount());root=createRoot(host);await mount();check();
 }finally{await act(async()=>root.unmount());host.remove();localStorage.clear();vi.unstubAllGlobals();}
},20000);
