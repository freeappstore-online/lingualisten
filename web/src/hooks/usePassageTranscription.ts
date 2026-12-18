import { useEffect, useMemo, useState } from 'react';
import { usePassagePinyin } from './usePassagePinyin';
export function usePassageTranscription(texts: readonly string[], language: string, enabled: boolean) {
  const pinyin = usePassagePinyin(texts, enabled && language==='zh');
  const keys = useMemo(()=>[...new Set(texts.map(text=>text.normalize('NFC').trim()))].filter(Boolean),[texts]);
  const [result,setResult] = useState<{language:string; transcripts:Record<string,string>}>({language:'',transcripts:{}});
  useEffect(()=>{
    let active=true;
    if (!enabled || language==='zh') return;
    void import('../reading/transcription').then(async ({transcribePassage})=> {
      const transcripts:Record<string,string>={};
      for (let i=0;i<keys.length;i++) {
        if(!active)return;
        transcripts[keys[i]]=await transcribePassage(keys[i],language);
        // Allow navigation and playback to respond during long stories.
        if(i%8===0) {setResult({language,transcripts:{...transcripts}}); await new Promise(resolve=>setTimeout(resolve,0));}
      }
      if(active)setResult({language,transcripts});
    }).catch(()=>{if(active)setResult({language,transcripts:{}});});
    return ()=>{active=false;};
  },[keys,language,enabled]);
  return language==='zh' ? pinyin.transcripts : enabled && result.language===language ? result.transcripts : {};
}
