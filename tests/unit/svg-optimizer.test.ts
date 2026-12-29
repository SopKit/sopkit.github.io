import { describe, expect, test } from "bun:test";
import { shortColor, shortCss, transformScale } from "../../src/lib/svg/optimize";
import { minifyNumberList, minifyPath, parsePath, shortNumber } from "../../src/lib/svg/path-data";

/** Every point a path visits, in absolute units, worked out from the parsed commands. */
function pointsOf(data: string): number[][] {
	const points: number[][] = [];
	let x = 0, y = 0, startX = 0, startY = 0;
	for (const { command, args } of parsePath(data) ?? []) {
		const kind = command.toLowerCase();
		const dx = command === kind ? x : 0;
		const dy = command === kind ? y : 0;
		if (kind === "z") { x = startX; y = startY; continue; }
		if (kind === "h") x = dx + args[0];
		else if (kind === "v") y = dy + args[0];
		else {
			const pairs = kind === "a" ? args.slice(5) : args;
			for (let index = 0; index < pairs.length - 2; index += 2) points.push([dx + pairs[index], dy + pairs[index + 1]]);
			x = dx + pairs[pairs.length - 2];
			y = dy + pairs[pairs.length - 1];
		}
		points.push([x, y]);
		if (kind === "m") { startX = x; startY = y; }
	}
	return points;
}

describe("SVG path shortening", () => {
	test("writes numbers in their shortest form", () => {
		expect(shortNumber(0.5, 3)).toBe(".5");
		expect(shortNumber(-0.25, 3)).toBe("-.25");
		expect(shortNumber(10, 3)).toBe("10");
		expect(shortNumber(100, 0)).toBe("100");
		expect(shortNumber(-0.0001, 3)).toBe("0");
	});

	test("shortens simple shapes", () => {
		expect(minifyPath("M 10.000 10.000 L 20.000 10.000 L 20.000 20.000 Z")).toBe("M10 10H20V20z");
		expect(minifyPath("M10,10 100,100")).toBe("M10 10l90 90");
	});

	test("no point moves by more than half a rounding step, even after 2,000 relative segments", () => {
		let seed = 1;
		const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
		let data = "m 3.14159 2.71828";
		for (let index = 0; index < 2000; index++) {
			const n = () => ((random() - 0.5) * 3).toFixed(6);
			data += [`l ${n()} ${n()}`, `c ${n()},${n()} ${n()},${n()} ${n()},${n()}`, `h ${n()}`, `v${n()}`, `s${n()} ${n()} ${n()} ${n()}`, `q${n()} ${n()} ${n()} ${n()}`, `t${n()} ${n()}`, `a 5 5 0 0 1 ${n()} ${n()}`][index % 8];
		}
		const before = pointsOf(data);
		const short = minifyPath(data, 2);
		const after = pointsOf(short);
		expect(short.length).toBeLessThan(data.length * 0.7);
		expect(after).toHaveLength(before.length);
		const worst = Math.max(...before.map(([x, y], index) => Math.max(Math.abs(x - after[index][0]), Math.abs(y - after[index][1]))));
		expect(worst).toBeLessThan(0.00501);
	});

	test("reads arc flags written without separators and closes sub-paths at the right point", () => {
		expect(parsePath("M0 0a5 5 0 0110 10")?.[1].args).toEqual([5, 5, 0, 0, 1, 10, 10]);
		expect(pointsOf(minifyPath("M5 5l10 0l0 10zm20 0l5 5z"))).toEqual(pointsOf("M5 5l10 0l0 10zm20 0l5 5z"));
	});

	test("leaves data it cannot read alone", () => {
		for (const bad of ["", "none", "M 10", "L 5 5", "M0 0 X 5"]) expect(minifyPath(bad)).toBe(bad);
		expect(minifyNumberList("10.50,20.00 30,40")).toBe("10.5 20 30 40");
		expect(minifyNumberList("a b")).toBe("a b");
	});
});

describe("SVG attribute helpers", () => {
	test("colours", () => {
		expect(shortColor("#FFFFFF")).toBe("#fff");
		expect(shortColor("rgb(36, 73, 73)")).toBe("#244949");
		for (const same of ["none", "currentColor", "url(#a)", "#12345678", "rgb(300,0,0)"]) expect(shortColor(same)).toBe(same);
	});
	test("CSS keeps its strings", () => {
		expect(shortCss('.a { fill : red ; }\n/* note */ .b::before { content: "a  { b" ; }')).toBe('.a{fill : red;}.b::before{content: "a  { b";}');
	});
	test("scale of a transform list", () => {
		expect(transformScale("translate(4 5) scale(10, 100)")).toBe(100);
		expect(transformScale("matrix(0,-1.3333,1.3333,0,0,800)")).toBeCloseTo(1.3333, 6);
		expect(transformScale(null)).toBe(1);
	});
});
