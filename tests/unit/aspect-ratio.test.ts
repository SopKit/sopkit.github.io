import { describe, expect, it } from "bun:test";
import { describeRatio, matchingSide } from "@/lib/units/aspect-ratio";
import { dec, rat, toNumber } from "@/lib/units/rational";

const ratio = (w: string, h: string) => describeRatio(dec(w), dec(h));

describe("ratio of a size", () => {
	it("reduces to the lowest whole terms", () => {
		expect(ratio("1920", "1080").reduced).toBe("16:9");
		expect(ratio("4032", "3024").reduced).toBe("4:3");
		expect(ratio("3440", "1440").reduced).toBe("43:18");
		expect(ratio("8.5", "11").reduced).toBe("17:22");
	});

	it("names the everyday ratio and how far off it is", () => {
		expect(ratio("1080", "1920").near).toEqual({ name: "9:16", percentOff: 0 });
		const laptop = ratio("1366", "768");
		expect(laptop.reduced).toBe("683:384");
		expect(laptop.near?.name).toBe("16:9");
		// (1366/768) / (16/9) - 1
		expect(laptop.near?.percentOff).toBeCloseTo(0.0488, 4);
		expect(ratio("3440", "1440").near?.name).toBe("21:9");
		expect(ratio("1080", "2400").near).toBeNull();
	});
});

describe("resizing", () => {
	it("finds the other side from either side", () => {
		expect(matchingSide(rat(1920), rat(1080), rat(1280), "width").whole).toBe(720n);
		expect(matchingSide(rat(1920), rat(1080), rat(480), "height")).toMatchObject({ whole: 853n, even: 854n });
		expect(matchingSide(rat(16), rat(9), rat(1000), "width").exact).toEqual(dec("562.5"));
	});

	it("never returns a side of zero", () => {
		const thin = matchingSide(rat(10000), rat(1), rat(10), "width");
		expect(toNumber(thin.exact)).toBe(0.001);
		expect(thin.whole).toBe(1n);
		expect(thin.even).toBe(2n);
	});
});
