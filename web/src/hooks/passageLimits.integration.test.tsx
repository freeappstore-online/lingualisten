// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { setPreference } from '@freeappstore/sdk/persist';
import App from '../App';
it('exposes independent passage bounds and persists selected values across remount', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
  vi.stubGlobal('fetch',async()=>new Response('null',{status:200}));
  localStorage.clear();
  window.history.replaceState({},'', '/settings');
  const host=document.createElement('div');document.body.append(host);
  const root=createRoot(host);
  const input=(key:string)=>host.querySelector<HTMLInputElement>('#fas-setting-'+key);
  try {
    await act(async()=>{root.render(<App/>);await import('../screens/SettingsScreen');});
    expect(input('maxPassageWords')?.value).toBe('35');
    expect(input('maxPassageCharacters')?.value).toBe('200');
    await act(async()=>{setPreference('lingualisten.settings','maxPassageWords',12);setPreference('lingualisten.settings','maxPassageCharacters',80);});
    await act(async()=>root.render(null));
    await act(async()=>root.render(<App/>));
    expect(input('maxPassageWords')?.value).toBe('12');
    expect(input('maxPassageCharacters')?.value).toBe('80');
  } finally {await act(async()=>root.unmount());host.remove();localStorage.clear();vi.unstubAllGlobals();}
});

it('keeps numeric drafts while typing and saves valid values on blur without saving empty or invalid prefixes', async()=>{
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
  vi.stubGlobal('fetch',async()=>new Response('null',{status:200}));
  localStorage.clear();window.history.replaceState({},'', '/settings');
  const host=document.createElement('div');document.body.append(host);
  const root=createRoot(host);
  const input=(key:string)=>host.querySelector<HTMLInputElement>('#fas-setting-'+key)!;
  const type=async(key:string,value:string)=>{
    await act(async()=>{
      const field=input(key);field.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(field,value);
      field.dispatchEvent(new Event('input',{bubbles:true}));
    });
  };
  const blur=async(key:string)=>{await act(async()=>input(key).blur());};
  try {
    await act(async()=>{root.render(<App/>);await import('../screens/SettingsScreen');});
    for(const [key,prefix,value] of [['maxPassageWords','2','25'],['maxPassageCharacters','1','120'],['pinyinFontSize','2','24'],['learningPlaybackRate','0','0.65']] as const) {
      await type(key,'');expect(input(key).value).toBe('');
      await type(key,prefix);expect(input(key).value).toBe(prefix);
      await type(key,value);expect(input(key).value).toBe(value);
      await blur(key);expect(input(key).value).toBe(value);
    }
    await type('maxPassageWords','2');await blur('maxPassageWords');expect(input('maxPassageWords').value).toBe('25');
    await type('maxPassageCharacters','');await blur('maxPassageCharacters');expect(input('maxPassageCharacters').value).toBe('120');
    await type('pinyinFontSize','99');await blur('pinyinFontSize');expect(input('pinyinFontSize').value).toBe('24');
    await act(async()=>root.render(null));await act(async()=>root.render(<App/>));
    expect(input('maxPassageWords').value).toBe('25');expect(input('maxPassageCharacters').value).toBe('120');
    expect(input('pinyinFontSize').value).toBe('24');expect(input('learningPlaybackRate').value).toBe('0.65');
  } finally {await act(async()=>root.unmount());host.remove();localStorage.clear();vi.unstubAllGlobals();}
});
