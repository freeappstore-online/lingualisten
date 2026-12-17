import { useState } from "react";
import { storyIllustration } from "../data/storyIllustrations";

/** Artwork is optional: a failed asset never obstructs reading or playback. */
export function StoryIllustration({ id, thumbnail = false }: { id: string; thumbnail?: boolean }) {
  const illustration = storyIllustration(id);
  const [failed, setFailed] = useState(false);
  if (!illustration || failed) return null;
  return <img src={thumbnail ? illustration.thumbnail : illustration.src}
    alt={thumbnail ? "" : illustration.alt}
    width={thumbnail ? 120 : illustration.width} height={thumbnail ? 80 : illustration.height}
    loading="lazy" decoding="async" onError={() => setFailed(true)}
    className={thumbnail ? "h-12 w-18 shrink-0 sm:h-16 sm:w-24 rounded-lg object-cover" : "mx-auto max-h-48 w-full rounded-xl object-contain"} />;
}
