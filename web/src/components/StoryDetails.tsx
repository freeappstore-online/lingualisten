import type { TextTemplate } from "../data/texts";
import { SUPPORTED_LANGUAGES } from "../data/languages";
import { authorId, authorProfile, storyAuthorName } from "../data/authors";
import { catalogueMetadata } from "../data/catalogueMetadata";
import { AuthorPortrait } from "./AuthorPortrait";
import { SourceCredits } from "./SourceCredits";
export function StoryDetails({
  template,
  learnLang,
  knownLang,
  onAuthor,
}: {
  template: TextTemplate;
  learnLang: string;
  knownLang: string;
  onAuthor?: (id: string) => void;
}) {
  const author = authorProfile(storyAuthorName(template));
  const meta = catalogueMetadata(template);
  const publication = template.publication;
  const editionLabel =
    publication?.editionLabel ??
    (template.id === "road-not-taken"
      ? "Mountain Interval"
      : (template.source?.name ?? "Not recorded"));
  const editionYear =
    publication?.editionYear ??
    (template.id === "road-not-taken" ? 1916 : undefined);
  const languages = Object.keys(template.translations).map(
    (code) =>
      SUPPORTED_LANGUAGES.find((l) => l.code === code)?.nativeName ?? code,
  );
  const text = template.translations[learnLang]?.join(" ") ?? "";
  const length =
    learnLang === "zh"
      ? Array.from(text.replace(/\s/g, "")).length
      : text.trim().split(/\s+/).filter(Boolean).length;
  const translators = [
    ...new Set(
      Object.values(template.translationCredits ?? {})
        .map((c) => c.translator)
        .filter(Boolean),
    ),
  ];
  if (
    template.translations.en &&
    template.source?.name.includes("George Fyler Townsend") &&
    !translators.includes("George Fyler Townsend")
  )
    translators.push("George Fyler Townsend");
  const englishOriginal = /^classic-(saki|wilde)-/.test(template.id);
  return (
    <details
      className="mx-4 mb-4 min-w-0 rounded-xl border border-line bg-panel px-4"
      open={false}
    >
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">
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
        <dl className="grid min-w-0 gap-3 text-sm">
          <div>
            <dt className="font-semibold">First published</dt>
            <dd>
              {publication?.firstPublished ?? "Not recorded in this catalogue"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Source edition</dt>
            <dd>
              {editionLabel}
              {editionYear && !editionLabel.includes(String(editionYear))
                ? ` · ${editionYear}`
                : ""}
            </dd>
          </div>
          {publication?.sourceUrl && (
            <div>
              <dt className="font-semibold">Publication evidence</dt>
              <dd>
                <a
                  className="underline"
                  href={publication.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Source edition record
                </a>
              </dd>
            </div>
          )}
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
          <div>
            <dt className="font-semibold">Translator credits</dt>
            <dd>
              {translators.join(" · ") ||
                (englishOriginal
                  ? "English original (no translator)"
                  : "Not recorded; see each language source below")}
            </dd>
          </div>
        </dl>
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
        <SourceCredits
          template={template}
          learnLang={learnLang}
          knownLang={knownLang}
        />
      </div>
    </details>
  );
}
