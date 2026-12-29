import { describe, expect, test } from "bun:test";
import { duplexOrder, splitCombinedScan } from "@/lib/pdf/sheet-layout";

/** Applies an order to named scans, the way the tool copies pages. */
function collate(fronts: string[], backs: string[], reverse: boolean) {
	return duplexOrder(fronts.length, backs.length, reverse).map(({ side, index }) => (side === "front" ? fronts : backs)[index]);
}

function collateOne(pages: string[], reverse: boolean) {
	const { fronts } = splitCombinedScan(pages.length);
	return collate(pages.slice(0, fronts), pages.slice(fronts), reverse);
}

describe("front and back scan order", () => {
	const sorted = ["F1", "B1", "F2", "B2", "F3", "B3"];

	test("two files", () => {
		expect(collate(["F1", "F2", "F3"], ["B3", "B2", "B1"], true)).toEqual(sorted);
		expect(collate(["F1", "F2", "F3"], ["B1", "B2", "B3"], false)).toEqual(sorted);
	});

	test("one file with the fronts first", () => {
		expect(collateOne(["F1", "F2", "F3", "B3", "B2", "B1"], true)).toEqual(sorted);
		expect(collateOne(["F1", "F2", "F3", "B1", "B2", "B3"], false)).toEqual(sorted);
	});

	test("an odd count leaves the last sheet without a back", () => {
		expect(collateOne(["F1", "F2", "F3", "B2", "B1"], true)).toEqual(["F1", "B1", "F2", "B2", "F3"]);
	});

	test("labels each side with its sheet", () => {
		expect(duplexOrder(2, 2, true).map(({ side, sheet }) => `${side}${sheet}`)).toEqual(["front1", "back1", "front2", "back2"]);
	});
});
