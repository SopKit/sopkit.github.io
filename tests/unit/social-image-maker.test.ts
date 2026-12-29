import { describe, expect, test } from "bun:test";
import {
	CENTRED,
	EDITORS,
	type Guide,
	layoutText,
	type Measure,
	moveOnCanvas,
	placeOnCanvas,
	placeText,
	type Rect,
	SOCIAL_SIZES,
	socialSize,
	wrapText,
} from "@/lib/image/social-sizes";

/** Every character is half as wide as the font is tall. */
const measure: Measure = (text, size) => text.length * size * 0.5;

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const contains = (outer: Rect, inner: Rect) =>
	inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.width <= outer.x + outer.width && inner.y + inner.height <= outer.y + outer.height;

describe("published sizes", () => {
	// Read on the platforms' own help pages on 30 December 2026; URLs are in social-sizes.ts.
	const published: [string, number, number][] = [
		["youtube-thumbnail", 3840, 2160],
		["youtube-shorts-thumbnail", 2160, 3840],
		["youtube-banner", 2560, 1440],
		["linkedin-banner", 1584, 396],
		["linkedin-page-cover", 1512, 256],
		["linkedin-link", 1200, 627],
		["x-header", 1500, 500],
		["open-graph", 1200, 630],
		["profile-400", 400, 400],
		["facebook-cover", 851, 315],
		["pinterest-pin", 1000, 1500],
	];
	test.each(published)("%s is %d by %d", (id, width, height) => {
		expect(socialSize(id)).toMatchObject({ width, height });
	});

	test("Instagram posts stay between 1.91:1 and 3:4 at 1080 px wide", () => {
		for (const size of SOCIAL_SIZES.filter(({ label }) => label.startsWith("Instagram post"))) {
			expect(size.width).toBe(1080);
			expect(size.height).toBeGreaterThanOrEqual(566);
			expect(size.height).toBeLessThanOrEqual(1440);
		}
	});

	test("X posts stay between 2:1 and 3:4, LinkedIn posts between 3:1 and 4:5", () => {
		for (const { id, width, height } of SOCIAL_SIZES) {
			if (["x-post", "x-square", "x-tall"].includes(id)) {
				expect(width / height).toBeLessThanOrEqual(2);
				expect(width / height).toBeGreaterThanOrEqual(0.75);
			}
			if (["linkedin-link", "linkedin-square", "linkedin-portrait"].includes(id)) {
				expect(width / height).toBeLessThanOrEqual(3);
				expect(width / height).toBeGreaterThanOrEqual(0.8);
			}
		}
	});

	test("the YouTube banner area is 1235 x 338 at 2048 x 1152, in the middle", () => {
		const { guides, width, height } = socialSize("youtube-banner");
		const area = guides[0];
		expect(area.width / width).toBeCloseTo(1235 / 2048, 3);
		expect(area.height / height).toBeCloseTo(338 / 1152, 3);
		expect(area.x + area.width / 2).toBe(width / 2);
		expect(area.y + area.height / 2).toBe(height / 2);
	});

	test("the story guides cover 14% at the top and 20% at the bottom", () => {
		const [top, bottom] = socialSize("instagram-story").guides;
		expect(top.height / 1920).toBeCloseTo(0.14, 3);
		expect(bottom.height / 1920).toBeCloseTo(0.2, 3);
		expect(bottom.y + bottom.height).toBe(1920);
	});
});

describe("text area", () => {
	const guideBox = (guide: Guide): Rect => guide;
	test("lies on the canvas, inside safe areas and clear of covered ones", () => {
		for (const size of SOCIAL_SIZES) {
			expect(contains({ x: 0, y: 0, width: size.width, height: size.height }, size.box)).toBe(true);
			for (const guide of size.guides) {
				if (guide.kind === "covered") expect(overlaps(guideBox(guide), size.box)).toBe(false);
				else if (guide.shape === "rect") expect(contains(guide, size.box)).toBe(true);
			}
		}
	});

	test("the starting text of every page fits every size it offers", () => {
		for (const setup of Object.values(EDITORS)) {
			for (const id of setup.sizes) {
				const size = socialSize(id);
				const layout = layoutText(setup.headline, setup.subtitle, size.box, measure, 1, size.textShare);
				expect(layout.fits).toBe(true);
				for (const line of placeText(layout, size.box, setup.side, setup.level)) {
					expect(line.y - line.size / 2).toBeGreaterThanOrEqual(size.box.y - 1);
					expect(line.y + line.size / 2).toBeLessThanOrEqual(size.box.y + size.box.height + 1);
				}
			}
		}
	});

	test("long text shrinks until it fits, and enlarging it past that is reported", () => {
		const box = { x: 0, y: 0, width: 1000, height: 300 };
		const text = "A headline that is far too long for this space and has to become smaller to stay inside it ".repeat(3);
		const layout = layoutText(text, "", box, measure);
		expect(layout.fits).toBe(true);
		expect(layout.headlineSize).toBeLessThan(126);
		expect(layoutText(text, "", box, measure, 1.6).fits).toBe(false);
	});

	test("one short word stops at 13% of the width", () => {
		expect(layoutText("Hi", "", { x: 0, y: 0, width: 1000, height: 1000 }, measure).headlineSize).toBe(130);
	});
});

describe("wrapText", () => {
	const width = (text: string) => text.length;
	test("breaks between words and keeps typed line breaks", () => {
		expect(wrapText("one two three", 7, width)).toEqual(["one two", "three"]);
		expect(wrapText("one\ntwo", 20, width)).toEqual(["one", "two"]);
	});
	test("breaks Chinese and Japanese text without spaces", () => {
		expect(wrapText("今日は良い天気です", 4, width)).toEqual(["今日は良", "い天気で", "す"]);
	});
	test("a word that is too long stays whole", () => {
		expect(wrapText("a extraordinarily b", 5, width)).toEqual(["a", "extraordinarily", "b"]);
	});
});

describe("photo placing", () => {
	const photo = { width: 1600, height: 1200 };
	const square = { width: 1080, height: 1080 };

	test("fill crops the sides of a 4:3 photo evenly on a square", () => {
		// 1080 / 1200 = 0.9, so the photo is 1440 wide and 180 px fall off each side.
		expect(placeOnCanvas(photo, square, CENTRED)).toEqual({ x: -180, y: 0, width: 1440, height: 1080, scale: 0.9 });
	});
	test("whole photo leaves 135 px above and below", () => {
		expect(placeOnCanvas(photo, square, { ...CENTRED, fit: "contain" })).toMatchObject({ x: 0, y: 135, width: 1080, height: 810 });
	});
	test("dragging moves the photo by that many pixels and stops at its edge", () => {
		const moved = moveOnCanvas(photo, square, CENTRED, 100, 50);
		expect(placeOnCanvas(photo, square, moved).x).toBeCloseTo(-80, 6);
		expect(placeOnCanvas(photo, square, moved).y).toBe(0);
		expect(placeOnCanvas(photo, square, moveOnCanvas(photo, square, CENTRED, 5000, 0)).x).toBeCloseTo(0, 6);
		expect(placeOnCanvas(photo, square, moveOnCanvas(photo, square, CENTRED, -5000, 0)).x).toBeCloseTo(-360, 6);
	});
});

describe("headline lines", () => {
	test("are balanced, so no single word is left on the last line", () => {
		// At 130 px one character is 65 px wide, so 15 characters fit in 1000 px.
		const { headline } = layoutText("Fix it in five minutes", "", { x: 0, y: 0, width: 1000, height: 1000 }, measure);
		expect(headline).toEqual(["Fix it in", "five minutes"]);
	});
});
