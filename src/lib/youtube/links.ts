/**
 * Reads the YouTube addresses people paste and writes time, embed and subscribe links.
 *
 * Embedded player parameters: https://developers.google.com/youtube/player_parameters
 * Handle rules: https://support.google.com/youtube/answer/11585688
 */

export interface VideoReference {
	id: string;
	/** Seconds found in the address (t=, start= or #t=), or null. */
	start: number | null;
	playlist: string | null;
}

const VIDEO_ID = /^[\w-]{11}$/;
const YOUTUBE_HOST = /(?:^|\.)(?:youtube\.com|youtube-nocookie\.com|youtu\.be)$/i;

/** Seconds from 90, 90s, 1m30s, 1h2m3s, 1:30 or 1:02:03. Null when it is none of these. */
export function parseTime(value: string): number | null {
	const text = value.trim().toLowerCase().replace(/\s+/g, "");
	if (/^\d{1,6}$/.test(text)) return Number(text);
	const colons = /^(?:(\d{1,3}):)?(\d{1,3}):(\d{2})$/.exec(text);
	if (colons) {
		const [, hours, minutes, seconds] = colons;
		if (Number(seconds) > 59 || (hours !== undefined && Number(minutes) > 59)) return null;
		return Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds);
	}
	const units = /^(?:(\d{1,3})h)?(?:(\d{1,5})m)?(?:(\d{1,6})s?)?$/.exec(text);
	if (!text || !units || (units[1] === undefined && units[2] === undefined && units[3] === undefined)) return null;
	return Number(units[1] ?? 0) * 3600 + Number(units[2] ?? 0) * 60 + Number(units[3] ?? 0);
}

/** 90 becomes 1:30 and 3723 becomes 1:02:03, the way YouTube writes a time. */
export function formatTime(seconds: number): string {
	const total = Math.max(0, Math.floor(seconds));
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const rest = String(total % 60).padStart(2, "0");
	return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}

function toUrl(value: string): URL | null {
	const text = value.trim();
	// A pasted embed code holds the address in its src.
	const source = /\bsrc=["']([^"']+)["']/i.exec(text)?.[1] ?? text;
	const address = /^https?:\/\//i.test(source) ? source : source.startsWith("//") ? `https:${source}` : `https://${source}`;
	try {
		const url = new URL(address.replace(/&amp;/g, "&"));
		return YOUTUBE_HOST.test(url.hostname) ? url : null;
	} catch {
		return null;
	}
}

/** The video in a watch, share, Shorts, live or embed address, in an embed code, or an ID on its own. */
export function parseVideo(value: string): VideoReference | null {
	const text = value.trim();
	if (VIDEO_ID.test(text)) return { id: text, start: null, playlist: null };
	const url = toUrl(text);
	if (!url) return null;
	const parts = url.pathname.split("/").filter(Boolean);
	const id = /youtu\.be$/i.test(url.hostname)
		? parts[0]
		: (url.searchParams.get("v") ?? (/^(?:shorts|live|embed|v|e)$/i.test(parts[0] ?? "") ? parts[1] : undefined));
	if (!id || !VIDEO_ID.test(id)) return null;
	const time = url.searchParams.get("t") ?? url.searchParams.get("start") ?? /[#&]t=([^&]+)/.exec(url.hash)?.[1];
	return { id, start: time ? parseTime(time) : null, playlist: url.searchParams.get("list") };
}

export interface TimeLinks {
	short: string;
	full: string;
	/** Typed into a comment or description, YouTube turns this into a link by itself. */
	written: string;
	embed: string;
}

export function timeLinks(id: string, seconds: number, end: number | null = null): TimeLinks {
	return {
		short: `https://youtu.be/${id}${seconds > 0 ? `?t=${seconds}` : ""}`,
		full: `https://www.youtube.com/watch?v=${id}${seconds > 0 ? `&t=${seconds}s` : ""}`,
		written: formatTime(seconds),
		embed: embedAddress({ id, start: seconds, end, playlist: null, privacy: true, controls: true, loop: false, autoplay: false, captions: false }),
	};
}

export interface EmbedOptions {
	id: string;
	start: number;
	end: number | null;
	playlist: string | null;
	privacy: boolean;
	controls: boolean;
	loop: boolean;
	autoplay: boolean;
	captions: boolean;
}

export function embedAddress(options: EmbedOptions): string {
	const query = new URLSearchParams();
	if (options.start > 0) query.set("start", String(options.start));
	if (options.end !== null && options.end > options.start) query.set("end", String(options.end));
	if (!options.controls) query.set("controls", "0");
	if (options.captions) query.set("cc_load_policy", "1");
	// Browsers only start a video by themselves when it is silent.
	if (options.autoplay) {
		query.set("autoplay", "1");
		query.set("mute", "1");
	}
	if (options.playlist) query.set("list", options.playlist);
	if (options.loop) {
		query.set("loop", "1");
		// The player repeats one video only when it is also named as its own playlist.
		if (!options.playlist) query.set("playlist", options.id);
	}
	const text = query.toString();
	return `https://www.${options.privacy ? "youtube-nocookie" : "youtube"}.com/embed/${options.id}${text ? `?${text}` : ""}`;
}

const escapeAttribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export interface EmbedLayout {
	/** Fills the column it stands in, instead of a fixed size. */
	responsive: boolean;
	width: number;
	height: number;
	title: string;
}

/** The referrerpolicy matters: without a referrer YouTube shows error 153 (support.google.com/youtube/answer/171780). */
export function embedCode(address: string, { responsive, width, height, title }: EmbedLayout): string {
	const size = responsive ? `style="width:100%;aspect-ratio:${width}/${height};border:0"` : `width="${width}" height="${height}" style="border:0"`;
	return `<iframe ${size} src="${escapeAttribute(address)}" title="${escapeAttribute(title.trim() || "YouTube video")}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}

export type ChannelResult = { url: string; kind: "handle" | "id" | "old address"; guessed: boolean } | { error: string };

const HANDLE = /^[\p{L}\p{M}\p{N}_.\-·]{1,30}$/u;

function decode(value: string): string {
	try {
		return decodeURIComponent(value);
	} catch {
		return value;
	}
}

/** The channel address behind a handle, a channel ID or a pasted link. */
export function parseChannel(value: string): ChannelResult {
	const text = value.trim();
	if (!text) return { error: "Type a handle such as @YourChannel, or paste the address of the channel." };
	const looksLikeAddress = /\/|^www\.|youtube\.com|youtu\.be/i.test(text) && !text.startsWith("@");
	if (looksLikeAddress) {
		const url = toUrl(text);
		if (!url) return { error: "This is not a YouTube address. Open your channel and copy the address from the browser." };
		const [first = "", second = ""] = url.pathname.split("/").filter(Boolean).map(decode);
		if (parseVideo(text)) return { error: "This is a video. Open the channel page under the video and copy that address." };
		if (first.startsWith("@") && HANDLE.test(first.slice(1))) return { url: `https://www.youtube.com/${first}`, kind: "handle", guessed: false };
		if (first === "channel" && /^UC[\w-]{22}$/.test(second)) return { url: `https://www.youtube.com/channel/${second}`, kind: "id", guessed: false };
		if ((first === "c" || first === "user") && second) return { url: `https://www.youtube.com/${first}/${encodeURIComponent(second)}`, kind: "old address", guessed: false };
		if (first && !second && !/^(?:watch|playlist|feed|results|shorts|live|embed|channel|c|user|studio)$/i.test(first)) {
			return { url: `https://www.youtube.com/${encodeURIComponent(first)}`, kind: "old address", guessed: false };
		}
		return { error: "This address does not lead to a channel. Open your channel and copy its address." };
	}
	if (/^UC[\w-]{22}$/.test(text)) return { url: `https://www.youtube.com/channel/${text}`, kind: "id", guessed: false };
	const handle = text.replace(/^@/, "");
	if (/\s/.test(handle)) return { error: "A handle has no spaces. It is the name with @ in front, shown under the channel name." };
	if (!HANDLE.test(handle)) return { error: "A handle has only letters, numbers, dots, hyphens and underscores, and at most 30 of them." };
	return { url: `https://www.youtube.com/@${handle}`, kind: "handle", guessed: !text.startsWith("@") };
}

export const subscribeLink = (channelUrl: string) => `${channelUrl}?sub_confirmation=1`;
