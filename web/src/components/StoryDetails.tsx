import { TaleEditions } from "./TaleEditions";
import { storyIllustration } from "../data/storyIllustrations";
import type { TextTemplate } from "../data/texts";
import { SUPPORTED_LANGUAGES } from "../data/languages";
import { authorId, authorProfile, storyAuthorName } from "../data/authors";
import { catalogueMetadata } from "../data/catalogueMetadata";
import { AuthorPortrait } from "./AuthorPortrait";
import { workMetadata, readingEdition } from "../reading/workMetadata";
import { SourceCredits } from "./SourceCredits";
export function StoryDetails({
  template,
  learnLang,
  knownLang,
  onAuthor,
  onEdition,
}: {
  template: TextTemplate;
  learnLang: string;
  knownLang: string;
  onAuthor?: (id: string) => void;
  onEdition?: (id: string, language: string) => void;
}) {
  const illustration = storyIllustration(template.id);
  const author = authorProfile(storyAuthorName(template));
  const meta = catalogueMetadata(template);
  const work = workMetadata(template);
  const editionLanguages = [...new Set([learnLang, knownLang])].filter(code => template.translations[code]);
  const languages = Object.keys(template.translations).map(
    (code) =>
      SUPPORTED_LANGUAGES.find((l) => l.code === code)?.nativeName ?? code,
  );
  const text = template.translations[learnLang]?.join(" ") ?? "";
  const length =
    learnLang === "zh"
      ? Array.from(text.replace(/\s/g, "")).length
      : text.trim().split(/\s+/).filter(Boolean).length;
  return (
    <details
      className="mx-[8px] mb-[8px] min-w-0 rounded-xl border border-line bg-panel px-[8px] sm:mx-4 sm:mb-4 sm:px-4"
      open={false}
    >
      <summary className="min-h-[44px] cursor-pointer py-[8px] sm:min-h-11 sm:py-3 font-semibold">
        Story details
      </summary>
      <div className="flex min-w-0 flex-col gap-4 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <AuthorPortrait author={author} />
          <div className="min-w-0">
            <p className="text-sm text-muted">Author / credited tradition</p>
            {onAuthor ? (
              <button
                type="button"
                className="min-h-11 break-words text-left font-semibold text-accent underline"
                onClick={() => onAuthor(authorId(author.name))}
              >
                {author.name}
              </button>
            ) : (
              <a
                className="inline-block min-h-11 break-words py-2 font-semibold text-accent underline"
                href={`/authors/${author.id}`}
              >
                {author.name}
              </a>
            )}
          </div>
        </div>
        <section className="min-w-0 break-words" aria-label="Original work">
          <h3 className="mb-2 font-semibold">Original work</h3>
          <dl className="grid gap-3 text-sm">
            <div><dt className="font-semibold">Original language</dt><dd>{work.originalLanguage}</dd></div>
            <div><dt className="font-semibold">First published (individual work)</dt><dd>{work.firstPublished ?? "Not recorded in this catalogue"}</dd></div>
          </dl>
          {work.tradition && <p className="mt-2 text-sm">{work.tradition}</p>}
          {work.languageEvidence && <a className="inline-block min-h-11 py-2 text-sm underline" href={work.languageEvidence} target="_blank" rel="noreferrer">Original language evidence</a>}
          {work.dateEvidence && <a className="inline-block min-h-11 py-2 text-sm underline" href={work.dateEvidence} target="_blank" rel="noreferrer">First publication evidence</a>}
        </section>
        <section className="min-w-0 break-words" aria-label="Reading editions">
          <h3 className="mb-2 font-semibold">Reading editions</h3>
          {editionLanguages.map(code => {
            const edition = readingEdition(template, code);
            return <div key={code} className="mb-3 min-w-0">
              <h4 className="font-semibold">{edition.language}{code === learnLang ? " · Current reading" : " · Comparison"}</h4>
              <dl className="mt-2 grid gap-2 text-sm">
                <div><dt className="font-semibold">Edition</dt><dd>{edition.label}</dd></div>
                <div><dt className="font-semibold">Edition year</dt><dd>{edition.year ?? "Not recorded"}</dd></div>
                <div><dt className="font-semibold">Translator</dt><dd>{edition.translator}</dd></div>
                <div><dt className="font-semibold">Editor</dt><dd>{edition.editor}</dd></div>
              </dl>
              {edition.generated && <p className="mt-2 text-sm">AI-generated translation. Review status is recorded in the credit below.</p>}
              {edition.note && <p className="mt-2 text-sm">{edition.note}</p>}
              {edition.sourceUrl ? <a className="inline-block min-h-11 py-2 text-sm underline" href={edition.sourceUrl} target="_blank" rel="noreferrer">{edition.language} source / edition record</a> : <p className="text-sm">Source: Not recorded</p>}
            </div>;
          })}
        </section>
        <dl className="grid min-w-0 gap-3 text-sm">
          <div>
            <dt className="font-semibold">Available languages</dt>
            <dd className="break-words">{languages.join(" · ")}</dd>
          </div>
          <div>
            <dt className="font-semibold">Length</dt>
            <dd>
              {length} {learnLang === "zh" ? "characters" : "words"} ·{" "}
              {template.translations[learnLang]?.length ?? 0} passages
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Country / cultural origin</dt>
            <dd>{meta.origin?.label ?? "Not recorded"}</dd>
          </div>
          <div>
            <dt className="font-semibold">Labels</dt>
            <dd>{meta.labels.join(" · ") || "Not recorded"}</dd>
          </div>
        </dl>
        {illustration && <p className="text-sm text-muted">Story image: {illustration.credit}. <a className="inline-block min-h-11 py-3 underline" href={illustration.provenanceUrl} target="_blank" rel="noreferrer">Image provenance</a></p>}
        {author.portrait && (
          <p className="text-sm text-muted">
            Author image: {author.portrait.credit}{" "}
            <a
              className="underline"
              href={author.portrait.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              Source
            </a>{" "}
            ·{" "}
            <a
              className="underline"
              href={author.portrait.licenseUrl}
              target="_blank"
              rel="noreferrer"
            >
              {author.portrait.license}
            </a>
          </p>
        )}
        {onEdition && <TaleEditions templateId={template.id} language={learnLang} knownLanguage={knownLang} onSelect={onEdition} />}
        <SourceCredits
          template={template}
          learnLang={learnLang}
          knownLang={knownLang}
        />
      </div>
    </details>
  );
}
