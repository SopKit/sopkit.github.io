import { expect, test } from "bun:test";
import { makeNames, REGIONS } from "@/lib/text/dev/names";

const base = { region: "any", gender: "any" as const, parts: "full" as const, count: 200 };

test("lists have no repeats and no stray signs", () => {
	for (const set of Object.values(REGIONS)) for (const key of ["female", "male", "family"] as const) {
		const names = set[key].split(" ");
		expect(new Set(names).size).toBe(names.length);
		for (const name of names) expect(name).toMatch(/^\p{Lu}[\p{L}'-]+$/u);
	}
});

test("names are different and follow the choices", () => {
	const { names } = makeNames(base);
	expect(new Set(names.map((item) => item.name)).size).toBe(200);
	expect(makeNames({ ...base, region: "russian", gender: "female", parts: "family", count: 5 }).names.every((item) => item.name.endsWith("a"))).toBe(true);
	expect(makeNames({ ...base, region: "indian", parts: "given", gender: "male", letter: "y", count: 50 }).names).toEqual([{ name: "Yash", gender: "male" }]);
	expect(makeNames({ ...base, region: "french", parts: "given", letter: "e", count: 50 }).names.map((item) => item.name).sort()).toEqual(["Emma", "Élise", "Élodie", "Émile", "Étienne"].sort());
	const korean = makeNames({ ...base, region: "korean", homeOrder: true, letter: "K", count: 20 }).names;
	expect(korean.every((item) => /^(?:Kang|Kim|Kwon) /.test(item.name))).toBe(true);
	expect(() => makeNames({ ...base, region: "japanese", parts: "given", letter: "X", count: 5 })).toThrow("begins with X");
});
