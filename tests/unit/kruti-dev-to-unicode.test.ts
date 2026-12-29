import { describe, expect, it } from "bun:test";
import { englishWordsIn, hasUnicodeHindi, krutiDevKey, krutiDevToUnicode, unicodeToKrutiDev } from "@/lib/hindi/kruti-dev";
import { LAYOUTS } from "@/lib/typing/hindi-layouts";
import { HINDI_PASSAGES } from "@/lib/typing/hindi-passages";

/**
 * Codes come from two published Alt-code charts for Kruti Dev 010
 * (indiatyping.com/images/hindi-typing-code.pdf and
 * typingbaba.com/blog/hindi-typing-code-krutidev.pdf). The words and sentences
 * marked "gazette" are typed text from Hindi government PDFs that embed the
 * font: the page was read in the font, the codes were copied from the file.
 */
const nfc = (s: string) => s.normalize("NFC");
const toHindi = (pairs: ReadonlyArray<readonly [string, string]>) => {
	for (const [kruti, hindi] of pairs) expect([kruti, krutiDevToUnicode(kruti)]).toEqual([kruti, nfc(hindi)]);
};
const bothWays = (pairs: ReadonlyArray<readonly [string, string]>) => {
	toHindi(pairs);
	for (const [kruti, hindi] of pairs) expect([hindi, unicodeToKrutiDev(hindi)]).toEqual([hindi, { text: kruti, unsupported: [] }]);
};

describe("single pieces", () => {
	it("reads and writes every consonant", () => {
		bothWays([
			["d", "क"], ["[k", "ख"], ["x", "ग"], ["?k", "घ"], ["³", "ङ"], ["p", "च"], ["N", "छ"], ["t", "ज"], [">", "झ"], ["¥", "ञ"],
			["V", "ट"], ["B", "ठ"], ["M", "ड"], ["<", "ढ"], [".k", "ण"], ["r", "त"], ["Fk", "थ"], ["n", "द"], ["/k", "ध"], ["u", "न"],
			["i", "प"], ["Q", "फ"], ["c", "ब"], ["Hk", "भ"], ["e", "म"], [";", "य"], ["j", "र"], ["y", "ल"], ["G", "ळ"], ["o", "व"],
			["'k", "श"], ['"k', "ष"], ["l", "स"], ["g", "ह"],
		]);
	});

	it("reads and writes every vowel", () => {
		bothWays([
			["v", "अ"], ["vk", "आ"], ["b", "इ"], ["bZ", "ई"], ["m", "उ"], ["Å", "ऊ"], ["_", "ऋ"], [",", "ए"], [",s", "ऐ"],
			["vks", "ओ"], ["vkS", "औ"], ["vkW", "ऑ"], ["va", "अं"], ["vk¡", "आँ"],
		]);
	});

	it("reads and writes every vowel sign on क", () => {
		bothWays([
			["dk", "का"], ["fd", "कि"], ["dh", "की"], ["dq", "कु"], ["dw", "कू"], ["Ñ", "कृ"], ["ds", "के"], ["dS", "कै"], ["dks", "को"],
			["dkS", "कौ"], ["dkW", "कॉ"], ["da", "कं"], ["d¡", "कँ"], ["d~", "क्"],
		]);
		toHindi([["d`", "कृ"], ["—", "कृ"], ["d‚", "कॉ"], ["d¨", "को"], ["d©", "कौ"]]);
	});

	it("reads ready-made signs that hold two marks", () => {
		toHindi([
			["Çgnh", "हिंदी"], ["dgÈ", "कहीं"], ["HkrÊ", "भर्ती"], ["ekÆed", "मार्मिक"], ["dk;ks±", "कार्यों"], ["b±V", "ईंट"], ["ikÃ", "पाई"],
		]);
	});

	it("completes half letters with the stroke", () => {
		toHindi([
			["Dk", "क"], ["Xk", "ग"], ["Pk", "च"], ["Tk", "ज"], ["Rk", "त"], ["Uk", "न"], ["Ik", "प"], ["Ck", "ब"], ["Ek", "म"],
			["Yk", "ल"], ["Ok", "व"], ["Lk", "स"], ["{k", "क्ष"], ["Ùk", "त्त"], ["èk", "ध"], ["Ük", "श"],
		]);
	});

	it("reads and writes the joined letters", () => {
		bothWays([
			["{k", "क्ष"], ["=", "त्र"], ["K", "ज्ञ"], ["J", "श्र"], ["|", "द्य"], ["}", "द्व"], [")", "द्ध"], ["í", "द्द"], ["ö", "द्भ"], ["ù", "द्म"],
			["ã", "ह्म"], ["á", "ह्य"], ["à", "ह्न"], ["â", "हृ"], ["ºo", "ह्व"], ["Ùk", "त्त"], ["é", "न्न"], ["ô", "क्क"], ["Dr", "क्त"],
			["ê", "ट्ट"], ["ë", "ट्ठ"], ["ð", "ठ्ठ"], ["ì", "ड्ड"], ["ï", "ड्ढ"],
			["Ø", "क्र"], ["iz", "प्र"], ["Ý", "फ्र"], ["xz", "ग्र"], ["nz", "द्र"], ["Hkz", "भ्र"], ["/kz", "ध्र"], ["Vª", "ट्र"], ["Mª", "ड्र"],
			["Vî", "ट्य"], ["Bî", "ठ्य"], ["Mî", "ड्य"], ["#", "रु"], [":", "रू"],
		]);
		toHindi([
			["ä", "क्त"], ["Ì", "द्द"], ["Í", "ट्ट"], ["Î", "ट्ठ"], ["Ï", "ड्ड"], ["Ô", "ड्ढ"], ["æ", "द्र"], ["Á", "प्र"], ["ç", "प्र"], ["ó", "स्त्र"],
			["˜", "द्भ"], ["–", "दृ"], ["Ò", "भ"], ["Ä", "घ"], ["jk\"Vª", "राष्ट्र"],
		]);
	});

	it("reads digits and punctuation, where the keys do not mean what they print", () => {
		bothWays([
			["0123456789", "0123456789"], ["ƒ„…†‡ˆ‰Š‹å", "१२३४५६७८९०"], ["A", "।"], ["]", ","], ["-", "."], ["&", "-"], ["(", ";"], ["\\", "?"],
			["!", "!"], ["@", "/"], ["$", "+"], ["¾", "="], ["¼d½", "(क)"], ["¿d{kkÀ", "{कक्षा}"], ["ldñ", "सक॰"], ["10%30", "10:30"],
			["^d*", "‘क’"], ["Þdß", "“क”"],
		]);
		toHindi([["Œ", "०"], ["^^d**", "“क”"], ["izkjaHk %&", "प्रारंभ :-"]]);
	});
});

describe("order of ि, reph and dots", () => {
	it("moves ि over the whole cluster it was typed before", () => {
		bothWays([
			["fdrkc", "किताब"], ["fLFkfr", "स्थिति"], ["'kfDr", "शक्ति"], ["f}rh;", "द्वितीय"], ["fØ;k", "क्रिया"], ["fiz;", "प्रिय"],
			["eSfVªd", "मैट्रिक"], ["Hkfo\";", "भविष्य"], ["f'k{kk", "शिक्षा"], ["Ñf\"k", "कृषि"], ["O;fDr", "व्यक्ति"],
			["bfUnjk", "इन्दिरा"], ["fL=;k¡", "स्त्रियाँ"], ["i`fFkoh", "पृथिवी"], ["n`f\"V", "दृष्टि"],
		]);
		toHindi([["fpV~fB;k¡", "चिट्ठियाँ"], ["f=kdks.k", "त्रिकोण"]]);
	});

	it("moves the reph from the end of a syllable to its start", () => {
		bothWays([
			["deZ", "कर्म"], ["dk;Z", "कार्य"], ["fuekZ.k", "निर्माण"], ["o\"kZ", "वर्ष"], ["vFkZ", "अर्थ"], ["vFkkZr~", "अर्थात्"], ["HkrhZ", "भर्ती"],
			["lkeF;Z", "सामर्थ्य"], ["of.kZr", "वर्णित"], ["vkfFkZd", "आर्थिक"], ["fo|kfFkZ;ksa", "विद्यार्थियों"], ["fuokZfpr", "निर्वाचित"],
			["vknzZ", "आर्द्र"], ["o)Zd", "वर्द्धक"], ["dkjZokbZ", "कार्रवाई"], ["oxks±", "वर्गों"],
		]);
		toHindi([["oxksZa", "वर्गों"], ["oxksaZ", "वर्गों"]]);
	});

	it("keeps the dot of a borrowed sound on its letter", () => {
		bothWays([
			["cM+k", "बड़ा"], ["i<+uk", "पढ़ना"], ["lM+d", "सड़क"], ["Qkby", "फाइल"], ["t+ehu", "ज़मीन"], ["T+;knk", "ज़्यादा"], ["yM+fd;k¡", "लड़कियाँ"],
			["[k+cj", "ख़बर"],
		]);
		toHindi([["[+kcj", "ख़बर"], ["ck+r", "ब़ात"]]);
	});

	it("accepts the ways one sign can be typed", () => {
		toHindi([
			["gkWa", "हाँ"], ["gk¡", "हाँ"], ["xk¡o", "गाँव"], ["dSls", "कैसे"], ["csfld", "बेसिक"], ["Fkks", "थो"], ["Fks", "थे"], ["dskbZ", "कोई"],
			["gSaa", "हैं"], ["dzks/k", "क्रोध"], ["Dzks/k", "क्रोध"], ["bZZ", "ई"],
		]);
	});

	it("tells visarga from a colon", () => {
		toHindi([
			["vr%", "अतः"], ["iqu%", "पुनः"], ["nq%[k", "दुःख"], ["izk;%", "प्रायः"], ["uke%", "नाम:"], ["fnukad % 5", "दिनांक : 5"], ["10%30", "10:30"],
		]);
	});
});

describe("words and sentences", () => {
	it("converts the everyday words", () => {
		const words: ReadonlyArray<readonly [string, string]> = [
			["Hkkjr", "भारत"], ["fgUnh", "हिन्दी"], ["fganh", "हिंदी"], ["dk", "का"], ["gS", "है"], ["gSa", "हैं"], ["esa", "में"], ["vkSj", "और"],
			["ugha", "नहीं"], ["ls", "से"], ["ij", "पर"], ["fd;k", "किया"], ["x;k", "गया"], ["xbZ", "गई"], ["Fkk", "था"], ["ds", "के"],
			["fy,", "लिए"], ["gqvk", "हुआ"], ["gksxk", "होगा"], ["cgqr", "बहुत"], ["ge", "हम"], ["vki", "आप"], ["eSa", "मैं"], ["esjk", "मेरा"],
			["uke", "नाम"], ["ns'k", "देश"], ["jkT;", "राज्य"], ["ljdkj", "सरकार"], ["izns'k", "प्रदेश"], ["mÙkj", "उत्तर"], ["fnYyh", "दिल्ली"], ["y[kuÅ", "लखनऊ"],
			["fo|ky;", "विद्यालय"], ["fo|kFkhZ", "विद्यार्थी"], ["f'k{kd", "शिक्षक"], ["ijh{kk", "परीक्षा"], ["Nk=", "छात्र"], ["i=", "पत्र"], ["fp=", "चित्र"], ["{ks=", "क्षेत्र"],
			["Kku", "ज्ञान"], ["foKku", "विज्ञान"], ["Jh", "श्री"], ["Jheku~", "श्रीमान्"], ["Je", "श्रम"], ["le;", "समय"], ["lwpuk", "सूचना"], ["fnukad", "दिनांक"],
			["la[;k", "संख्या"], ["vf/kfu;e", "अधिनियम"], ["fo/kku", "विधान"], ["lHkk", "सभा"], ["vk;ksx", "आयोग"], ["dk;kZy;", "कार्यालय"], ["vko';d", "आवश्यक"], ["fo'ks\"k", "विशेष"],
			["Hkk\"kk", "भाषा"], ["laLd`fr", "संस्कृति"], ["jk\"Vªh;", "राष्ट्रीय"], ["Lora=rk", "स्वतंत्रता"], ["lfefr", "समिति"], ["mís';", "उद्देश्य"], ["izfØ;k", "प्रक्रिया"], ["la'kks/ku", "संशोधन"],
			["eq[;ea=h", "मुख्यमंत्री"], ["cPpk", "बच्चा"], ["vPNk", "अच्छा"], ["ikuh", "पानी"], ["Hkkstu", "भोजन"], ["?kj", "घर"], ["d`i;k", "कृपया"],
			["ân;", "हृदय"], ["czkã.k", "ब्राह्मण"], ["fpà", "चिह्न"], ["vuqPNsn", "अनुच्छेद"], ["O;oLFkk", "व्यवस्था"], ["dEI;wVj", "कम्प्यूटर"], ["_.k", "ऋण"], ["#i;s", "रुपये"], [":i", "रूप"],
		];
		expect(words.length).toBeGreaterThanOrEqual(60);
		toHindi(words);
		for (const [, hindi] of words) expect(krutiDevToUnicode(unicodeToKrutiDev(hindi).text)).toBe(nfc(hindi));
	});

	it("converts sentences", () => {
		toHindi([
			["Hkkjr fdrkc fgUnh", "भारत किताब हिन्दी"],
			["esjk uke jke gSA", "मेरा नाम राम है।"],
			["D;k vki fgUnh tkurs gSa\\", "क्या आप हिन्दी जानते हैं?"],
			// Gazette text: Delhi (June 2026), Uttar Pradesh assembly (March 2025), Himachal Pradesh assembly (November 2026).
			[
				"bu fu;eksa dks dyk] laLd`fr ,oa Hkk\"kk foHkkx] fgUnh vf/kdkjh HkrhZ fu;ekoyh] 2026 dgk tk,A",
				"इन नियमों को कला, संस्कृति एवं भाषा विभाग, हिन्दी अधिकारी भर्ती नियमावली, 2026 कहा जाए।",
			],
			["la?k yksd lsok vk;ksx ds ijke'kZ ls] vkns'k }kjk", "संघ लोक सेवा आयोग के परामर्श से, आदेश द्वारा"],
			["izfrfyfi&fuEufyf[kr dks lwpukFkZ ,oa vko';d dk;kZFkZ izsf\"kr %&", "प्रतिलिपि-निम्नलिखित को सूचनार्थ एवं आवश्यक कार्यार्थ प्रेषित :-"],
			["mÙkj izns'k lfpoky; ds leLr vuqHkkx]", "उत्तर प्रदेश सचिवालय के समस्त अनुभाग,"],
			["fujlu vkSj O;ko`fÙk;kaA", "निरसन और व्यावृत्तियां।"],
			["dfBukb;ksa dks nwj djus dh 'kfDrA", "कठिनाइयों को दूर करने की शक्ति।"],
			["foHkkxh; çksUufr lfefr dh dk;Zokfg;ksa dk iqufoZyksduA", "विभागीय प्रोन्नति समिति की कार्यवाहियों का पुनर्विलोकन।"],
			["¼2½ ;g jkti= esa çdk'ku dh rkjh[k ls ykxw gksxkA", "(2) यह राजपत्र में प्रकाशन की तारीख से लागू होगा।"],
		]);
	});

	it("reads smart quotes the way the rest of the file uses them", () => {
		// The font's own meaning: ’ is ष् and ” is श्.
		toHindi([["fo’k; vkSj “krZ", "विषय और शर्त"], ["fo”ofo|ky;", "विश्वविद्यालय"], ["fo’ks”k", "विशेष"], ["’kgj", "शहर"], ["fo”ks’k", "विशेष"]]);
		// Word replaced the ' and " keys: now ’ is श् and ” is ष्.
		toHindi([["o”kZ dk funs’k vkSj la’kks/ku", "वर्ष का निदेश और संशोधन"], ["Li”V vk’k;", "स्पष्ट आशय"]]);
	});

	it("puts back a sign that PDF copying left behind the comma", () => {
		toHindi([["gS]a", "हैं,"], ["djkjks]a", "करारों,"]]);
	});

	it("reads Windows-1252 bytes that arrived as control characters", () => {
		expect(krutiDevToUnicode("\u0083\u0084\u0085")).toBe("१२३");
	});

	it("leaves Unicode Hindi, spaces and line breaks alone", () => {
		expect(krutiDevToUnicode("")).toBe("");
		expect(krutiDevToUnicode("भारत  \n\tdk")).toBe("भारत  \n\tका");
	});
});

describe("round trip", () => {
	it("returns the typing-test passages unchanged", () => {
		for (const { text } of HINDI_PASSAGES) {
			const { text: kruti, unsupported } = unicodeToKrutiDev(text);
			expect(unsupported).toEqual([]);
			expect(kruti).not.toMatch(/[\u0900-\u097F]/);
			expect(krutiDevToUnicode(kruti)).toBe(nfc(text));
		}
	});

	it("returns every consonant with every sign, alone and under a reph", () => {
		const letters = [..."कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह"];
		const signs = ["", "ा", "ि", "ी", "ु", "ू", "ृ", "े", "ै", "ो", "ौ", "ॉ", "ं", "ँ", "ां", "िं", "ों", "ीं", "्"];
		for (const c of letters) {
			for (const s of signs) {
				for (const lead of ["", "र्"]) {
					const word = lead + c + s;
					expect(krutiDevToUnicode(unicodeToKrutiDev(word).text)).toBe(nfc(word));
				}
			}
		}
	});

	it("returns every pair of joined consonants, with ि and with reph", () => {
		const letters = [..."कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह"];
		for (const a of letters) {
			for (const b of letters) {
				for (const word of [`${a}्${b}`, `${a}्${b}ि`, `${a}्${b}ा`]) {
					expect(krutiDevToUnicode(unicodeToKrutiDev(word).text)).toBe(nfc(word));
				}
			}
		}
	});

	it("returns three-letter clusters found in Hindi", () => {
		for (const w of ["राष्ट्रीय", "स्त्री", "शास्त्र", "लक्ष्मी", "सूक्ष्म", "उज्ज्वल", "इन्द्र", "चन्द्रमा", "मन्त्र्य", "एतद्द्वारा", "ज्योत्स्ना", "मत्स्य", "स्वास्थ्य", "ईर्ष्या", "वर्त्स्य", "कार्त्तिक", "संस्कृत", "श्रृंगार", "शृंगार", "प्रत्यक्ष", "अक्षुण्ण", "विट्ठल", "लट्टू", "गड्ढा", "चट्टान", "आह्लाद", "ह्रास", "जिह्वा", "ब्रह्मा", "मध्याह्न"]) {
			const { text, unsupported } = unicodeToKrutiDev(w);
			expect(unsupported).toEqual([]);
			expect(krutiDevToUnicode(text)).toBe(nfc(w));
		}
	});
});

describe("what the font cannot do", () => {
	it("names characters without a glyph and copies them", () => {
		expect(unicodeToKrutiDev("50% छूट PDF")).toEqual({ text: "50% NwV PDF", unsupported: ["%", "P", "D", "F"] });
		expect(unicodeToKrutiDev("भारत।").unsupported).toEqual([]);
	});

	it("treats straight quotes as pairs", () => {
		expect(unicodeToKrutiDev('"हाँ" और \'ना\'').text).toBe("Þgk¡ß vkSj ^uk*");
	});

	it("spots English in Kruti Dev input and Hindi in it", () => {
		expect(englishWordsIn("vf/kfu;e The Act, 2026 and jkT;")).toEqual(["The", "Act", "and"]);
		expect(englishWordsIn("Hkkjr esa fgUnh dk iz;ksx")).toEqual([]);
		expect(hasUnicodeHindi("fgUnh")).toBe(false);
		expect(hasUnicodeHindi("हिन्दी")).toBe(true);
	});
});

describe("against the Remington GAIL layout of the typing test", () => {
	it("gives the same letter on every letter key except the known ones", () => {
		const differ: string[] = [];
		for (const def of LAYOUTS.remington.rows.flat()) {
			if (!/^Key[A-Z]$/.test(def.code)) continue;
			for (const [latin, out] of [[def.latin, def.base], [def.latinShift, def.shift]] as const) {
				if (krutiDevKey(latin) !== out) differ.push(latin);
			}
		}
		// GAIL has ा on Shift+A, where Kruti Dev has the danda.
		expect(differ).toEqual(["A"]);
	});
});
