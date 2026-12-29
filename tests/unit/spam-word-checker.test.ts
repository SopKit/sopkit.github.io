import { describe, expect, it } from "bun:test";
import { checkSpam, commonWords, formNotes, subjectAllCaps } from "../../src/lib/privacy/spam-rules";
import { checkSubject, visibleLength } from "../../src/lib/privacy/subject-line";

const ids = (subject: string, body: string) => checkSpam(subject, body).hits.map((h) => h.id).sort();

describe("SpamAssassin rules", () => {
	it("matches the phrases the rules were written for", () => {
		expect(ids("", "Dear Friend\nYou have unclaimed funds. 100% guaranteed! Money back guarantee.")).toEqual(["BANG_GUAR", "DEAR_FRIEND", "GUARANTEED_100_PERCENT", "MONEY_BACK", "UNCLAIMED_MONEY"]);
		expect(ids("Buy one, get one", "Act Now: free instant quote")).toEqual(["ACT_NOW_CAPS", "FREE_QUOTE_INSTANT", "SUBJ_BUY"]);
	});
	it("adds the published points", () => {
		// 2.604 + 2.699 = 5.303
		expect(checkSpam("", "Dear Friend\nunclaimed funds").points).toBe(5.3);
	});
	it("gives a normal message nothing", () => {
		const r = checkSpam("Your invoice for November", "Hello Asha,\nplease find the invoice for November attached. Payment is due on 15 January.\nThank you");
		expect(r).toMatchObject({ points: 0, hits: [], words: [], notes: [] });
	});
	it("knows capitals in the subject", () => {
		expect(subjectAllCaps("BIG NEWS FOR YOU")).toBe(true);
		expect(subjectAllCaps("NASA")).toBe(false);
		expect(subjectAllCaps("Big NEWS")).toBe(false);
	});
});

describe("word list", () => {
	it("counts whole words only", () => {
		expect(commonWords("Feel free. Freedom is free!").words).toEqual([{ word: "free", count: 2 }]);
		expect(commonWords("Freedom day, unlimited fun").words).toEqual([]);
	});
	it("counts the longest phrase once", () => {
		expect(commonWords("Start your free trial. This isn’t spam.").words).toEqual([{ word: "free trial", count: 1 }, { word: "this isn't spam", count: 1 }]);
	});
});

describe("form", () => {
	it("finds short links, false links, capitals and repeated marks", () => {
		expect(formNotes("See https://bit.ly/x now!!").map((n) => n.title)).toEqual(["Short links: bit.ly", "Repeated ! or ? in 1 place"]);
		expect(formNotes('<a href="https://track.example.net/1">www.example.com</a>')[0].title).toBe("A link shows example.com but opens track.example.net");
		expect(formNotes('<a href="https://shop.example.com/1">example.com</a>')).toEqual([]);
	});
});

describe("subject line", () => {
	const titles = (s: string, p = "Preview") => checkSubject(s, p).notes.map((n) => n.title);
	it("passes an ordinary line", () => expect(titles("Your December invoice is ready")).toEqual([]));
	it("counts an emoji as one character", () => {
		expect(visibleLength("👩‍💻 Hi")).toBe(4);
		expect(visibleLength("नमस्ते")).toBeLessThan("नमस्ते".length);
	});
	it("finds false replies, merge fields and repeated marks", () => {
		expect(titles("Re: your account")).toContain("Starts like a reply or forward");
		expect(titles("Hi {{first_name}}, a question")).toEqual(["Merge field: {{first_name}}"]);
		expect(titles("Sale today!!!")).toEqual(["Repeated marks: !!!"]);
	});
	it("does not see 'you' in 'young' or 'free' in 'freedom'", () => expect(titles("Freedom for young readers")).toEqual([]));
	it("reports a missing or repeated preview text", () => {
		expect(titles("Your December invoice", "")).toEqual(["No preview text"]);
		expect(titles("Your December invoice", "your december invoice")).toEqual(["The preview text repeats the subject"]);
	});
});
