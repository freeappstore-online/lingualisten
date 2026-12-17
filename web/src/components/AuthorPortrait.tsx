import type { AuthorProfile } from "../data/authors";
export function AuthorPortrait({
  author,
  full = false,
}: {
  author: AuthorProfile;
  full?: boolean;
}) {
  const portrait = author.portrait;
  if (!portrait)
    return (
      <span
        aria-hidden="true"
        className="grid size-16 shrink-0 place-items-center rounded-xl bg-accent-soft text-lg font-semibold text-accent"
      >
        {author.name
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")}
      </span>
    );
  return full ? (
    <figure className="max-w-xs">
      <img
        className="max-h-80 w-full rounded-xl object-contain bg-panel"
        src={portrait.src}
        alt={portrait.alt}
        width="400"
        height="500"
      />
      <figcaption className="mt-2 text-sm text-muted">
        {portrait.credit}{" "}
        <a
          className="underline"
          href={portrait.sourceUrl}
          target="_blank"
          rel="noreferrer"
        >
          Image source
        </a>{" "}
        ·{" "}
        <a
          className="underline"
          href={portrait.licenseUrl}
          target="_blank"
          rel="noreferrer"
        >
          {portrait.license}
        </a>
      </figcaption>
    </figure>
  ) : (
    <img
      className="size-16 shrink-0 rounded-xl object-cover"
      src={portrait.src}
      alt={portrait.alt}
      width="64"
      height="64"
      loading="lazy"
    />
  );
}
