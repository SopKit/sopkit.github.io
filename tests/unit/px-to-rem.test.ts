import { describe, expect, it } from "bun:test";
import { convertCssLength, parseFontSize, rewriteCss } from "@/lib/units/css-lengths";
import { dec, rat } from "@/lib/units/rational";

describe("one value", () => {
	it("divides px by the root for rem and by the parent for em", () => {
		expect(convertCssLength(rat(24), "px", rat(16), rat(16))).toEqual({ px: "24", rem: "1.5", em: "1.5" });
		expect(convertCssLength(dec("1.25"), "rem", rat(16), rat(20))).toEqual({ px: "20", rem: "1.25", em: "1" });
		expect(convertCssLength(rat(2), "em", rat(16), rat(18))).toEqual({ px: "36", rem: "2.25", em: "2" });
		// A 62.5% root is 10 px.
		expect(convertCssLength(rat(24), "px", rat(10), rat(16)).rem).toBe("2.4");
	});

	it("rounds to five decimals", () => {
		expect(convertCssLength(rat(10), "px", rat(18), rat(16)).rem).toBe("0.55556");
	});

	it("refuses font sizes that cannot be divided by", () => {
		expect(parseFontSize("16px")).toEqual(rat(16));
		for (const bad of ["0", "-16", "", "abc", "1001"]) expect(parseFontSize(bad)).toBeNull();
	});
});

describe("a stylesheet", () => {
	const toRem = (css: string, root = 16, keep = 1) => rewriteCss(css, "rem", rat(root), rat(keep));

	it("converts declarations and leaves hairlines", () => {
		const { css, changed, kept } = toRem(".a{margin:-8px auto 0px;border:1px solid;font:14px/20px serif}");
		expect(css).toBe(".a{margin:-0.5rem auto 0rem;border:1px solid;font:0.875rem/1.25rem serif}");
		expect({ changed, kept }).toEqual({ changed: 4, kept: 1 });
	});

	it("leaves names, comments, strings and url() alone", () => {
		const css = '.w-24px{--gap-10px:var(--x-8px);background:url(a-32px.png);content:"16px"}/* 40px */';
		expect(toRem(css)).toEqual({ css, changed: 0, kept: 0 });
	});

	it("keeps units inside calc(), 0rem included, because calc() refuses a bare 0", () => {
		expect(toRem("a{width:calc(100% - 24px + 0px)}").css).toBe("a{width:calc(100% - 1.5rem + 0rem)}");
	});

	it("uses 16 px inside media queries whatever the root is", () => {
		expect(toRem("@media (min-width:768px){a{padding:20px}}", 10).css).toBe("@media (min-width:48rem){a{padding:2rem}}");
	});

	it("goes back to px", () => {
		expect(rewriteCss("a{margin:1.5rem -.25rem 2em}", "px", rat(10)).css).toBe("a{margin:15px -2.5px 2em}");
	});
});
