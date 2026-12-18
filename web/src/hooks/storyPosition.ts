import { getPreference, setPreference } from '@freeappstore/sdk/persist';
export interface StoryPosition { index: number; chunk: number; half: 'learn' | 'known'; fraction: number; complete: boolean }
export function positionKey(story: string | undefined, plan: unknown): string | undefined {
  if (!story) return undefined;
  let hash = 2166136261;
  for (const c of JSON.stringify(plan)) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  let identity = 2166136261;
  for (const c of story) identity = Math.imul(identity ^ c.charCodeAt(0), 16777619);
  return `position-${(identity >>> 0).toString(16)}-${(hash >>> 0).toString(16)}`;
}
const valid = (v: unknown): v is StoryPosition => {
  const p = v as StoryPosition | null;
  return !!p && Number.isSafeInteger(p.index) && p.index >= 0 && Number.isSafeInteger(p.chunk) && p.chunk >= 0 && ['learn','known'].includes(p.half) && Number.isFinite(p.fraction) && p.fraction >= 0 && p.fraction <= 1 && typeof p.complete === 'boolean';
};
export function readPosition(key: string | undefined): StoryPosition | null {
  if (!key) return null;
  const result = getPreference('lingualisten', key, valid);
  return result.ok ? result.value ?? null : null;
}
export function savePosition(key: string | undefined, position: StoryPosition): void {
  if (key && valid(position)) setPreference('lingualisten', key, position, valid);
}
