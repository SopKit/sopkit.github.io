import { describe, expect, it } from "bun:test";
import {
	countKeystrokes,
	fallbackGraphemes,
	graphemes,
	hasDevanagari,
	isPrefixOf,
	markGraphemes,
	normalizeHindi,
	splitWords,
} from "@/lib/typing/hindi-text";
import {
	applyKey,
	isOnTheWay,
	keyLabel,
	LAYOUTS,
	missingCharacters,
	nextPress,
	planKeys,
	typeKeys,
	type KeyPress,
	type LayoutId,
} from "@/lib/typing/hindi-layouts";
import { buildCustomParagraphs, buildTestParagraphs, HINDI_PASSAGES } from "@/lib/typing/hindi-passages";
import { buildWordList } from "@/lib/hindi/words";
import { scoreAttempt, splitTyped, WordAligner } from "@/lib/typing/hindi-score";

const same = (a: string, b: string) => normalizeHindi(a) === normalizeHindi(b);

/** "Hindi" typed on an English keyboard: capital or shifted symbol = Shift held. */
function press(layout: LayoutId, latin: string): string {
	const keys: KeyPress[] = [...latin].map((ch) => {
		for (const def of LAYOUTS[layout].rows.flat()) {
			if (def.latin === ch) return { code: def.code, shift: false };
			if (def.latinShift === ch) return { code: def.code, shift: true };
		}
		throw new Error(`no key for ${ch}`);
	});
	return typeKeys(layout, keys);
}

describe("Hindi text comparison", () => {
	it("treats the two encodings of nukta letters as one", () => {
		expect(same("\u095C", "\u0921\u093C")).toBe(true); // ड़
		expect(same("\u095B", "\u091C\u093C")).toBe(true); // ज़
		expect(same("लड\u093Cका", "ल\u095Cका")).toBe(true);
	});

	it("folds the look-alike sequences from the Unicode DoNotEmit table", () => {
		expect(same("\u0905\u093E", "आ")).toBe(true);
		expect(same("\u090F\u0947", "ऐ")).toBe(true);
		expect(same("\u0905\u094B", "ओ")).toBe(true);
		expect(same("\u0916\u094D\u093E", "ख")).toBe(true); // ख् + ा
		expect(same("क\u093E\u0947", "को")).toBe(true);
	});

	it("ignores joiners, and folds digits, dashes and quotes", () => {
		expect(same("क्\u200Dष", "क्ष")).toBe(true);
		expect(same("२०२४", "2024")).toBe(true);
		expect(same("धीरे–धीरे", "धीरे-धीरे")).toBe(true);
		expect(same("अत:", "अतः")).toBe(true);
	});

	it("keeps real spelling differences", () => {
		expect(same("हिंदी", "हिन्दी")).toBe(false);
		expect(same("कि", "की")).toBe(false);
		expect(same("फल", "फ\u093Cल")).toBe(false);
		expect(same("हंस", "हँस")).toBe(false);
	});

	it("closes up a space before the danda", () => {
		expect(splitWords("यह घर है । वह")).toEqual(["यह", "घर", "है।", "वह"]);
	});

	it("splits into written units with and without Intl.Segmenter", () => {
		for (const [word, parts] of [
			["क्षेत्र", ["क्षे", "त्र"]],
			["विद्यार्थियों", ["वि", "द्या", "र्थि", "यों"]],
			["हूँ।", ["हूँ", "।"]],
			["निःशुल्क", ["निः", "शु", "ल्क"]],
			["ज़रूरत", ["ज़", "रू", "र", "त"]],
		] as const) {
			const nfc = word.normalize("NFC");
			expect(graphemes(nfc)).toEqual(parts.map((p) => p.normalize("NFC")));
			expect(graphemes(nfc, false)).toEqual(parts.map((p) => p.normalize("NFC")));
		}
		expect(fallbackGraphemes("")).toEqual([]);
	});

	it("points at the akshar that differ", () => {
		expect(markGraphemes("किताब", "कीताब")).toEqual([
			{ text: "कि", ok: false },
			{ text: "ता", ok: true },
			{ text: "ब", ok: true },
		]);
	});

	it("accepts a half letter on the way to a full one", () => {
		expect(isPrefixOf("ख्", "खाना")).toBe(true);
		expect(isPrefixOf("क", "किताब")).toBe(true);
		expect(isPrefixOf("ग", "किताब")).toBe(false);
	});

	it("counts characters left in the box, runs of spaces once", () => {
		// क ि त ा ब = 5 characters, one space, ह ै = 2.
		expect(countKeystrokes("किताब है")).toBe(8);
		expect(countKeystrokes("  किताब    है")).toBe(8);
		expect(countKeystrokes("क्\u200Dष")).toBe(3);
		expect(hasDevanagari("fgUnh")).toBe(false);
		expect(hasDevanagari("हिंदी")).toBe(true);
	});
});

describe("keyboard layouts", () => {
	it("types Inscript words from published key sequences", () => {
		// Key sequences as given in the m17n Inscript notes: ज्ञ = p d }, त्र = l d j, क्ष = k d <, श्र = M d j
		expect(press("inscript", "pd}")).toBe("ज्ञ");
		expect(press("inscript", "ldj")).toBe("त्र");
		expect(press("inscript", "kd<")).toBe("क्ष");
		expect(press("inscript", "Mdj")).toBe("श्र");
		expect(press("inscript", "Yejl")).toBe("भारत");
		expect(press("inscript", "ufxor")).toBe("हिंदी");
	});

	it("types Remington GAIL words, with ि after its letter", () => {
		expect(press("remington", "Hkkjr")).toBe("भारत"); // भ् + stroke = भ, then ा
		expect(press("remington", "gfanh")).toBe("हिंदी");
		expect(press("remington", "vks")).toBe("ओ");
		expect(press("remington", "bZ")).toBe("ई");
		expect(press("remington", "[kkuk")).toBe("खाना");
		expect(press("remington", "deZ")).toBe("कमर्");
		expect(press("remington", "gwWa")).toBe("हूँ");
		expect(press("remington", "=")).toBe("ृ");
	});

	it("types Remington GAIL in typewriter order, with ि before and र् after", () => {
		// The same key sequences as Kruti Dev 010, except द्य, which sits on ~ here.
		for (const [keys, word] of [
			["fdrkc", "किताब"],
			["fgUnh", "हिन्दी"],
			["/keZ", "धर्म"],
			["/keksZa", "धर्मों"],
			["vkfFkZd", "आर्थिक"],
			["fo~kFkhZ", "विद्यार्थी"],
			["fLFkfr", "स्थिति"],
			["fiz;", "प्रिय"],
			["f'k{kk", "शिक्षा"],
			["vfHkO;fDr", "अभिव्यक्ति"],
			["dk;ZokbZ", "कार्यवाई"],
			["ikfVZ;ksa", "पार्टियों"],
			["fHkUu", "भिन्न"],
		] as const) {
			expect(press("typewriter", keys)).toBe(word);
		}
	});

	it("shows ि on a dotted circle until its letter comes", () => {
		expect(press("typewriter", "f")).toBe("\u25CCि");
		expect(press("typewriter", "jkf")).toBe("रा\u25CCि");
		expect(press("typewriter", "f[")).toBe("ख्\u25CCि");
		expect(press("typewriter", "f[k")).toBe("खि");
		expect(countKeystrokes("\u25CCि")).toBe(1);
	});

	it("uses the colon key as visarga only after a letter", () => {
		expect(applyKey("remington", "अत", { code: "Digit3", shift: true })).toBe("अतः");
		expect(applyKey("remington", "१", { code: "Digit3", shift: true })).toBe("१:");
		expect(applyKey("inscript", "", { code: "F5", shift: false })).toBeNull();
	});

	it("finds a key sequence for every word of every passage on both layouts", () => {
		for (const layout of ["inscript", "remington", "typewriter"] as const) {
			for (const passage of HINDI_PASSAGES) {
				expect(missingCharacters(layout, passage.text)).toEqual([]);
				for (const word of new Set(passage.text.normalize("NFC").split(/\s+/))) {
					const keys = planKeys(layout, word);
					expect(keys).not.toBeNull();
					expect(typeKeys(layout, keys as KeyPress[])).toBe(word);
				}
			}
		}
	});

	it("leads through every word key by key in typewriter order", () => {
		const words = [...new Set(buildWordList().map((entry) => entry.word.normalize("NFC")))];
		expect(words.length).toBeGreaterThan(5000);
		const stuck: string[] = [];
		for (const word of words) {
			let text = "";
			let steps = 0;
			for (let next = nextPress("typewriter", text, word); next !== "space"; next = nextPress("typewriter", text, word)) {
				if (next === null || next === "backspace" || ++steps > 60 || !isOnTheWay("typewriter", text, word)) {
					stuck.push(`${word} at ${text}`);
					break;
				}
				text = applyKey("typewriter", text, next) ?? text;
			}
		}
		expect(stuck).toEqual([]);
	});

	it("knows when a typewriter-order word has gone wrong", () => {
		expect(isOnTheWay("typewriter", "धम", "धर्म")).toBe(true);
		expect(isOnTheWay("typewriter", "\u25CCि", "किताब")).toBe(true);
		expect(isOnTheWay("typewriter", "\u25CCि", "भारत")).toBe(false);
		expect(isOnTheWay("typewriter", "धन", "धर्म")).toBe(false);
		expect(nextPress("typewriter", "क", "किताब")).toBe("backspace"); // ि has to come first
		expect(nextPress("typewriter", "धम", "धर्म")).toEqual({ code: "KeyZ", shift: true });
		expect(nextPress("remington", "क", "किताब")).toEqual({ code: "KeyF", shift: false });
	});

	it("works around joins that would change the word", () => {
		// इ then र् would join into ई, so the plan has to type र and ् separately.
		const keys = planKeys("remington", "इर्द") as KeyPress[];
		expect(typeKeys("remington", keys)).toBe("इर्द");
	});

	it("names the next key, space or Backspace", () => {
		expect(nextPress("inscript", "", "भारत")).toEqual({ code: "KeyY", shift: true });
		expect(nextPress("inscript", "भा", "भारत")).toEqual({ code: "KeyJ", shift: false });
		expect(nextPress("remington", "ख्", "खाना")).toEqual({ code: "KeyK", shift: false });
		expect(nextPress("inscript", "भारत", "भारत")).toBe("space");
		expect(nextPress("inscript", "ब", "भारत")).toBe("backspace");
		expect(keyLabel("inscript", { code: "KeyY", shift: true })).toBe("Shift+Y");
	});

	it("lists characters a layout lacks", () => {
		expect(missingCharacters("inscript", "क्या यह ठीक है?")).toEqual(["?"]);
		expect(missingCharacters("remington", "क्या यह ठीक है?")).toEqual([]);
		expect(missingCharacters("typewriter", "किताब@ धर्म")).toEqual(["@"]);
	});
});

describe("scoring", () => {
	const ref = splitWords("हर सुबह मैं घर के पास वाले बाग में टहलने जाता हूँ।");

	it("works a hand-checked example through both formulas", () => {
		// Ten words of 5 letters + space = 60 characters; two words wrong; one minute.
		const passage = Array.from({ length: 12 }, () => "किताब");
		const typed = `${[...passage.slice(0, 8), "कतताब", "किताप"].join(" ")} `;
		const s = scoreAttempt({ referenceWords: passage, typed, seconds: 60 });
		expect(s.keystrokes).toBe(60);
		expect(s.grossWpm).toBe(12); // 60 / 5 / 1
		expect(s.errors).toBe(2);
		expect(s.netWpm).toBe(10); // 12 − 2
		expect(s.accuracy).toBe(80); // 8 of 10
		expect(s.cpctGross).toBe(10);
		expect(s.cpctNet).toBe(8);
	});

	it("SSC's equivalence: 9,000 key depressions an hour is 30 words a minute", () => {
		const passage = Array.from({ length: 300 }, () => "किता");
		const typed = `${passage.join(" ")} `; // 1,500 characters
		const s = scoreAttempt({ referenceWords: passage, typed, seconds: 600 });
		expect(s.keystrokes * 6).toBe(9000);
		expect(s.grossWpm).toBe(30);
	});

	it("marks only the skipped word as missed", () => {
		const typed = "हर सुबह घर के पास वाले ";
		const s = scoreAttempt({ referenceWords: ref, typed, seconds: 30 });
		expect(s.right).toBe(6);
		expect(s.mistakes).toEqual([{ kind: "missed", expected: "मैं", typed: "" }]);
	});

	it("recovers after a whole skipped line", () => {
		const long = splitWords(HINDI_PASSAGES[0].text);
		const typed = `${[...long.slice(0, 5), ...long.slice(17, 27)].join(" ")} `;
		const s = scoreAttempt({ referenceWords: long, typed, seconds: 60 });
		expect(s.right).toBe(15);
		expect(s.missed).toBe(12);
		expect(s.wrong + s.extra).toBe(0);
	});

	it("marks a doubled word as extra and a misspelt one as wrong", () => {
		const s = scoreAttempt({ referenceWords: ref, typed: "हर हर सुबाह मैं घर ", seconds: 30 });
		expect(s.right).toBe(3);
		expect(s.extra).toBe(1);
		expect(s.wrong).toBe(1);
		expect(s.mistakes.find((m) => m.kind === "wrong")).toEqual({ kind: "wrong", expected: "सुबह", typed: "सुबाह" });
	});

	it("does not punish the word cut off by the clock", () => {
		const s = scoreAttempt({ referenceWords: ref, typed: "हर सु", seconds: 60 });
		expect(s.unfinished).toBe("सु");
		expect(s.errors).toBe(0);
		expect(s.right).toBe(1);
		const early = splitWords("किताब और धर्म की बात");
		const typewriter = (typed: string) => scoreAttempt({ referenceWords: early, typed, seconds: 60, onTheWay: (p, e) => isOnTheWay("typewriter", p, e) });
		expect(typewriter("\u25CCि").errors).toBe(0);
		expect(typewriter("किताब और धम").errors).toBe(0);
		expect(typewriter("किताब और धम ").errors).toBe(1);
		const bad = scoreAttempt({ referenceWords: ref, typed: "हर गु", seconds: 60 });
		expect(bad.errors).toBe(1);
	});

	it("handles an empty attempt and never goes below zero", () => {
		const none = scoreAttempt({ referenceWords: ref, typed: "", seconds: 0 });
		expect(none).toMatchObject({ grossWpm: 0, netWpm: 0, accuracy: 0, keystrokes: 0 });
		const junk = scoreAttempt({ referenceWords: ref, typed: "क ख ग घ च छ ज झ ", seconds: 60 });
		expect(junk.netWpm).toBe(0);
	});

	it("gives the same alignment word by word as in one go", () => {
		const live = new WordAligner(ref);
		const words = splitWords("हर सुबह घर कै पास पास बाग में");
		let last: unknown;
		for (let i = 0; i <= words.length; i++) last = live.align(words.slice(0, i));
		expect(last).toEqual(new WordAligner(ref).align(words));
		// Going back with Backspace too.
		expect(live.align(words.slice(0, 3))).toEqual(new WordAligner(ref).align(words.slice(0, 3)));
	});

	it("splits finished words from the one being typed", () => {
		expect(splitTyped("हर सुब")).toEqual({ done: ["हर"], partial: "सुब" });
		expect(splitTyped("हर सुबह ")).toEqual({ done: ["हर", "सुबह"], partial: "" });
	});
});

describe("passages", () => {
	it("has at least six, all different, in NFC-safe Devanagari without stray Latin", () => {
		expect(HINDI_PASSAGES.length).toBeGreaterThanOrEqual(6);
		expect(new Set(HINDI_PASSAGES.map((p) => p.id)).size).toBe(HINDI_PASSAGES.length);
		for (const p of HINDI_PASSAGES) {
			expect(p.text).toMatch(/^[\u0900-\u097F ,\-]+$/);
			expect(p.text.endsWith("।")).toBe(true);
		}
	});

	it("supplies enough text for every timer without repeating a passage", () => {
		for (const minutes of [1, 2, 5, 10, 15]) {
			const paragraphs = buildTestParagraphs("library", minutes);
			expect(new Set(paragraphs).size).toBe(paragraphs.length);
			expect(splitWords(paragraphs.join(" ")).length).toBeGreaterThanOrEqual(Math.min(1000, minutes * 70));
		}
	});

	it("repeats custom text and caps it", () => {
		expect(buildCustomParagraphs("एक दो तीन चार पाँच", 1)).toHaveLength(14);
		expect(buildCustomParagraphs("   ", 5)).toEqual([]);
		expect(splitWords(buildCustomParagraphs("शब्द ".repeat(5000), 15).join(" ")).length).toBe(1200);
	});
});
