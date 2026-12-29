/** Which video files this browser can write. Asked of MediaRecorder, never guessed from the name of the browser. */

export type Container = "WebM" | "MP4";

export interface VideoFormat {
	container: Container;
	/** What the file holds, for people: "H.264 picture, Opus sound". */
	holds: string;
}

type Can = (type: string) => boolean;

const supported: Can = (type) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type);

/** Recorder types to try, best first. */
export function recorderTypes(container: Container, sound: boolean, can: Can = supported): string[] {
	if (container === "WebM") return ["vp9", "vp8"].map((picture) => `video/webm;codecs=${picture}${sound ? ",opus" : ""}`).concat("video/webm").filter(can);
	// Without a named codec some browsers put VP9 into an MP4 file, which most players and editors refuse.
	const named = ["avc1", "avc1.42E028"].flatMap((picture) => (sound ? [`${picture},mp4a.40.2`, `${picture},opus`] : [picture])).map((codecs) => `video/mp4;codecs=${codecs}`);
	return (isChromiumRecorder(can) ? named : [...named, "video/mp4"]).filter(can);
}

/** The formats to offer, WebM first. Empty when the browser cannot record video at all. */
export function writableFormats(can: Can = supported): VideoFormat[] {
	return (["WebM", "MP4"] as const).flatMap((container) => {
		const type = recorderTypes(container, true, can)[0];
		if (!type) return [];
		const picture = /vp9/.test(type) ? "VP9" : /vp8/.test(type) ? "VP8" : container === "MP4" ? "H.264" : "VP8 or VP9";
		return [{ container, holds: `${picture} picture, ${/opus/.test(type) || container === "WebM" ? "Opus" : "AAC"} sound` }];
	});
}

/** One line for the page, such as "This browser can save WebM (…) and MP4 (…)." */
export function formatsNote(formats: VideoFormat[]): string {
	if (!formats.length) return "This browser cannot record video on a web page. Use a current version of Chrome, Edge, Firefox or Safari.";
	return `This browser can save ${formats.map(({ container, holds }) => `${container} (${holds})`).join(" and ")}.${formats.some(({ container }) => container === "MP4") ? "" : " It cannot save MP4."}`;
}

/** Only Chromium puts VP9 into MP4 files, which tells its recorder from the others. */
export const isChromiumRecorder = (can: Can = supported): boolean => can("video/mp4;codecs=vp9");

/**
 * Seconds to hold the sound of a live recording back. Chromium starts the sound encoder later than the picture, and its
 * MP4 writer lets both begin at 0, so the sound would play that much too early. Measured with a test signal.
 */
export const soundDelay = (mimeType: string, can: Can = supported): number => (mimeType.startsWith("video/mp4") && isChromiumRecorder(can) ? 0.05 : 0);

/** File ending that matches what is really inside. */
export function videoExtension(mimeType: string): string {
	return mimeType.startsWith("video/mp4") ? "mp4" : mimeType.startsWith("video/x-matroska") ? "mkv" : "webm";
}
