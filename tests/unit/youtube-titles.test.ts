import { describe, expect, test } from "bun:test";
import { buildDescription, chapterProblems, checkDescription, readChapters, readHashtags } from "@/lib/youtube/description";
import { checkTitle, titleVersions } from "@/lib/youtube/title-check";
import { buildTitles, type TitleInput } from "@/lib/youtube/title-ideas";

const EMPTY: TitleInput = { topic: "", action: "", without: "", audience: "", time: "", count: "", rival: "" };
const all = { titleCase: true, kind: "all" } as const;

describe("youtube-title-length-checker", () => {
	test("100 characters is the limit and nothing is cut in silence", () => {
		expect(checkTitle("a".repeat(100)).problems).toEqual([]);
		const long = checkTitle("a".repeat(103));
		expect(long.left).toBe(-3);
		expect(long.problems[0]).toContain("3 over the limit");
	});
	test("an emoji is one character, and < is refused", () => {
		expect(checkTitle("Hi 👨‍👩‍👧").length).toBe(4);
		expect(checkTitle("a <b").problems.join()).toContain("< or >");
	});
	test("capitals", () => {
		const versions = Object.fromEntries(titleVersions("how to fly to NASA with an iPhone").map(({ name, text }) => [name, text]));
		expect(versions["Title Case (AP style)"]).toBe("How to Fly to NASA With an iPhone");
		expect(versions["Sentence case"]).toBe("How to fly to NASA with an iPhone");
		expect(versions["Capital On Every Word"]).toBe("How To Fly To NASA With An iPhone");
	});
});

describe("youtube-title-generator", () => {
	test("only patterns whose words are there", () => {
		const ideas = buildTitles({ ...EMPTY, action: "How to repair a bike" }, all);
		expect(ideas.map((idea) => idea.title)).toEqual(["How to Repair a Bike", "Watch This Before You Repair a Bike"]);
		expect(buildTitles(EMPTY, all)).toEqual([]);
	});
	test("an article stays in a sentence and leaves a compound", () => {
		const titles = buildTitles({ ...EMPTY, topic: "a used bike", count: "5", rival: "a new one", time: "6 months" }, all).map((idea) => idea.title);
		expect(titles).toContain("I Tried a Used Bike for 6 Months");
		expect(titles).toContain("5 Used Bike Mistakes and How to Fix Them");
		expect(titles).toContain("A Used Bike vs a New One: Which One Is Better?");
	});
	test("a time in minutes and a time in days open different patterns", () => {
		const ids = (time: string) => buildTitles({ ...EMPTY, topic: "tax", time }, all).map((idea) => idea.id);
		expect(ids("6 minutes")).toContain("explained-time");
		expect(ids("6 minutes")).not.toContain("tried");
		expect(ids("6 days")).toContain("tried");
		expect(ids("6 days")).not.toContain("explained-time");
	});
	test("reads naturally and loses < and >", () => {
		const ideas = buildTitles({ ...EMPTY, topic: "<b>cold showers", time: "in 30 days", count: "5" }, { titleCase: false, kind: "all" });
		const titles = ideas.map((idea) => idea.title);
		expect(titles).toContain("I tried bcold showers for 30 days");
		expect(titles).toContain("5 things nobody told me about bcold showers");
		expect(ideas.find((idea) => idea.id === "tried")?.thumbnail).toBe("AFTER 30 DAYS");
	});
});

describe("youtube-description-generator", () => {
	const problems = (text: string) => chapterProblems(readChapters(text));
	test("YouTube's three rules for chapters", () => {
		expect(problems("0:00 A\n0:10 B\n1:00 C")).toEqual([]);
		expect(problems("0:05 A\n0:30 B\n1:00 C").join()).toContain("start at 0:00");
		expect(problems("0:00 A\n0:30 B").join()).toContain("at least three");
		expect(problems("0:00 A\n0:09 B\n1:00 C").join()).toContain("shorter than 10 seconds");
		expect(problems("0:00 A\n2:00 B\n1:00 C").join()).toContain("in order");
		expect(problems("0:00 A\nB\n1:00 C\n2:00 D").join()).toContain("needs a time and a name");
		expect(problems("")).toEqual([]);
	});
	test("joins the parts that are there", () => {
		const text = buildDescription({ summary: "One.", chapters: "00:00 - Start\n(1:05) Middle\n1:00:00 End", links: "", about: "", credits: "", hashtags: "home repair, #DIY, diy", affiliate: false });
		expect(text).toBe("One.\n\nChapters\n0:00 Start\n1:05 Middle\n1:00:00 End\n\n#HomeRepair #DIY");
	});
	test("hashtags and addresses", () => {
		expect(readHashtags("a b, #c #d")).toEqual(["#AB", "#C", "#D"]);
		expect(checkDescription(Array.from({ length: 61 }, (_, index) => `#tag${index}`).join(" ")).join()).toContain("61 hashtags");
		expect(checkDescription("see www.example.com").join()).toContain("https://");
		expect(checkDescription("https://www.example.com/#part")).toEqual([]);
	});
});
