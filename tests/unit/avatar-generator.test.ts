import { describe, expect, test } from "bun:test";
import { avatarSvg, colorOf, contrastWithWhite, GRID, hashText, hslToHex, initialsOf, patternOf } from "../../src/lib/image/identicon";

const flat = (name: string) => patternOf(name).flat().map(Number).join("");

describe("avatar pattern", () => {
	test("same text, same picture; capitals and outer spaces do not matter", () => {
		expect(flat("Asha Verma")).toBe(flat("  asha verma "));
		expect(colorOf("Asha Verma")).toBe(colorOf("ASHA VERMA"));
	});
	test("every row reads the same from both sides", () => {
		for (const row of patternOf("mirror")) expect(row).toEqual([...row].reverse());
	});
	test("numbered names look different: more than 12 of the 28 free cells change on average", () => {
		let changed = 0;
		for (let i = 1; i <= 200; i++) {
			const [a, b] = [patternOf(`user${i}`), patternOf(`user${i + 1}`)];
			for (let y = 0; y < GRID; y++) for (let x = 0; x < 4; x++) if (a[y][x] !== b[y][x]) changed++;
		}
		expect(changed / 200).toBeGreaterThan(12);
	});
	test("2,000 names give 2,000 patterns", () => {
		expect(new Set(Array.from({ length: 2000 }, (_, i) => flat(`person ${i}`))).size).toBe(2000);
	});
	test("first step of the hash is FNV-1a: an empty text leaves the published offset basis", () => {
		// MurmurHash3's finaliser applied by hand to 0x811c9dc5.
		let h = 0x811c9dc5;
		h ^= h >>> 16;
		h = Math.imul(h, 0x85ebca6b);
		h ^= h >>> 13;
		h = Math.imul(h, 0xc2b2ae35);
		expect(hashText("")).toBe((h ^ (h >>> 16)) >>> 0);
	});
});

describe("colour and initials", () => {
	test("known HSL values", () => {
		expect(hslToHex(0, 100, 50)).toBe("#ff0000");
		expect(hslToHex(120, 100, 25)).toBe("#008000");
	});
	test("contrast formula: white on black is 21, white on #767676 is 4.54", () => {
		expect(contrastWithWhite("#000000")).toBeCloseTo(21, 5);
		expect(contrastWithWhite("#767676")).toBeCloseTo(4.54, 2);
	});
	test("white initials reach a contrast of 4.5 on every colour", () => {
		for (let i = 0; i < 1500; i++) expect(contrastWithWhite(colorOf(`n${i}`))).toBeGreaterThanOrEqual(4.5);
	});
	test("first and last word", () => {
		expect(initialsOf("Asha Rani Verma")).toBe("AV");
		expect(initialsOf("priya")).toBe("P");
		expect(initialsOf("ravi.kumar@example.com")).toBe("RK");
		expect(initialsOf("   ")).toBe("");
	});
	test("markup in a name cannot get into the SVG", () => {
		expect(avatarSvg("<b>", { kind: "initials", shape: "circle", color: "" }, 64)).toContain("&lt;</text>");
	});
});
