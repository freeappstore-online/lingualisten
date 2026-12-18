# Preassembled standard story tracks (#57)

The 16 reviewed sample works have two standard continuous streams each: Mandarin
learning/English known and English learning/Mandarin known, alternating at0.85x
learning speed,1x known speed and800ms pauses. Custom combinations retain the
persistent device cache and complete-track preparation fallback.

Deployment setup builds32 compressed mono24kHz AAC tracks using existing accepted
recordings, not TTS. Source downloads are verified against versioned audio hashes.
FFmpeg atempo flushes its complete output, then appends pauses; it never trims
speech to a predicted length. Timelines use actual PCM frame counts. Final audio
uses faststart MP4 and content-hashed filenames for native HTTP/range playback.

The same shared preparedStoryKey binds exact recording URLs, row/chunk/role,
order, rates and pauses in browser and build. The browser validates the timeline
before selecting a stream. Old or unsupported plans use local preparation. An
unavailable index falls back; a stream never starts automatically.

Generated media stays out of Git and PWA precache. A subsequent build reuses the
previous deployment's matching public tracks only after verifying their full SHA.
The compiler revision invalidates this build cache when processing changes.
Hosting limits are25MiB per file/250MiB total;32 tracks stay within those limits.
Actual production MIME/range/startup checks belong to release verification.

The compiler revision `ffmpeg-atempo-v2-24k-first` normalizes every input to24kHz
before tempo processing and frame-counted silence. Older accepted Mandarin clips
can be48kHz; counting19200 pause frames before resampling would otherwise add400ms
instead of800ms. The deployment setup runs real FFmpeg regressions for both48kHz
and24kHz inputs: a one-second signal plus800ms pause produces43200 output frames
(1.8 seconds), with the signal ending intact. No speech is trimmed.
