import { describe, expect, test } from "bun:test";
import { textTools } from "@/lib/engines/text.js";
import { buildBios } from "@/lib/social/bios";
import { buildCaptions } from "@/lib/social/captions";
import { BLANK, formatCaption, spacingFaults } from "@/lib/social/caption-spacing";
import { betweenLetters, betweenWords, bigLetters, letterTiles, swapWords } from "@/lib/social/emoji-text";
import { FIELD_LIMITS, findHashtags, findMentions, mastodonLength, threadsLength } from "@/lib/social/limits";
import { splitGraphemes, xLength } from "@/lib/text/platform-length";
import { splitThread } from "@/lib/text/thread";

const field = (id: string) => FIELD_LIMITS.find((item) => item.id === id)!;

describe("social-character-counter", () => {
	const family = "👨‍👩‍👧‍👦";
	test("each service counts its own way", () => {
		expect(field("x-post").measure(family)).toBe(2);
		expect(field("bluesky-post").measure(family)).toBe(1);
		// Four people of 4 bytes and three joiners of 3 bytes.
		expect(field("threads-post").measure(family)).toBe(25);
		expect(field("tiktok-caption").measure(family)).toBe(11);
	});
	test("links are 23 on X and Mastodon and whole elsewhere", () => {
		const link = `https://example.com/${"a".repeat(80)}`;
		expect(xLength(link)).toBe(23);
		expect(mastodonLength(`see ${link}`)).toBe(27);
		expect(field("bluesky-post").measure(link)).toBe(100);
	});
	test("X counts Japanese double and Hindi once", () => {
		expect(xLength("日本")).toBe(4);
		expect(xLength("नमस्ते")).toBe(6);
	});
	test("plain digits and the © sign are not emoji on Threads", () => {
		expect(threadsLength("7 © #")).toBe(5);
		expect(threadsLength("👍")).toBe(4);
	});
	test("hashtags and mentions", () => {
		expect(findHashtags("#one two#no #3 #हिन्दी https://a.co/#x")).toEqual(["#one", "#हिन्दी"]);
		expect(findMentions("hi @ana.b and mail me@site.com")).toEqual(["@ana.b"]);
	});
});

describe("line-break-formatter", () => {
	const plain = { fill: false, gaps: "one", tags: "stay", splitSentences: false } as const;
	test("spaces, spacer dots and extra lines go", () => {
		expect(formatCaption("One  \n\n\n.\n.\nTwo\r\n", plain)).toBe("One\n\nTwo");
	});
	test("an invisible sign holds each empty line", () => {
		expect(formatCaption("One\n\nTwo", { ...plain, fill: true })).toBe(`One\n${BLANK}\nTwo`);
		expect(formatCaption("One\n\n\nTwo", { ...plain, fill: true, gaps: "keep" })).toBe(`One\n${BLANK}\n${BLANK}\nTwo`);
		// Running it twice changes nothing.
		expect(formatCaption(`One\n${BLANK}\nTwo`, { ...plain, fill: true })).toBe(`One\n${BLANK}\nTwo`);
	});
	test("hashtags move to the end, but not out of a sentence", () => {
		expect(formatCaption("Open today #cafe #lisbon\n\nOur #slowcoffee is back.", { ...plain, tags: "end" })).toBe("Open today\n\nOur #slowcoffee is back.\n\n#cafe #lisbon");
		expect(formatCaption("Open today #cafe", { ...plain, tags: "remove" })).toBe("Open today");
	});
	test("a paragraph for every sentence", () => {
		expect(formatCaption("One. Two! Is 3.5 kg enough? Yes.", { ...plain, splitSentences: true })).toBe("One.\n\nTwo!\n\nIs 3.5 kg enough?\n\nYes.");
	});
	test("names the faults", () => {
		expect(spacingFaults("a \n \nb")).toEqual(["1 line ends in a space", "1 empty line holds only spaces"]);
	});
});

describe("thread-splitter", () => {
	const text = Array.from({ length: 40 }, (_, index) => `Sentence number ${index + 1} is here. 👍`).join(" ");
	test("no post passes the limit in the count of its service, and no word is lost", () => {
		for (const [rule, limit] of [["x", 280], ["visible", 300], ["threads", 500], ["mastodon", 500]] as const) {
			const posts = splitThread(text, { limit, rule, numbering: "1/5" });
			expect(Math.max(...posts.map((post) => post.length))).toBeLessThanOrEqual(limit);
			expect(posts.map((post) => post.text.replace(/ \d+\/\d+$/, "")).join(" ")).toBe(text);
		}
	});
	test("Threads needs more posts than a plain count, because an emoji is 4", () => {
		const count = (rule: "threads" | "visible") => splitThread("👍".repeat(200), { limit: 500, rule, numbering: "none" }).length;
		expect(count("visible")).toBe(1);
		expect(count("threads")).toBe(2);
	});
});

describe("hashtag-formatter", () => {
	const run = (input: string, extra = {}) => (textTools as unknown as Record<string, { run: (v: object) => { text: string }[] }>)["hashtag-formatter"].run({ input, style: "#OpenSource", separator: "Spaces", bare: false, ...extra });
	test("repeats and numbers are reported", () => {
		const out = run("street food, #StreetFood, 2027, goa #beach #beach");
		expect(out[0].text).toBe("#StreetFood #Goa #Beach");
		expect(out.map((item) => item.text)).toContain("2");
		expect(out.map((item) => item.text)).toContain("2027");
	});
	test("without the sign, with commas", () => {
		expect(run("street food, goa", { separator: "Commas", bare: true })[0].text).toBe("StreetFood, Goa");
	});
});

describe("emoji-text-generator", () => {
	test("draws a letter on a 5 by 5 grid", () => {
		expect(bigLetters("L", "#", ".", 2).text).toBe("#....\n#....\n#....\n#....\n#####");
		const two = bigLetters("hi", "#", ".", 2).text.split("\n");
		expect(two).toHaveLength(5);
		expect(two.every((row) => row.length === 11)).toBe(true);
		expect(bigLetters("aé~", "#", ".", 4).skipped).toEqual(["~"]);
	});
	test("letter tiles never join into a flag", () => {
		expect(letterTiles("in 7")).toBe("🇮 🇳   7️⃣");
	});
	test("between letters keeps whole emoji and accents", () => {
		expect(betweenLetters("né👨‍👩‍👧x", "-")).toBe("n-é-👨‍👩‍👧-x");
		expect(betweenWords("a b\nc", "👏", true)).toBe("a 👏 b 👏\nc 👏");
	});
	test("words with an ending still get their emoji", () => {
		expect(swapWords("Two dogs, a party and stories.", false)).toEqual({ text: "Two dogs 🐶, a party 🎉 and stories.", matches: 2 });
		expect(swapWords("constructor", false).matches).toBe(0);
	});
});

describe("bio-generator", () => {
	const facts = { does: "Wedding photographer", who: "couples who hate posing", proof: "80 weddings since 2019", fun: "Runs on filter coffee", place: "Goa, India", action: "2027 dates in the link" };
	test("every bio fits, and says what it dropped", () => {
		for (const limit of [80, 150, 160, 256]) {
			const bios = buildBios(facts, limit, null);
			expect(bios.length).toBeGreaterThan(3);
			expect(bios.every((bio) => splitGraphemes(bio.text).length <= limit)).toBe(true);
		}
		expect(buildBios(facts, 80, null)[0].leftOut).toEqual(["fun", "place", "proof"]);
		expect(buildBios(facts, 256, null)[0].leftOut).toEqual([]);
		expect(buildBios(facts, 256, null)[1].text).toContain("☕ Runs on filter coffee");
	});
	test("nothing is invented", () => {
		expect(buildBios({ ...facts, does: "" }, 150, null)).toEqual([]);
		const words = buildBios({ ...facts, who: "", proof: "", fun: "", place: "", action: "" }, 150, null).map((bio) => bio.text);
		expect(words).toEqual(["Wedding photographer", "✨ Wedding photographer", "Wedding photographer.", "✧ wedding photographer ✧"]);
	});
});

describe("instagram-caption-generator", () => {
	const input = { scene: "the first loaf", detail: "four tries", thought: "Patience wins", place: "Lisbon", question: "And yours", action: "", emoji: "🍞", hashtags: "a, b, c, d, e, f" };
	test("uses only given words, five hashtags at most", () => {
		const captions = Object.fromEntries(buildCaptions(input).map((caption) => [caption.id, caption.text]));
		expect(captions.plain).toBe("The first loaf. 🍞\n\n#A #B #C #D #E");
		expect(captions.story).toBe("The first loaf. 🍞\n\nFour tries.\n\nPatience wins.\n\nAnd yours?\n\n#A #B #C #D #E");
		expect(captions.unseen).toContain("What you see: the first loaf.\nWhat you do not see: four tries.");
		expect(captions.action).toBeUndefined();
	});
	test("empty boxes give no captions", () => {
		expect(buildCaptions({ scene: "", detail: "", thought: "", place: "", question: "", action: "", emoji: "", hashtags: "" })).toEqual([]);
	});
});
