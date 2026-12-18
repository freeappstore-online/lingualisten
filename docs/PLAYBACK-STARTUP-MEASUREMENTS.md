# Playback startup measurements

Measured in isolated Chromium contexts at390px on the same Mac/network. These
are comparative browser measurements, not physical iPhone timings.

| Red-Cap, Mandarin learning / English known | Ready after navigation | Recording fetches | Decodes |
| --- | ---: | ---: | ---: |
| Original sequential preparation, cold |57.561s|108|108|
| Four-download preparation, cold |18.512s|108|108|
| Persisted prepared audio, reload |1.687s|0|0|
| Preassembled standard track, cold |2.261s|0|0|

The complete output remains43,835,052bytes. The first implementation spent51.471s
in sequential recording request waits. Parallel fetch duration totals overlap;
their sum must not be interpreted as wall-clock time. The warm measurement used
the same persisted plan/version and created a new Blob URL from the stored WAV.
No playback occurred automatically and the reader did not overflow.

Sweet Porridge's original cold preparation took7.177s for14sequential recordings
and produced a7,341,362byte WAV;5.049s was spent waiting for recording responses.

Standard-track verification used a fresh context and the complete913.12second Red-Cap HTTPS M4A. Native playback began228ms after the Play request, with one media element and no WAV creation. All32 published tracks returned206 byte ranges and audio/mp4 MIME; total58,060,350bytes, largest9,816,466bytes. Compiler v2 normalizes24/48kHz inputs before adding the selected800ms pauses.
