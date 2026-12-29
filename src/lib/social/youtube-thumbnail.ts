/** The sizes that YouTube makes for each video. The largest is missing for many old or small videos. */
export const THUMBNAILS = [
	{ key: "maxresdefault", name: "Largest" },
	{ key: "sddefault", name: "Standard" },
	{ key: "hqdefault", name: "High" },
	{ key: "mqdefault", name: "Medium" },
];

const ID = /^[\w-]{11}$/;

/** The 11-character ID in a link, or an empty text. */
export function readVideoId(input: string): string {
	const text = input.trim();
	if (ID.test(text)) return text;
	let url: URL;
	try {
		url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
	} catch {
		return "";
	}
	const host = url.hostname.toLowerCase().replace(/^(?:www|m|music)\./, "");
	const pieces = url.pathname.split("/").filter(Boolean);
	let id = "";
	if (host === "youtu.be") id = pieces[0] ?? "";
	else if (host === "youtube.com" || host === "youtube-nocookie.com") id = /^(?:shorts|live|embed|v|e)$/.test(pieces[0] ?? "") ? (pieces[1] ?? "") : (url.searchParams.get("v") ?? "");
	return ID.test(id) ? id : "";
}
