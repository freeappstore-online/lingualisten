# Keep the current section visible (#58)

Each newly active passage/language section aligns its beginning eight pixels below
current shell header height. Tall sections align at their beginning rather than
being centered or left near the bottom. Reduced-motion preferences are preserved.
Paused previous/next selections also move to the selected section. Word events,
pausing and resuming the same section do not keep resetting manual reading position.

A short final section cannot reach the top with normal footer padding alone. The
reader adds only the missing tail space when that section needs it, resetting it
for the next alignment; ordinary paragraph spacing stays compact.

Two targeted regressions, typecheck and production build pass. Isolated headless
Chromium verifies320/390px, Default/Huge, both text/guide sizes40px, actual language
half transitions and paused passage navigation. Section beginnings measure56.6–57.4px
below a49px navbar, even with sections1114–1314px tall. No horizontal overflow.
Narration is stubbed for this layout check, not an audible-quality/phone-lock claim.
The local full suite encountered existing5s timeouts under concurrent unrelated
Vitest load; root's deployment CI remains the final full-suite check.
