import type { TextTemplate } from './texts';

export interface CatalogueOrigin {
  id: string;
  label: string;
  kind: 'country' | 'culture' | 'region';
  basis: string;
  sourceUrl: string;
}

export interface CatalogueMetadata {
  author: string;
  labels: string[];
  origin?: CatalogueOrigin;
}

/** Editorial annotations stay separate from reproducible source imports and narration input. */
export function catalogueMetadata(text: TextTemplate): CatalogueMetadata {
  const aesop = text.id.startsWith('aesop-') || text.id === 'tortoise-hare';
  const author = aesop ? 'Aesop' : text.author;
  const labels: string[] = [];
  let origin: CatalogueOrigin | undefined;

  if (aesop) {
    labels.push('Classics', 'Folklore');
    origin = {
      id: 'greek-tradition',
      label: 'Greek tradition (ancient)',
      kind: 'culture',
      basis:
        'Aesopic Greek fable tradition, as classified by the source collection; not a claim about a modern country or each tale\'s earliest invention.',
      sourceUrl: 'https://www.gutenberg.org/ebooks/21',
    };
  }

  if (text.id.startsWith('asp-')) labels.push('African Storybook');

  if (/poem|poetry/i.test(text.category)) labels.push('Poetry');
  if (text.category === 'fable') labels.push('Fable');
  if (text.category === 'proverb') labels.push('Proverbs');
  if (text.category === 'story') labels.push('Story');

  return { author, labels, origin };
}
