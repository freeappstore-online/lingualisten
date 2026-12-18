import { useEffect, useRef, useState } from 'react';
import { useSetting } from '@freeappstore/sdk/ui';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { useReadingTypography } from '../hooks/useReadingTypography';
function SizeInput({label,value,onCommit}:{label:string;value:number;onCommit:(value:number)=>void}) {
  const [draft,setDraft]=useState(String(value));
  const focused=useRef(false);
  useEffect(()=>{if(!focused.current)setDraft(String(value));},[value]);
  return <input aria-label={label} type="number" min={12} max={40} step={1} value={draft} className="min-h-[44px] w-[76px] shrink-0 rounded-lg border border-line bg-paper px-2 text-[16px] text-ink" onFocus={()=>{focused.current=true;}} onChange={event=>setDraft(event.currentTarget.value)} onBlur={()=>{focused.current=false;const next=Number(draft);if(draft.trim() && Number.isFinite(next) && next>=12 && next<=40)onCommit(next);else setDraft(String(value));}} onKeyDown={event=>{if(event.key==='Enter')event.currentTarget.blur();}} />;
}
function LanguageSizes({ language, learning }: { language: string; learning: boolean }) {
  const sizes = useReadingTypography(language);
  const name = SUPPORTED_LANGUAGES.find(item => item.code === language)?.nativeName ?? language;
  return <fieldset className="flex min-w-0 flex-col gap-3"><legend className="mb-2 font-medium">{name}</legend>
    {(['text','transcription'] as const).filter(kind => kind === 'text' || learning).map(kind => <label key={kind} className="flex min-w-0 items-center justify-between gap-3 text-sm">
      {kind === 'text' ? 'Text size' : 'Transcription size'}
      <SizeInput label={`${name} ${kind} size`} value={sizes[kind]} onCommit={kind === 'text' ? sizes.setText : sizes.setTranscription} />
    </label>)}
  </fieldset>;
}
export function ReadingTypographySettings() {
  const [learn] = useSetting<string>('learnLang');
  const [known] = useSetting<string>('knownLang');
  return <details className="mb-4 rounded-xl border border-line bg-panel px-4"><summary className="min-h-[44px] cursor-pointer py-3 font-semibold">Reading text sizes</summary><div className="flex flex-col gap-5 pb-4">{[...new Set([learn,known])].map(language => <LanguageSizes key={language} language={language} learning={language === learn} />)}</div></details>;
}
