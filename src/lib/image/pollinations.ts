/**
 * Requests to image.pollinations.ai, the outside service behind the AI image tool.
 * Checked on 30 December 2026 without an account: one picture every 45 seconds for each network,
 * at most 589,824 pixels, a small logo in the corner and the "sana" model whatever model is asked for.
 */

export const SERVICE_HOST = "image.pollinations.ai";
export const WAIT_SECONDS = 45;
export const MAX_PIXELS = 589_824;

export const PICTURE_SHAPES = [
	{ value: "square", label: "Square, 768 by 768", width: 768, height: 768 },
	{ value: "landscape", label: "Landscape 4:3, 880 by 660", width: 880, height: 660 },
	{ value: "portrait", label: "Portrait 3:4, 660 by 880", width: 660, height: 880 },
	{ value: "wide", label: "Wide 16:9, 1024 by 576", width: 1024, height: 576 },
	{ value: "tall", label: "Tall 9:16, 576 by 1024", width: 576, height: 1024 },
] as const;
export type PictureShape = (typeof PICTURE_SHAPES)[number]["value"];

export const PICTURE_STYLES = [
	{ value: "none", label: "None, use my words only", words: "" },
	{ value: "photo", label: "Photo", words: "photorealistic, detailed photograph" },
	{ value: "illustration", label: "Digital illustration", words: "digital art, illustration" },
	{ value: "oil", label: "Oil painting", words: "oil painting, visible brushstrokes, canvas texture" },
	{ value: "watercolour", label: "Watercolour", words: "watercolor painting, soft colors" },
	{ value: "cartoon", label: "Cartoon", words: "cartoon style, bright flat colors" },
	{ value: "anime", label: "Anime", words: "anime style" },
	{ value: "pencil", label: "Pencil sketch", words: "pencil sketch, black and white" },
] as const;
export type PictureStyle = (typeof PICTURE_STYLES)[number]["value"];

export interface PictureRequest {
	prompt: string;
	style: PictureStyle;
	shape: PictureShape;
	seed: number;
}

/** What is sent, word for word. */
export function sentPrompt({ prompt, style }: Pick<PictureRequest, "prompt" | "style">): string {
	const words = PICTURE_STYLES.find((s) => s.value === style)?.words ?? "";
	return [words, prompt.trim().replace(/\s+/g, " ")].filter(Boolean).join(", ");
}

export function pictureUrl(request: PictureRequest): string {
	const { width, height } = PICTURE_SHAPES.find((s) => s.value === request.shape) ?? PICTURE_SHAPES[0];
	return `https://${SERVICE_HOST}/prompt/${encodeURIComponent(sentPrompt(request))}?width=${width}&height=${height}&seed=${request.seed}`;
}

export interface Refusal {
	message: string;
	/** Seconds to wait before trying again; 0 when waiting does not help. */
	wait: number;
}

/** Turn a refused request into a sentence for the visitor. */
export function readRefusal(status: number, body: string, retryAfter: string | null): Refusal {
	const seconds = Number(retryAfter) || Number(/Retry after (\d+)s/i.exec(body)?.[1]) || 0;
	if (/FREE_LIMIT/.test(body) || status === 429) {
		const wait = seconds || WAIT_SECONDS;
		return { message: `Pollinations allows one free picture every ${WAIT_SECONDS} seconds for each network. Try again in ${wait} seconds.`, wait };
	}
	if (status === 401 || status === 402 || status === 403) return { message: `Pollinations refused the request (${status}). It may now ask for an account, or it may not allow this subject.`, wait: 0 };
	if (status === 400 || status === 414) return { message: "Pollinations could not use this description. Make it shorter or say it in other words.", wait: 0 };
	return { message: `Pollinations could not make the picture (${status}). The service may be busy. Try again in a minute.`, wait: 0 };
}

export function pictureExtension(type: string): string {
	return type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
}
