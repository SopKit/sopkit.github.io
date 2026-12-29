import { describe, expect, test } from "bun:test";
import { MAX_PIXELS, PICTURE_SHAPES, pictureExtension, pictureUrl, readRefusal, sentPrompt } from "@/lib/image/pollinations";

describe("ai-image-generator", () => {
	test("every size is one the service returns unchanged", () => {
		for (const { width, height } of PICTURE_SHAPES) expect(width * height).toBeLessThanOrEqual(MAX_PIXELS);
	});
	test("the address holds the words, the size and the seed and nothing else", () => {
		const url = new URL(pictureUrl({ prompt: " a cat & a dog?\nin the sun ", style: "none", shape: "wide", seed: 7 }));
		expect(url.host).toBe("image.pollinations.ai");
		expect(decodeURIComponent(url.pathname)).toBe("/prompt/a cat & a dog? in the sun");
		expect(url.search).toBe("?width=1024&height=576&seed=7");
	});
	test("the style words go first", () => {
		expect(sentPrompt({ prompt: "a boat", style: "anime" })).toBe("anime style, a boat");
	});
	test("the free limit gives a waiting time", () => {
		const body = '{"status":402,"success":false,"error":{"code":"FREE_LIMIT","message":"Free limit reached: 1 image every 45 seconds per network. Retry after 14s, or get unlimited images"}}';
		expect(readRefusal(402, body, null).wait).toBe(14);
		expect(readRefusal(402, body, "9").wait).toBe(9);
		expect(readRefusal(429, "", null).wait).toBe(45);
		expect(readRefusal(500, "", null)).toMatchObject({ wait: 0 });
	});
	test("the file ending follows the type", () => {
		expect(pictureExtension("image/jpeg")).toBe("jpg");
		expect(pictureExtension("image/png")).toBe("png");
	});
});
