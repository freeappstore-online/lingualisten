import { useState } from "react";
import { TEXT_TEMPLATES } from "../data/texts";
import { useStoryCollections } from "../hooks/useStoryCollections";

export function StoryFavouriteButton({
  templateId,
  title,
}: {
  templateId: string;
  title?: string;
}) {
  const { favourites, toggleFavourite, error } = useStoryCollections();
  const [attempted, setAttempted] = useState(false);
  const saved = favourites.includes(templateId);
  const storyTitle =
    title ??
    TEXT_TEMPLATES.find((story) => story.id === templateId)?.title ??
    "story";
  return (
    <span className="flex shrink-0 flex-col items-center">
      <button
        type="button"
        aria-label={`${saved ? "Remove from favourites" : "Add to favourites"}: ${storyTitle}`}
        aria-pressed={saved}
        onClick={() => {
          setAttempted(true);
          toggleFavourite(templateId);
        }}
        className="grid size-11 shrink-0 place-items-center rounded-full text-accent hover:bg-accent-soft"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
        </svg>
      </button>
      {attempted && error && (
        <span role="alert" className="max-w-44 text-sm text-danger">
          {error}
        </span>
      )}
    </span>
  );
}
