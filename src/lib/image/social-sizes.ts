/**
 * @file src/lib/image/social-sizes.ts
 * @description Canvas sizes, visible areas and upload limits for the social
 * image tools, and the layout math that keeps text inside the visible area.
 * Pure; tested in tests/unit/social-image-maker.test.ts.
 *
 * Sizes and limits were read on 30 December 2026 on the platforms' own pages:
 *   Instagram  help.instagram.com/1631821640426723 (posts), /1038071743007909 (reel cover)
 *              facebook.com/business/ads-guide/update/carousel/instagram-story (story areas)
 *   X          help.x.com/en/managing-your-account/common-issues-when-uploading-profile-photo
 *              help.x.com/en/using-x/posting-gifs-and-pictures
 *   LinkedIn   linkedin.com/help/linkedin/answer/a568217, a549049, a527229, a563309, a521928
 *   YouTube    support.google.com/youtube/answer/72431 and /10456525
 *   Facebook   developers.facebook.com/docs/sharing/webmasters/images, facebook.com/help/125379114252045
 *   Pinterest  help.pinterest.com/en/business/article/pinterest-product-specs
 * No platform publishes the exact area under a profile photo; those guides are
 * drawn generously and called approximate on the page.
 */

import type { PhotoSize } from "./circle-crop";

export interface Rect {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface Guide extends Rect {
	/** "safe" is an area that stays visible, "covered" one that may be hidden. */
	kind: "safe" | "covered";
	shape: "rect" | "circle";
	label: string;
}

export interface SocialSize {
	id: string;
	/** Shown in the size menu and used in the file name. */
	label: string;
	width: number;
	height: number;
	/** Text is laid out inside this area. */
	box: Rect;
	guides: Guide[];
	/** Largest upload the platform accepts, with the words that say so. */
	limit: { bytes: number; who: string } | null;
	note: string;
	/** Largest automatic headline, as a share of the box width. */
	textShare?: number;
}

const MB = 1024 * 1024;

/** The canvas without an even margin on every side. */
const inset = (width: number, height: number, share = 0.075): Rect => {
	const margin = Math.round(Math.min(width, height) * share);
	return { x: margin, y: margin, width: width - margin * 2, height: height - margin * 2 };
};

const covered = (label: string, x: number, y: number, width: number, height: number): Guide => ({
	kind: "covered",
	shape: "rect",
	label,
	x,
	y,
	width,
	height,
});
const safe = (label: string, x: number, y: number, width: number, height: number): Guide => ({
	kind: "safe",
	shape: "rect",
	label,
	x,
	y,
	width,
	height,
});

const plain = (
	id: string,
	label: string,
	width: number,
	height: number,
	limit: SocialSize["limit"],
	note: string,
	guides: Guide[] = [],
	box: Rect = inset(width, height),
	textShare?: number,
): SocialSize => ({ id, label, width, height, box, guides, limit, note, textShare });

const X_LIMIT = { bytes: 5 * MB, who: "X accepts pictures up to 5 MB" };
const LINKEDIN_POST_LIMIT = { bytes: 5 * MB, who: "LinkedIn accepts post pictures up to 5 MB" };
const INSTAGRAM_NOTE = "Instagram keeps posts up to 1080 px wide and any shape from 1.91:1 to 3:4. Other shapes are cropped.";
const X_POST_NOTE = "X shows a single picture in full when its shape is between 2:1 and 3:4.";
const LINKEDIN_POST_NOTE = "LinkedIn takes post pictures from 3:1 to 4:5 and suggests 1080 px width. Taller pictures are cropped.";

export const SOCIAL_SIZES: readonly SocialSize[] = [
	plain("instagram-square", "Instagram post, square 1:1", 1080, 1080, null, INSTAGRAM_NOTE),
	plain("instagram-portrait", "Instagram post, portrait 4:5", 1080, 1350, null, INSTAGRAM_NOTE),
	plain("instagram-tall", "Instagram post, tall 3:4", 1080, 1440, null, INSTAGRAM_NOTE),
	plain("instagram-landscape", "Instagram post, landscape 1.91:1", 1080, 566, null, INSTAGRAM_NOTE),
	plain(
		"instagram-story",
		"Instagram story",
		1080,
		1920,
		null,
		"Meta tells story advertisers to keep about 14% at the top and 20% at the bottom free of text and logos.",
		[
			covered("Profile name and progress bar", 0, 0, 1080, 269),
			covered("Reply field and buttons", 0, 1536, 1080, 384),
		],
		{ x: 81, y: 300, width: 918, height: 1206 },
	),
	plain(
		"instagram-reel-cover",
		"Instagram reel cover",
		1080,
		1920,
		null,
		"Instagram's help page names 420 × 654 for a reel cover, a little shorter than 9:16. The dashed area is inside both shapes.",
		[safe("Inside both cover shapes", 0, 119, 1080, 1682)],
		{ x: 81, y: 330, width: 918, height: 1260 },
	),
	plain("x-post", "X post, landscape 16:9", 1600, 900, X_LIMIT, X_POST_NOTE),
	plain("x-square", "X post, square 1:1", 1200, 1200, X_LIMIT, X_POST_NOTE),
	plain("x-tall", "X post, tall 3:4", 1200, 1600, X_LIMIT, X_POST_NOTE),
	plain(
		"x-header",
		"X header",
		1500,
		500,
		null,
		"X warns that about 60 px at the top and bottom can be cut off. The circle marks roughly where the profile photo sits.",
		[
			covered("May be cut off", 0, 0, 1500, 60),
			covered("May be cut off", 0, 440, 1500, 60),
			{ kind: "covered", shape: "circle", label: "Profile photo, approximate", x: 40, y: 287, width: 356, height: 356 },
		],
		{ x: 440, y: 80, width: 980, height: 340 },
	),
	plain(
		"linkedin-link",
		"LinkedIn link picture 1.91:1",
		1200,
		627,
		LINKEDIN_POST_LIMIT,
		"The size LinkedIn gives for the picture of a shared link, and a good landscape post.",
	),
	plain("linkedin-square", "LinkedIn post, square 1:1", 1080, 1080, LINKEDIN_POST_LIMIT, LINKEDIN_POST_NOTE),
	plain("linkedin-portrait", "LinkedIn post, portrait 4:5", 1080, 1350, LINKEDIN_POST_LIMIT, LINKEDIN_POST_NOTE),
	plain(
		"linkedin-banner",
		"LinkedIn profile banner",
		1584,
		396,
		{ bytes: 8 * MB, who: "LinkedIn accepts banners up to 8 MB" },
		"Your profile photo covers part of the lower left. How much depends on the screen, so the marked corner is a generous estimate.",
		[covered("Profile photo, approximate", 0, 132, 568, 264)],
		{ x: 620, y: 40, width: 900, height: 316 },
	),
	plain(
		"linkedin-page-cover",
		"LinkedIn company page cover",
		1512,
		256,
		{ bytes: 3 * MB, who: "LinkedIn accepts page pictures up to 3 MB" },
		"LinkedIn may trim the edges of a page cover and asks you to keep details out of the lower right corner.",
		[covered("Keep free, as LinkedIn asks", 1212, 156, 300, 100)],
		{ x: 340, y: 26, width: 840, height: 204 },
	),
	plain(
		"youtube-thumbnail",
		"YouTube thumbnail, 4K",
		3840,
		2160,
		{ bytes: 50 * MB, who: "YouTube accepts thumbnails up to 50 MB" },
		"YouTube's help page now asks for 3840 × 2160 and a width of at least 640 px.",
		[covered("Video length label, approximate", 3300, 1900, 540, 260)],
		{ x: 200, y: 180, width: 3440, height: 1700 },
	),
	plain(
		"youtube-thumbnail-hd",
		"YouTube thumbnail, 720p",
		1280,
		720,
		{ bytes: 50 * MB, who: "YouTube accepts thumbnails up to 50 MB" },
		"Same shape at the older 1280 × 720 size. Still above YouTube's 640 px minimum width.",
		[covered("Video length label, approximate", 1100, 633, 180, 87)],
		{ x: 67, y: 60, width: 1146, height: 567 },
	),
	plain(
		"youtube-shorts-thumbnail",
		"YouTube Shorts thumbnail",
		2160,
		3840,
		{ bytes: 50 * MB, who: "YouTube accepts thumbnails up to 50 MB" },
		"YouTube asks for 2160 × 3840 for Shorts.",
	),
	plain(
		"youtube-banner",
		"YouTube channel banner",
		2560,
		1440,
		{ bytes: 6 * MB, who: "YouTube accepts banners up to 6 MB" },
		"Only the middle 1544 × 422 px is visible on every device. A television shows the whole picture.",
		// 1235 × 338 on YouTube's 2048 × 1152 minimum, scaled by 1.25 to 2560 × 1440.
		[safe("Visible on every device", 508, 509, 1544, 422)],
		{ x: 538, y: 529, width: 1484, height: 382 },
	),
	plain(
		"open-graph",
		"Link preview (Open Graph)",
		1200,
		630,
		{ bytes: 5 * MB, who: "LinkedIn reads og:image files up to 5 MB, Facebook up to 8 MB" },
		"Facebook recommends 1200 × 630 or larger at about 1.91:1. LinkedIn asks for at least 1200 × 627.",
	),
	plain(
		"facebook-cover",
		"Facebook page cover",
		851,
		315,
		null,
		"Facebook says the left side is partly covered by the profile picture and that the cover is cropped to fit different screens.",
		[covered("Profile picture side, approximate", 0, 145, 250, 170)],
		{ x: 280, y: 35, width: 530, height: 245 },
	),
	plain(
		"pinterest-pin",
		"Pinterest pin 2:3",
		1000,
		1500,
		{ bytes: 20 * MB, who: "Pinterest accepts pictures up to 20 MB on the web" },
		"Pinterest recommends 2:3, or 1000 × 1500 px, for ads. Longer pins may be cut off in the feed.",
	),
	plain(
		"profile-800",
		"Profile picture, large",
		800,
		800,
		null,
		"Large enough for LinkedIn, which needs at least 400 × 400, and X, which recommends 400 × 400.",
		[{ kind: "safe", shape: "circle", label: "What a round frame shows", x: 0, y: 0, width: 800, height: 800 }],
		undefined,
		0.5,
	),
	plain(
		"profile-400",
		"Profile picture, small",
		400,
		400,
		{ bytes: 2 * MB, who: "X accepts profile photos up to 2 MB" },
		"The size X recommends and the smallest LinkedIn accepts.",
		[{ kind: "safe", shape: "circle", label: "What a round frame shows", x: 0, y: 0, width: 400, height: 400 }],
		undefined,
		0.5,
	),
];

export function socialSize(id: string): SocialSize {
	const found = SOCIAL_SIZES.find((size) => size.id === id);
	if (!found) throw new Error(`Unknown size ${id}`);
	return found;
}

/* ------------------------------ text layout ------------------------------ */

/** Width of `text` at `size` px; `weight` is the CSS font weight. */
export type Measure = (text: string, size: number, weight: number) => number;

export const HEADLINE_WEIGHT = 800;
export const SUBTITLE_WEIGHT = 500;
const HEADLINE_LINE = 1.12;
const SUBTITLE_SCALE = 0.42;
const SUBTITLE_LINE = 1.3;
const GAP = 0.3;
const MIN_HEADLINE = 8;

/** Scripts written without spaces may break after any character. */
const TOKENS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+|[^\S\n]+/gu;

export function wrapText(text: string, maxWidth: number, width: (text: string) => number): string[] {
	const lines: string[] = [];
	for (const paragraph of text.split("\n")) {
		let line = "";
		for (const token of paragraph.match(TOKENS) ?? []) {
			if (line && token.trim() && width((line + token).trimEnd()) > maxWidth) {
				lines.push(line.trimEnd());
				line = token;
			} else {
				line = line || token.trim() ? line + token : line;
			}
		}
		lines.push(line.trimEnd());
	}
	return lines;
}

export interface TextLayout {
	headlineSize: number;
	subtitleSize: number;
	headline: string[];
	subtitle: string[];
	width: number;
	height: number;
	/** False when the text at this size is larger than the visible area. */
	fits: boolean;
}

/** Same number of lines, but as even as possible, so no word is left alone on the last one. */
function balanceLines(text: string, maxWidth: number, width: (text: string) => number): string[] {
	const lines = wrapText(text, maxWidth, width);
	if (lines.length < 2) return lines;
	let low = maxWidth / 3;
	let high = maxWidth;
	for (let step = 0; step < 10; step++) {
		const middle = (low + high) / 2;
		const isSame = wrapText(text, middle, width).length === lines.length;
		if (isSame) high = middle;
		else low = middle;
	}
	return wrapText(text, high, width);
}

function layoutAt(size: number, headline: string, subtitle: string, box: Rect, measure: Measure, wrap = wrapText): TextLayout {
	const subtitleSize = size * SUBTITLE_SCALE;
	const headWidth = (text: string) => measure(text, size, HEADLINE_WEIGHT);
	const subWidth = (text: string) => measure(text, subtitleSize, SUBTITLE_WEIGHT);
	const headLines = headline.trim() ? wrap(headline.trim(), box.width, headWidth) : [];
	const subLines = subtitle.trim() ? wrapText(subtitle.trim(), box.width, subWidth) : [];
	const width = Math.max(0, ...headLines.map(headWidth), ...subLines.map(subWidth));
	const height =
		headLines.length * size * HEADLINE_LINE +
		(headLines.length && subLines.length ? size * GAP : 0) +
		subLines.length * subtitleSize * SUBTITLE_LINE;
	return {
		headlineSize: size,
		subtitleSize,
		headline: headLines,
		subtitle: subLines,
		width,
		height,
		fits: width <= box.width + 0.5 && height <= box.height + 0.5,
	};
}

/**
 * The largest text that fits the visible area, times the visitor's `scale`.
 * Short text stops growing at `share` of the area's width, so one word does
 * not fill the picture.
 */
export function layoutText(headline: string, subtitle: string, box: Rect, measure: Measure, scale = 1, share = 0.13): TextLayout {
	let low = MIN_HEADLINE;
	let high = Math.max(MIN_HEADLINE, Math.min(box.width * share, box.height * Math.max(0.42, share)));
	if (!layoutAt(high, headline, subtitle, box, measure).fits) {
		for (let step = 0; step < 24; step++) {
			const middle = (low + high) / 2;
			if (layoutAt(middle, headline, subtitle, box, measure).fits) low = middle;
			else high = middle;
		}
		high = low;
	}
	return layoutAt(Math.max(MIN_HEADLINE, high * scale), headline, subtitle, box, measure, balanceLines);
}

export type Side = "left" | "center" | "right";
export type Level = "top" | "middle" | "bottom";

export interface PlacedLine {
	text: string;
	x: number;
	/** Middle of the line. */
	y: number;
	size: number;
	weight: number;
}

/** Turns a layout into lines with positions. Text that is too tall grows from its anchor. */
export function placeText(layout: TextLayout, box: Rect, side: Side, level: Level): PlacedLine[] {
	const x = side === "left" ? box.x : side === "right" ? box.x + box.width : box.x + box.width / 2;
	const free = box.height - layout.height;
	let y = box.y + (level === "top" ? 0 : level === "bottom" ? free : free / 2);
	const lines: PlacedLine[] = [];
	const push = (text: string, size: number, weight: number, step: number) => {
		lines.push({ text, x, y: y + step / 2, size, weight });
		y += step;
	};
	for (const text of layout.headline) push(text, layout.headlineSize, HEADLINE_WEIGHT, layout.headlineSize * HEADLINE_LINE);
	if (layout.headline.length && layout.subtitle.length) y += layout.headlineSize * GAP;
	for (const text of layout.subtitle) push(text, layout.subtitleSize, SUBTITLE_WEIGHT, layout.subtitleSize * SUBTITLE_LINE);
	return lines;
}

/* ----------------------------- photo placing ----------------------------- */

export interface PhotoView {
	/** "cover" fills the canvas and crops; "contain" shows the whole photo. */
	fit: "cover" | "contain";
	/** 1 is the plain fit. */
	zoom: number;
	/** 0 to 1: which part of the photo is kept, or where it sits when there is room. */
	x: number;
	y: number;
}

export const CENTRED: PhotoView = { fit: "cover", zoom: 1, x: 0.5, y: 0.5 };
export const MAX_PHOTO_ZOOM = 4;

export interface PlacedPhoto extends Rect {
	/** Canvas pixels per photo pixel; above 1 the photo is enlarged. */
	scale: number;
}

export function placeOnCanvas(photo: PhotoSize, canvas: PhotoSize, view: PhotoView): PlacedPhoto {
	const fit = view.fit === "cover" ? Math.max : Math.min;
	const scale = fit(canvas.width / photo.width, canvas.height / photo.height) * view.zoom;
	const width = photo.width * scale;
	const height = photo.height * scale;
	return { x: (canvas.width - width) * view.x, y: (canvas.height - height) * view.y, width, height, scale };
}

const unit = (value: number): number => Math.min(1, Math.max(0, value));

/** Moves the photo by (dx, dy) canvas pixels, never past its own edge. */
export function moveOnCanvas(photo: PhotoSize, canvas: PhotoSize, view: PhotoView, dx: number, dy: number): PhotoView {
	const at = placeOnCanvas(photo, canvas, view);
	const roomX = canvas.width - at.width;
	const roomY = canvas.height - at.height;
	return {
		...view,
		x: Math.abs(roomX) < 0.5 ? view.x : unit((at.x + dx) / roomX),
		y: Math.abs(roomY) < 0.5 ? view.y : unit((at.y + dy) / roomY),
	};
}

/* ------------------------------- the pages ------------------------------- */

export interface EditorSetup {
	/** design: photo, text and colors. resize: a photo only. avatar: a photo or initials. */
	mode: "design" | "resize" | "avatar";
	sizes: string[];
	headline: string;
	subtitle: string;
	side: Side;
	level: Level;
	outline?: boolean;
}

const design = (sizes: string[], headline: string, subtitle: string, side: Side = "left", level: Level = "middle"): EditorSetup => ({
	mode: "design",
	sizes,
	headline,
	subtitle,
	side,
	level,
});
const isAvatar = (id: string) => id.startsWith("profile-");
const EVERY_SIZE = SOCIAL_SIZES.map((size) => size.id).filter((id) => !isAvatar(id));

export const EDITORS: Readonly<Record<string, EditorSetup>> = {
	"social-image-maker": design(EVERY_SIZE, "Say one thing clearly", "Details, a date or your web address"),
	"social-image-resizer": { mode: "resize", sizes: EVERY_SIZE, headline: "", subtitle: "", side: "center", level: "middle" },
	"instagram-post-image": design(
		["instagram-portrait", "instagram-square", "instagram-tall", "instagram-landscape"],
		"Three things I would do again",
		"Swipe for the list",
	),
	"instagram-story-image": design(["instagram-story", "instagram-reel-cover"], "New this week", "Tap the link to see it", "center"),
	"x-post-image": design(["x-post", "x-square", "x-tall"], "The short version, in one picture", "yoursite.com"),
	"x-header-image": design(["x-header"], "What you post about", "yoursite.com"),
	"linkedin-post-image": design(
		["linkedin-portrait", "linkedin-square", "linkedin-link"],
		"What changed, and why it matters",
		"Your name · Your company",
	),
	"linkedin-banner-image": design(["linkedin-banner", "linkedin-page-cover"], "What you help people do", "Role · City · yoursite.com"),
	"youtube-thumbnail-image": {
		...design(["youtube-thumbnail", "youtube-thumbnail-hd", "youtube-shorts-thumbnail"], "Fix it in 5 minutes", ""),
		outline: true,
	},
	"youtube-banner-image": design(["youtube-banner"], "Your channel name", "New videos every Friday", "center"),
	"og-image-maker": design(["open-graph"], "The title of your page", "yoursite.com"),
	"profile-picture-maker": {
		mode: "avatar",
		sizes: SOCIAL_SIZES.map((size) => size.id).filter(isAvatar),
		headline: "AB",
		subtitle: "",
		side: "center",
		level: "middle",
	},
};
