# Mobile player and standard address strip (#66)

The mobile player hides the language/speed badges and uses 8 px vertical padding.
Previous, play/pause, next and stop controls retain their 44/48 px touch targets.
Per-language playback speeds remain in Settings; desktop badges remain visible.

LinguaListen restores the SDK Shell's standard address strip. The SDK shows it
in installed app windows and hides it in browser tabs and on touch devices in
landscape. This is the existing FAS app/address strip, not Safari's URL toolbar.

The player measures the visible strip's actual height and sits directly above
it. The strip owns the bottom safe area when visible. When absent or hidden,
the player retains its own safe-area padding. Reading clearance includes the
same offset, preserving access to the final passage. Resize and orientation
changes update the measurement; the strip is never counted twice.

Automated checks cover standalone/browser Shell rendering, strip insertion and
removal, dynamic height changes and cleanup. CSS visibility and physical iPhone
gesture clearance require browser/device layout acceptance; unit tests do not
certify those behaviors.
