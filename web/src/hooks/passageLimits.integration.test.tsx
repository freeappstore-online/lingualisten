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
