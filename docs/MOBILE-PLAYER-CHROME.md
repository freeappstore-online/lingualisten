# Mobile player and standard address strip (#66)

The mobile player hides the language/speed badges and uses 8 px vertical padding.
Previous, play/pause, next and stop controls retain their 44/48 px touch targets.
Per-language playback speeds remain in Settings; desktop badges remain visible.
The compact player applies below 1024 px, covering portrait and landscape phones;
it does not switch to the taller desktop panel at the reader's 640 px breakpoint.

LinguaListen restores the SDK Shell's standard address strip. An active installed
reader keeps it visible in both portrait and landscape, as requested for bottom
button clearance. Browser tabs have no SDK strip. Settings retains the SDK's
normal orientation behavior because its retained reader is hidden. This is the
existing FAS app/address strip, not Safari's URL toolbar.

The SDK measures the visible strip and exposes its actual height through
`--fas-status-bar-height` (platform #875, published SDK 0.22.30). The player consumes this inherited
contract directly; it has no duplicate footer observer. The strip owns the
bottom safe area when visible. When absent or hidden,
the player retains its own safe-area padding. Reading clearance includes the
same offset, preserving access to the final passage. Resize and orientation
changes update the measurement; the strip is never counted twice.
While the reader forces the strip visible, it also removes the Shell frame's
normal hidden-landscape-strip inset compensation to avoid reserving it twice.

Automated checks cover standalone/browser Shell rendering and the inherited
offset contract; SDK tests cover strip measurement and cleanup. CSS visibility and physical iPhone
gesture clearance require browser/device layout acceptance; unit tests do not
certify those behaviors.

The dependency is pinned to the published version. The existing app patch is
rebased to preserve its pinned header and editable numeric Settings fields;
it retains the SDK's shared footer measurement and merges both frame variables.
