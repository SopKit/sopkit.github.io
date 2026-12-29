import { describe, expect, test } from "bun:test";
import { buildInternshipMessage } from "../../src/lib/writers/job-messages";

const form = {
	name: "Neha Verma", study: "a third-year CS student at NIT Patna", recipient: "Arjun", company: "Transitly", area: "Android",
	noticed: "", project: "built an Android bus tracker used by my hostel", link: "", when: "this summer",
};

describe("LinkedIn note", () => {
	test("keeps the full version when it fits in 200 characters", () => {
		const text = buildInternshipMessage("note", form);
		expect(text).toBe("Hi Arjun, I'm Neha Verma, a third-year CS student at NIT Patna. I built an Android bus tracker used by my hostel. Are you taking Android interns this summer? Happy to send my CV.");
		expect(text.length).toBeLessThanOrEqual(200);
	});
	test("drops the CV line, then the course, to fit", () => {
		const a = buildInternshipMessage("note", { ...form, project: "built an Android bus tracker used by 120 students in two of my hostel blocks" });
		expect(a).not.toContain("CV");
		expect(a).toContain("third-year");
		expect(a.length).toBeLessThanOrEqual(200);
		const b = buildInternshipMessage("note", { ...form, project: "built an Android bus tracker used by 120 students in two hostel blocks and shown on a screen in the lobby" });
		expect(b).not.toContain("third-year");
		expect(b.length).toBeLessThanOrEqual(200);
	});
});

test("an before a vowel sound, a before a consonant", () => {
	expect(buildInternshipMessage("email", form)).toContain("I'm looking for an Android internship at Transitly this summer.");
	expect(buildInternshipMessage("email", { ...form, area: "marketing" })).toContain("a marketing internship");
	expect(buildInternshipMessage("email", { ...form, area: "" })).toContain("an internship");
});
