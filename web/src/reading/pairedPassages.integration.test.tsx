// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { setPreference } from '@freeappstore/sdk/persist';
import App from '../App';
import { buildBilingualText, TEXT_TEMPLATES } from '../data/texts';
import { planPairedPassage } from './pairedPassages';

const id='classic-grimm-little-red-cap-6fd57228';
afterEach(()=>{localStorage.clear();vi.unstubAllGlobals();});
it('shows the reported Red-Cap passage as matching pairs with pinyin attached to each Mandarin part',async()=>{
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
  vi.stubGlobal('fetch',async()=>new Response('null',{status:200}));
  localStorage.clear();
  for(const [key,value] of Object.entries({learnLang:'zh',knownLang:'en',playbackOrder:'reversed',showPinyin:true,pinyinFontSize:24,maxPassageWords:13,maxPassageCharacters:100})) setPreference('lingualisten.settings',key,value);
  window.history.replaceState({},'',`/player/${id}`);
  const host=document.createElement('div');document.body.append(host);
  const root=createRoot(host);
  try {
    await act(async()=>{root.render(<App/>);await import('../screens/PlayerScreen');});
    const source=buildBilingualText(TEXT_TEMPLATES.find(t=>t.id===id)!,'zh','en')!.sentences[1];
    const plan=planPairedPassage(source,{maxWords:13,maxCharacters:100});
    expect(plan.blocked).toBe(false);
    expect(plan.parts).toHaveLength(1);
    const passage=host.querySelectorAll('[aria-label="Text passages"] > li')[1];
    const buttons=[...passage.querySelectorAll('button')];
    expect(buttons.map(b=>b.querySelector('.pinyin-text') ? [...b.querySelectorAll('[data-hanzi]')].map(c=>c.textContent).join('') : b.textContent)).toEqual(plan.parts.flatMap(p=>[p.known,p.learn]));
    expect(buttons.every(b=>!b.getAttribute('aria-label')?.includes('part'))).toBe(true);
    await vi.waitFor(()=>expect(passage.querySelectorAll('.pinyin-text').length).toBe(plan.parts.length));
    const transcripts=[...passage.querySelectorAll<HTMLElement>('.pinyin-text')];
    expect(transcripts.every(p=>p.style.getPropertyValue('--pinyin-size')==='1.5rem')).toBe(true);
    expect(transcripts.map(p=>[...p.querySelectorAll('[data-hanzi]')].map(c=>c.textContent).join(''))).toEqual(plan.parts.map(p=>p.learn));
    expect(passage.textContent).not.toContain('穿不到其他衣服');
  } finally {await act(async()=>root.unmount());host.remove();}
});

it('registers every exact atomic and default merged bilingual recording for shared reuse',()=>{
  const template=TEXT_TEMPLATES.find(t=>t.id===id)!;
  const sentence=buildBilingualText(template,'en','zh')!.sentences[3];
  expect(sentence.alignedParts?.length).toBeGreaterThan(1);
  for(const language of ['en','zh']) {
    const clips=narrationBacklog([template],language);
    const wanted=planPairedPassage(sentence).parts;
    for(const part of wanted) expect(clips.some(c=>c.text===(language==='en'?part.learn:part.known))).toBe(true);
    expect(new Set(clips.map(c=>c.text)).size).toBe(clips.length);
  }
});
import { narrationBacklog } from '../narration/backlog';

it('withholds subpassage bindings when neighbouring source context changes',()=>{
  const template=TEXT_TEMPLATES.find(t=>t.id===id)!;
  const changed={...template,translations:{...template.translations,en:[...template.translations.en!]}};
  changed.translations.en[0]+=' A new context sentence.';
  expect(buildBilingualText(changed,'en','zh')!.sentences[3].alignedParts).toBeUndefined();
  const atomic=buildBilingualText(template,'en','zh')!.sentences[3].alignedParts![0].known;
  expect(narrationBacklog([changed],'zh').some(c=>c.text===atomic)).toBe(false);
});
