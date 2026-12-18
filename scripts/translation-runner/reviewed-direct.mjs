import { createHash } from 'node:crypto';
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
/** A reviewed rendition can supersede historical segmentation without rerunning MT. */
export function reviewedDirectMatches(text, record) {
  const source = text?.translations?.en, target = text?.translations?.zh;
  return !!record && Array.isArray(source) && Array.isArray(target) &&
    /model-reviewed/iu.test(record.provenance?.reviewStatus ?? '') &&
    JSON.stringify(source) === JSON.stringify(record.sourcePassages) &&
    digest(source) === record.sourceSha256 && digest(target) === record.targetSha256;
}
