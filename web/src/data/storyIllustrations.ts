export interface StoryIllustration { src: string; thumbnail: string; alt: string; width: number; height: number; credit: string; provenanceUrl: string }
const images: Record<string, StoryIllustration> = {
  "lion-mouse": {
    "src": "/stories/lion-mouse.webp",
    "thumbnail": "/stories/lion-mouse-thumb.webp",
    "alt": "A small mouse gnaws a rope to free an uninjured lion.",
    "width": 960,
    "height": 640,
    "credit": "AI-generated illustration · OpenAI image generation · 2026-12-18",
    "provenanceUrl": "https://github.com/freeappstore-online/lingualisten/blob/main/docs/STORY-ILLUSTRATIONS.md"
  },
  "fox-grapes": {
    "src": "/stories/fox-grapes.webp",
    "thumbnail": "/stories/fox-grapes-thumb.webp",
    "alt": "A fox looks up at dark grapes hanging beyond reach on a trellis.",
    "width": 960,
    "height": 640,
    "credit": "AI-generated illustration · OpenAI image generation · 2026-12-18",
    "provenanceUrl": "https://github.com/freeappstore-online/lingualisten/blob/main/docs/STORY-ILLUSTRATIONS.md"
  },
  "north-wind-sun": {
    "src": "/stories/north-wind-sun.webp",
    "thumbnail": "/stories/north-wind-sun-thumb.webp",
    "alt": "A traveler holds his cloak as the North Wind blows and the Sun shines.",
    "width": 960,
    "height": 640,
    "credit": "AI-generated illustration · OpenAI image generation · 2026-12-18",
    "provenanceUrl": "https://github.com/freeappstore-online/lingualisten/blob/main/docs/STORY-ILLUSTRATIONS.md"
  }
};
const works: Record<string, string> = {
  "aesop-the-lion-and-the-mouse-6913dde9": "lion-mouse",
  "aesop-the-fox-and-the-grapes-f5ee9a14": "fox-grapes",
  "classic-russian-tolstoy-en-fc5442dc": "fox-grapes",
  "aesop-the-north-wind-and-the-sun-220d9885": "north-wind-sun"
};
export const storyIllustration = (id: string): StoryIllustration | undefined => images[works[id]];
