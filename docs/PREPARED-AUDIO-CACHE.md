# Reusable custom audio (#56)

On-device preparation now starts up to four distinct recording downloads together,
then decodes in source order. Existing complete-file byte/duration budgets remain;
errors or cancellation never expose a partial playable track.

Prepared WAVs and their complete timelines persist in CacheStorage. The identity is
SHA-256 over a versioned exact segment plan: recording URL/version, speed, pause,
source index, chunk and language role. Any changed source or playback setting gets
a different entry. Word metadata is independent and does not invalidate audio.

A hit validates the stored WAV size/rate/duration and source timeline, refreshes its
LRU position, and creates a fresh object URL. Revoking an old reader URL cannot
invalidate another reader's reuse. An unchanged revisit performs no download,
decoding or tempo processing. Up to four tracks and192MiB are retained; writes are
serialized and evict only this cache's oldest tracks. Unavailable storage, quota
failures or corrupt entries fall back to complete normal preparation. No technical
status copy is added to the reader. Public recordings only use this path; private
local translations retain their existing foreground behavior.

Targeted tests cover persisted reuse, source/settings/order invalidation, LRU,
quota fallback, four-request concurrency and cancellation. Root owns deployed
cold/warm browser measurement and preassembled standard-track integration.
