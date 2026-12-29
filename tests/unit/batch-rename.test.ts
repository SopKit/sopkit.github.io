import { describe, expect, test } from "bun:test";
import { DEFAULT_RULES, renameAll, rulesProblem, splitName } from "@/lib/files/batch-rename";

const names = (files: string[], rules: Partial<typeof DEFAULT_RULES>) => renameAll(files, { ...DEFAULT_RULES, ...rules }).map(({ to }) => to);

describe("new names", () => {
	test("a new name with numbers", () => {
		expect(names(["IMG_1.JPG", "x.png"], { name: "holiday", numbers: "end" })).toEqual(["holiday-001.JPG", "holiday-002.png"]);
		expect(names(["a.txt", "b.txt"], { name: "part", numbers: "start", start: 9, digits: 2 })).toEqual(["09-part.txt", "10-part.txt"]);
		expect(names(["a.txt"], { name: "", numbers: "none" })).toEqual(["a.txt"]);
	});

	test("find and replace leaves the ending alone", () => {
		expect(names(["IMG_2041.JPG", "jpg notes.jpg"], { find: "jpg", replace: "x" })).toEqual(["IMG_2041.JPG", "x notes.jpg"]);
		expect(names(["a.b.c.txt"], { find: ".", replace: "-" })).toEqual(["a-b-c.txt"]);
	});

	test("letters, spaces and endings", () => {
		expect(names(["My Trip Photo.JPG"], { letters: "lower", spaces: "underscore", lowerEnding: true })).toEqual(["my_trip_photo.jpg"]);
		expect(names(["My  Trip.JPG"], { spaces: "hyphen" })).toEqual(["My-Trip.JPG"]);
		expect(names(["नया साल.txt"], { before: "2026 ", spaces: "remove" })).toEqual(["2026नयासाल.txt"]);
	});

	test("names that clash or are not allowed are adjusted and explained", () => {
		const result = renameAll(["a.txt", "b.txt", "c.txt"], { ...DEFAULT_RULES, name: "Same" });
		expect(result.map(({ to }) => to)).toEqual(["Same.txt", "Same (2).txt", "Same (3).txt"]);
		expect(result[1].note).toContain("taken");
		expect(names(["a.txt"], { before: "10:30 " })).toEqual(["10_30 a.txt"]);
		expect(names(["x.txt"], { name: "con" })).toEqual(["con_.txt"]);
		expect(names(["abc.txt"], { find: "abc" })).toEqual(["unnamed.txt"]);
		expect(names(["abc.txt"], { after: ". " })).toEqual(["abc.txt"]);
	});

	test("hidden files have no ending", () => {
		expect(splitName(".gitignore")).toEqual([".gitignore", ""]);
		expect(splitName("backup.tar.gz")).toEqual(["backup.tar", ".gz"]);
	});

	test("wrong numbers are refused", () => {
		expect(rulesProblem({ ...DEFAULT_RULES, numbers: "end", start: -1 })).toContain("Start at");
		expect(rulesProblem({ ...DEFAULT_RULES, numbers: "end", digits: Number.NaN })).toContain("Digits");
		expect(rulesProblem({ ...DEFAULT_RULES, digits: Number.NaN })).toBe("");
	});
});
