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

SDK 0.22.18 separates activation from reload and silently resets a stalled attempt
after ten seconds. The checked-in pnpm patch adds the opt-in behavior and visible
send/timeout failure feedback, including a retry and close-all-app-windows recovery
instruction. The default SDK two-action behavior is unchanged. See app issue #15
and platform issue [#910](https://github.com/freeappstore-online/platform/issues/910).
Remove the patch when an upstream SDK release provides these tested behaviors;
upgrade the dependency and rerun the update and playback-guard regression tests.
Do not edit node_modules directly or introduce a second service-worker controller.

Production lifecycle verification used the actual generated Workbox worker with
two index revisions: an already controlled revision-one page discovered a waiting
revision-two worker, accepted it once, reloaded to revision two and retained an
activated controller. Unit tests additionally cover no update, another-tab
activation, duplicate signals, default two-step behavior, busy guards, send failure,
timeout, retry and unmount cleanup. Installed old versions retain their previous
“Activate update”, then “Reload app” flow for the one-time upgrade to this version.
