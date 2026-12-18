# Update activation recovery

Tracked by app #60 and platform #1071. The reported iPhone Settings failure said
“The update did not start.” That error means the previous runtime did not observe
activation within ten seconds; it does not establish why that phone stalled.

SDK 0.22.28 fixes reproduced lifecycle failures: completion events missed during
suspension, a worker already activated when the request begins, and waiting-worker
replacement. It reads actual worker state, performs two bounded retries of the
same accepted request and keeps the worker message alive through `event.waitUntil`.
The worker change also understands the exact message sent by already-installed
older clients. Registration uses `updateViaCache: 'none'` for future worker checks.

Activation stays explicit in Settings. Busy playback blocks activation and is
checked again before reload. An accepted successful update reloads the requesting
tab once. Other windows, a timeout or an unsolicited late completion do not cause
an automatic reload. Genuine failures retain a retry action. No recovery clears
preferences, positions, recordings or caches, or unregisters the worker.

An old page that has already lost its worker reference/events cannot be patched
retroactively by the new client runtime. A manual page reload may still be needed
for that particular old-page state. Do not present closing all app windows or
clearing data as the routine update flow.

Automated unit tests and deployed Chromium/WebKit acceptance are separate from
physical iPhone verification. Record exact deployment and browser outcomes in app
#60; keep physical-device acceptance visible rather than treating emulation as an
iPhone test.
