import { describe, expect, test } from "bun:test";
import { buildMidjourney, type MidjourneyOptions } from "../../src/lib/ai/image-prompt";

const base: MidjourneyOptions = { subject: "a red fox in snow", modifiers: [], version: "9", ratio: "16:9", stylize: 100, chaos: 0, weird: 0, quality: "1", tile: "", raw: false, hd: false, thinking: false, draft: false, exclude: "", discord: false };
const make = (options: Partial<MidjourneyOptions>) => buildMidjourney({ ...base, ...options });

describe("Midjourney prompt", () => {
	test("parameters come last and defaults are left out", () => {
		expect(make({ modifiers: ["watercolour", "soft light"] }).prompt).toBe("a red fox in snow, watercolour, soft light --ar 16:9 --v 9");
		expect(make({ raw: true, stylize: 250, chaos: 10, weird: 50, discord: true }).prompt).toBe("/imagine prompt: a red fox in snow --ar 16:9 --raw --stylize 250 --chaos 10 --weird 50 --v 9");
	});
	test("each version gets only what it accepts", () => {
		const all = { quality: "2", hd: true, thinking: true, draft: true, tile: "--tile x" } as const;
		expect(make({ ...all, version: "7" }).prompt).toBe("a red fox in snow --ar 16:9 --q 2 --tile --draft --v 7");
		expect(make({ ...all, version: "8.2" }).prompt).toBe("a red fox in snow --ar 16:9 --tile --hd --v 8.2");
		expect(make({ ...all, version: "9" }).prompt).toBe("a red fox in snow --ar 16:9 --tile x --hd --thinking --draft --v 9");
		expect(make({ version: "niji 8" }).prompt).toBe("a red fox in snow --ar 16:9 --niji 8");
	});
	test("aspect ratio limits", () => {
		expect(make({ ratio: "14:1" }).prompt).toContain("--ar 14:1");
		expect(() => make({ ratio: "15:1" })).toThrow("14:1");
		expect(() => make({ ratio: "1:5", hd: true })).toThrow("4:1");
		expect(() => make({ ratio: "1.5:1" })).toThrow("whole numbers");
	});
	test("other generators get words only", () => {
		expect(make({ version: "none", modifiers: ["golden hour"], raw: true, discord: true }).prompt).toBe("a red fox in snow, golden hour");
	});
	test("notes about common slips", () => {
		expect(make({ subject: "a street with no cars" }).notes.join()).toContain("Leave out");
		expect(make({ subject: "fox::2 snow::1" }).notes.join()).toContain("::");
		expect(make({ exclude: "modern clothing" }).notes.join()).toContain("each word");
		expect(make({}).notes).toEqual([]);
	});
});
