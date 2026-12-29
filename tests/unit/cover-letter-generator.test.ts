import { describe, expect, test } from "bun:test";
import { buildCoverLetter, checkCoverLetter } from "../../src/lib/writers/job-messages";
import { article, findGaps, sentence, splitList } from "../../src/lib/writers/draft";

const empty = { name: "", role: "", company: "", contact: "", source: "", now: "", points: [], why: "", start: "", reach: "" };

describe("cover letter", () => {
	test("empty form lists its gaps", () => {
		expect(findGaps(buildCoverLetter(empty))).toEqual([
			"[job title]", "[company]", "[one thing the advert asks for, and what you did that proves it]", "[your name]",
		]);
	});
	test("a need without proof asks for the proof", () => {
		const text = buildCoverLetter({ ...empty, points: [{ need: "SQL.", proof: "" }] });
		expect(text).toContain("You ask for SQL. [what you did that shows it, with a result]");
	});
	test("sentences join without doubled punctuation", () => {
		const text = buildCoverLetter({
			...empty, name: "D", role: "Editor.", company: "Acme", now: "editor with 3 years in news.", why: "Because you print corrections.",
			points: [{ need: "speed", proof: "I filed 5 stories a day" }],
		});
		expect(text).toContain("I am applying for the Editor position at Acme. I am an editor with 3 years in news.");
		expect(text).toContain("You ask for speed. I filed 5 stories a day.");
		expect(text).toContain("in particular because you print corrections.");
		expect(text).not.toMatch(/\.\./);
	});
	test("stock phrases are named", () => {
		expect(checkCoverLetter("I am a hardworking team player")).toEqual(["Replace with something you did: hard-working, team player."]);
	});
});

describe("text helpers", () => {
	test("a or an follows the sound", () => {
		for (const w of ["analyst", "hour", "HR manager", "MBA graduate", "SEO lead", "engineer"]) expect(article(w)).toBe("an");
		for (const w of ["user researcher", "university tutor", "UX designer", "one-person team", "European buyer", "data analyst"]) expect(article(w)).toBe("a");
		expect(article("unimpressed reader")).toBe("an");
		expect(article("Android developer")).toBe("an");
	});
	test("sentence and list clean-up", () => {
		expect(sentence("done;")).toBe("Done.");
		expect(sentence("really?")).toBe("Really?");
		expect(splitList("SQL, sql ;Excel\n- Python.")).toEqual(["SQL", "Excel", "Python"]);
	});
});
