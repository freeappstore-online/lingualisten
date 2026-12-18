# PWA integration

Requires @freeappstore/sdk >=0.16.39 and vite-plugin-pwa ^1.0.0.
In web/vite.config.ts import pwaOptions from ./fas-pwa-config
and use VitePWA(pwaOptions({ /* your existing options */ })).
Import ./fas-capabilities/pwa from web/src/main.tsx.
The recipe disables PWA initialization in Vite development; use build + preview to verify installation/offline behavior.
Register pwa.addBusyGuard callbacks for dirty forms, recordings and transfers.
Keep the public manifest, icons and app-specific denylist. Review custom runtimeCaching:
never cache authenticated responses; the shared defaults cache only build assets.
Keep page zoom enabled; restrict gestures only on a canvas element.
See https://github.com/freeappstore-online/platform/blob/main/docs/pwa-lifecycle.md

## Accepted updates

LinguaListen opts into `reloadOnActivate` using its single SDK controller. Accepting
an update sends SKIP_WAITING, waits for worker activation/controller handoff, then
reloads this tab once. An update activated by another tab does not trigger a reload.
Playing or paused playback registers a busy guard: stop playback before updating.
The guard is checked again before reload; if work starts during activation, the
normal “Reload app” action remains available.

SDK 0.22.28 reconciles actual worker state on resume and during activation,
retries the same accepted request twice, and follows a replacement waiting worker.
It reports genuine timeout/send failures without scheduling a surprise late reload.
The generated worker keeps legacy SKIP_WAITING messages alive with event.waitUntil,
so older installed clients benefit from the new worker too. Registration bypasses
HTTP cache for worker updates. User preferences, story position and recordings are
preserved; recovery never unregisters the worker or clears app storage.

The remaining pnpm patch supplies pinned-header and numeric-input behavior only;
activation is provided by the published SDK. Do not introduce a second controller.
See app #60 and platform #1071 for regression and deployment evidence. Automated
browser acceptance does not establish physical iPhone recovery or locked playback.
