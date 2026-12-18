# First Play readiness (#29)

The primary Play button could start the foreground passage sequence while a
complete continuous recording was still loading. Completion of preparation did
not promote that active session. Locking an iPhone then could leave the user in
the foreground-dependent path despite every recording being available.

Public readers now wait for manifest coverage to resolve. When all recordings
are present, the existing Play button shows only a spinner until the continuous
track is ready. Readiness never autoplays: a fresh Play gesture starts native
media, preserving Safari's gesture requirement. Missing recordings or a failed
preparation retain the existing passage/device fallback. Pause and Resume remain
available for an existing session. No reader instructions or warnings were added.

A deferred-readiness integration regression fails on the previous implementation
and passes after the fix. It checks initial loading, complete preparation,
preparation failure fallback, no autoplay, and a fresh click selecting the native
Blob without starting device speech. Existing missing/preparing/failed fallback
regressions remain passing. All247 tests and typecheck passed; production build
passed. This does not certify physical iPhone browser/PWA screen locking.
