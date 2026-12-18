// @vitest-environment happy-dom
import {act} from 'react';
import {createRoot, type Root} from 'react-dom/client';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {setPreference} from '@freeappstore/sdk/persist';
import App from '../App';
import bundledPinyin from '../reading/pinyin.json';
const guide = vi.hoisted(()=>vi.fn((texts: readonly string[], language: string, enabled: boolean)=>enabled ? Object.fromEntries(texts.map(t=>[t.normalize('NFC').trim(),language==='zh' ? (bundledPinyin as Record<string,string>)[t.normalize('NFC').trim()] : `guide-${language}`])) : {}));
vi.mock('../hooks/usePassageTranscription',()=>({usePassageTranscription:guide}));
let host:HTMLDivElement,root:Root;
const save=(key:string,value:string|boolean)=>setPreference('lingualisten.settings',key,value);
beforeEach(()=>{
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);vi.stubGlobal('fetch',async()=>new Response('null'));
 localStorage.clear();guide.mockClear();host=document.createElement('div');document.body.append(host);root=createRoot(host);
 window.history.replaceState({},'','/player/aesop-the-fox-and-the-grapes-f5ee9a14');
});
afterEach(async()=>{await act(async()=>root.unmount());host.remove();localStorage.clear();vi.unstubAllGlobals();});
async function render(){await act(async()=>{root.render(<App/>);await Promise.all([import('./PlayerScreen'),import('../components/ReaderNavbar')]);});}
it('requests and renders only the Mandarin learning guide, even with both guide preferences on',async()=>{
 save('learnLang','zh');save('knownLang','en');save('showPinyin',true);save('showIpa',true);await render();
 expect(host.querySelector('.pinyin-text [lang="zh-Latn-pinyin"]')).not.toBeNull();
 expect(host.querySelector('p[lang="en-fonipa"]')).toBeNull();
 expect(guide.mock.calls.every(([,language])=>language==='zh')).toBe(true);
});
it('keeps IPA off independently of saved pinyin, and never requests the known-language guide after a swap',async()=>{
 save('learnLang','en');save('knownLang','zh');save('showPinyin',true);await render();
 expect(host.querySelector('p[lang="en-fonipa"]')).toBeNull();expect(host.querySelector('.pinyin-text')).toBeNull();
 expect(guide.mock.calls.every(([,language,enabled])=>language==='en'&&!enabled)).toBe(true);
 await act(async()=>save('showIpa',true));
 expect(host.querySelector('p[lang="en-fonipa"]')?.textContent).toBe('guide-en');expect(host.querySelector('.pinyin-text')).toBeNull();
 guide.mockClear();await act(async()=>{save('learnLang','zh');save('knownLang','en');});
 expect(host.querySelector('.pinyin-text [lang="zh-Latn-pinyin"]')).not.toBeNull();expect(host.querySelector('p[lang="en-fonipa"]')).toBeNull();
 expect(guide.mock.calls.every(([,language])=>language==='zh')).toBe(true);
});
it('offers guide size only for the learning language and retains sizes when roles swap',async()=>{
 save('learnLang','zh');save('knownLang','en');setPreference('lingualisten.settings','transcriptionSize-en',14);await render();
 const settings=[...host.querySelectorAll<HTMLAnchorElement|HTMLButtonElement>('a,button')].find(e=>e.getAttribute('aria-label')==='Settings');
 expect(settings).toBeDefined();await act(async()=>{settings!.click();await import('./SettingsScreen');});
 expect(host.querySelector('[aria-label="普通话（简体中文） transcription size"]')).not.toBeNull();
 expect(host.querySelector('[aria-label="English transcription size"]')).toBeNull();
 expect(host.querySelector('[aria-label="English text size"]')).not.toBeNull();
 await act(async()=>{save('learnLang','en');save('knownLang','zh');});
 expect(host.querySelector<HTMLInputElement>('[aria-label="English transcription size"]')?.value).toBe('14');
 expect(host.querySelector('[aria-label="普通话（简体中文） transcription size"]')).toBeNull();
 expect(host.querySelector('[aria-label="普通话（简体中文） text size"]')).not.toBeNull();
});
it('keeps the saved known language plain when explicitly reading its source edition',async()=>{
 save('learnLang','zh');save('knownLang','en');save('showPinyin',true);save('showIpa',true);
 window.history.replaceState({},'','/player/aesop-the-fox-and-the-grapes-f5ee9a14?readLanguage=en');await render();
 expect(host.querySelector('p[lang="en-fonipa"]')).toBeNull();expect(host.querySelector('.pinyin-text')).toBeNull();
 expect(guide.mock.calls.every(([,language,enabled])=>language==='en'&&!enabled)).toBe(true);
});
