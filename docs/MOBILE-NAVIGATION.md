# Mobile navigation audit

The owner's preference in #34 keeps Shell navigation at the top on every screen
size. The primary top navigation includes All, My favourites, History and Authors;
Local translations is optional under Settings. Phones use four direct icon links,
not a hamburger menu, and do not switch to bottom tabs. Desktop links retain their
visible labels. Reader titles and Back
remain in the topbar, while only the reader's transport stays fixed at the bottom.
Verification covered 12 Chromium/WebKit mobile scenarios at 320/390px portrait
and 844px landscape, normal/Huge text: top-menu links, reader title bounds,
bottom transport, search typing/reload, Settings return and favicon loading.
These are browser checks, not physical-device certification.

Issue #42 replaced the default responsive Shell menu with the app's supported
`renderNav` slot for library/author routes. Each link has an SVG icon, a full
accessible name, a title, a 44px minimum touch target and an active-page state.
Modified clicks retain ordinary link behavior. Reader routes continue to use
their Back/title navbar; Settings retains its own controls.

Focused headless Chromium checks at 320px and 1280px verified direct link
visibility, navigation to Favourites/Authors, active state, Settings return,
reader title, no hamburger or bottom navigation, no sideways overflow and
transport anchored to the bottom. At 320px the four links are 44×44px at
x=8/54/100/146, y=2. Their gaps are fixed at 2 CSS pixels so Huge text does
not enlarge the gaps and wrap the remaining header controls. The follow-up
`web/scripts/verify-library-navbar.mjs` reserves a scrollbar gutter: a 320px
viewport then has a 305px header. All four links, the 44px language control and
Settings must share one row, retain a 49px header and leave Filters clickable.
Checks passed at 320/390/1280px, normal and Huge text. These are browser checks,
not physical iPhone certification.

Author profiles reuse the Authors slot as a contextual Back to authors arrow.
They do not add a seventh header control. The compact regression also covers
Robert Frost's profile at every size/text setting, including opening a work,
returning from its reader, returning to Authors and using the author search.
The existing App regression verifies that country/search selections survive
this return. All twelve library/profile geometry and interaction cases pass.

The reader now uses Shell's supported `renderNav` slot for its Back control and
current reading-edition title (#33). The title stays in the existing pinned
navbar, truncates on narrow screens with its full text available to accessibility
and the title tooltip, and follows edition/language changes. The duplicate visible
title below the navbar is removed; the page retains its hidden h1, author,
favourite and Story details. The title component loads with the catalogue rather
than adding the catalogue to the initial app bundle. Settings keeps its own
header and returning restores the reader title.

Issue #33 validation exercised 32 focused reader cases in Chromium and WebKit:
long English and localized Russian titles, 320/390/844/1280px widths, normal and
Huge text, and Settings return. The navbar remained 49px tall, titles stayed
within it, controls retained 44px targets and no reader overflow appeared. The
broader existing harness also exposed a separate WebKit 320px/Huge Settings-page
overflow; this reader change does not alter that Settings layout.

Issue18 reports the top navigation moving in an iPhone Home Screen PWA.
Ordinary desktop Chromium and Playwright WebKit document scrolling did not
reproduce iOS elastic scrolling: the original sticky header stayed at top0.
Those browser checks do not establish physical iPhone standalone behavior.

The app now opts into a viewport-pinned header through a checked-in SDK patch,
instead of overriding SDK classes or replacing the frame. The SDK default stays
document-sticky. `pinnedHeader` fixes the existing topbar to the viewport and
reserves its height before the content; document scrolling, app route position
storage and the existing update notice remain in place. The top safe area is
owned once by the header. `--fas-header-height` is49px plus that safe-area inset;
the frame's top padding and Library/Authors sticky toolbars use the same height.

A separate, reproducible frame defect was fixed: Back and Close controls used
rem-sized44px utilities that grew to77px at Huge text, making the header82px.
They now use44CSS-pixel targets, keeping the header49px at zero top inset while
reading text still enlarges. Reduced Motion now disables animated document and
automatic reader scrolling.
The reader's own fixed playback bar reserves the left and right safe areas as
well as the bottom inset, keeping controls clear of the notch in landscape.

The patch is tracked upstream at
[platform1061](https://github.com/freeappstore-online/platform/issues/1061).
Remove the local Shell patch after adopting an upstream equivalent and rerun
the scrolling regression. Preserve the independent PWA activation patch
tracked by platform910 during that dependency upgrade.

## Verification

The browser harness exercised64 Chromium/WebKit combinations: Library,
Authors (all authors loaded), Settings and a long reader;320×640,390×844,
844×390 touch landscape and1280×800; normal and Huge text. At the end of
each long page the header remained fixed at top0 and49px high, its controls
remained tappable, no sideways overflow appeared, and Settings return retained
the route. These are standalone-mode browser emulations, not physical installs.
Real iPhone Home Screen elastic overscroll, browser chrome and keyboard behavior
remain unverified by this desktop test. Nonzero safe-area wiring is present;
the installed browser's CDP did not support synthetic safe-area emulation.

Run after building and starting preview:

```sh
PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node web/scripts/verify-mobile-header.mjs
```

Omit `PLAYWRIGHT_MODULE` when `@playwright/test` is available to Node. Set
`BASE_URL` to check a deployed build. The script owns disposable browser contexts.
