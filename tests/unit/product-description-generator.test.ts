import { describe, expect, test } from "bun:test";
import { buildListing, buildTitle, checkListing, parseFeatures, type ListingInput } from "../../src/lib/writers/product-listing";
import { findGaps } from "../../src/lib/writers/draft";

const base: ListingInput = {
	name: "Fold 6", brand: "Hidewright", product: "card wallet", features: "Six card slots | holds a week's cards without bulging\nFull-grain leather | darkens with use",
	material: "Leather", size: "10 x 7 cm", colour: "Tan", inBox: "wallet, cotton pouch", care: "", buyer: "people who carry no coins", notFor: "you need a coin pocket", shop: "amazon",
};

describe("listing", () => {
	test("facts and reasons are split at the bar", () => {
		expect(parseFeatures(base.features)[0]).toEqual({ fact: "Six card slots", why: "holds a week's cards without bulging" });
	});
	test("titles follow the shop", () => {
		expect(buildTitle(base)).toBe("Hidewright Fold 6 card wallet, Leather, Tan, 10 x 7 cm");
		expect(buildTitle({ ...base, shop: "etsy" })).toBe("Leather card wallet, Tan, Fold 6");
		expect(buildTitle({ ...base, shop: "own" })).toBe("Fold 6 | card wallet | Hidewright");
	});
	test("nothing is invented: a full form has no gaps and no filler words", () => {
		const text = buildListing(base);
		expect(findGaps(text)).toEqual([]);
		expect(checkListing(text, "amazon")).toEqual([]);
	});
});

describe("title rules", () => {
	test("Etsy stops at 140 characters and Amazon at 200", () => {
		expect(checkListing("a".repeat(140), "etsy")).toEqual([]);
		expect(checkListing("a".repeat(141), "etsy")[0]).toContain("1 over the 140");
		expect(checkListing("a".repeat(200), "amazon")).toEqual([]);
		expect(checkListing("a".repeat(201), "amazon")).toHaveLength(1);
	});
	test("Amazon repeats, symbols and empty words", () => {
		expect(checkListing("Mug blue mug red mug", "amazon")[0]).toContain("mug");
		expect(checkListing("Great mug!", "amazon")[0]).toContain("does not accept");
		expect(checkListing("Mug\n\nA premium, perfect mug", "own")[0]).toContain("premium, perfect");
	});
});
