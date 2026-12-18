# Compact mobile reading (#54)

Mobile reader and library gutters are 8px. The reader no longer nests every
bilingual group inside another padded border: each text remains independently
tappable, with 6px inner padding and a 44px minimum hit area. Passage separation
and the decorative number gutter are also smaller. Story details use the same
outer gutter. Desktop spacing is retained at the existing `sm` breakpoint;
navigation, playback controls and safe-area handling are unchanged.

Chromium measurements on 2026-12-18 compared the live pre-change reader with
this build, using The Fox and the Grapes. Widths below are actual text content
widths after padding/borders, rather than nominal viewport widths.

| Viewport / text setting | Before | After |
| --- | ---: | ---: |
| 320px / Default | 216px | 270px |
| 390px / Default | 286px | 340px |
| 320px / Huge | 141px | 270px |
| 390px / Huge | 211px | 340px |
| 1280px / Default | 1176px | 1176px |
| 1280px / Huge | 1101px | 1101px |

All twelve before/after viewport cases had no horizontal overflow. The final
passage text remained clear of the bottom player at maximum scroll. Tappable
text remained at least 44px high. At 320px/Default the first bilingual passage
shrunk from 215px to 149px high; at Huge it shrunk from 756px to 329px without
changing any text or font size. Tests use reduced motion to measure settled
scroll geometry. These are browser layout checks, not physical-device testing.

Typecheck, 34 existing App/reader/library tests and the production build passed.
