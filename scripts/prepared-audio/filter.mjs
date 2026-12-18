export const PREBUILT_COMPILER = "ffmpeg-atempo-v2-24k-first";
/** Pause frame counts are always expressed at the normalized output sample rate. */
export function componentFilter(rate, pauseMs) {
	if (
		!Number.isFinite(rate) ||
		rate < 0.5 ||
		rate > 2 ||
		!Number.isFinite(pauseMs) ||
		pauseMs < 0
	)
		throw Error("Invalid playback settings");
	return (
		"aresample=24000," +
		(rate === 1 ? "" : `atempo=${rate},`) +
		`apad=pad_len=${Math.round(pauseMs * 24)}`
	);
}
