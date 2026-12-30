/** Finds e-mail addresses, links, domain names, phone numbers and IP addresses in any text. */

import { parseIPv4, parseIPv6 } from "../network/address";
import { SECOND_LEVEL_NAMES } from "../network/second-level-names";
import { decodePunycode, SHARED_HOSTS } from "../privacy/host";

export interface Found {
	value: string;
	detail: string;
	count: number;
}

/** File endings that look like the end of a domain name, as in logo@2x.png or notes.txt. */
const FILE_ENDINGS = new Set(
	"png jpg jpeg gif webp svg avif bmp ico css scss js mjs cjs ts tsx jsx json xml html htm php asp aspx jsp pdf doc docx xls xlsx ppt pptx odt ods txt log csv tsv yml yaml toml ini cfg conf env lock exe dll dmg apk msi jar war class java py rb go rs cpp hpp swift kt sql db sqlite bak tmp mp3 mp4 wav avi mkv mov webm woff woff2 ttf otf eot map tar gz tgz rar iso bin dat vue svelte md sh bat ps1".split(" "),
);

/** Endings accepted for names written without https://. Two-letter country endings are checked apart. */
const ENDINGS = new Set(
	"com org net edu gov mil int info biz name pro mobi asia travel jobs coop museum aero cat tel post arpa app dev page blog shop store online site website tech space xyz club live news media agency digital cloud email design studio art photography photos gallery video film music games game world today life family health care doctor fitness food restaurant cafe coffee bar pub wine beer pizza recipes travel tours holiday hotel flights rent house homes property land estate properties city london paris berlin nyc tokyo amsterdam wien koeln hamburg bayern africa eus gal bzh swiss scot wales irish finance money loans credit bank insurance tax accountant accountants legal law lawyer attorney consulting services solutions support systems network software hosting domains codes computer technology academy school college university training courses education institute science engineering energy solar green eco bio farm garden fashion clothing shoes jewelry watch beauty hair makeup skin style luxury vip gold diamonds gifts toys baby kids mom dog pet horse vet auto car cars bike taxi parts tools supply supplies equipment industries construction builders contractors plumbing repair cleaning marketing social community foundation charity ngo ong church bible faith fund ventures capital investments trading market markets exchange cash deals sale discount promo buzz fun cool wtf lol ninja guru expert rocks zone center company group team work works inc ltd llc gmbh limited one top win icu cyou sbs click link bid stream download party trade review reviews date men racing press report wiki directory events show theater tickets football soccer golf run ski surf fish yoga dance band radio audio hiphop moda casa villas immo haus kitchen tienda boutique bargains coupons cheap best plus red blue pink black ink moe monster quest rip sexy sucks vote voto wedding singles dating uno ooo google youtube amazon apple".split(" "),
);

const COUNTRY_ENDINGS =
	/^(?:a[cdefgilmoqrstuwxz]|b[abdefghijmnorstvwyz]|c[acdfghiklmnoruvwxyz]|d[ejkmoz]|e[cegrstu]|f[ijkmor]|g[abdefghilmnpqrstuwy]|h[kmnrtu]|i[delmnoqrst]|j[emop]|k[eghimnprwyz]|l[abcikrstuvy]|m[acdeghklmnopqrstuvwxyz]|n[acefgilopruz]|om|p[aefghklmnrstwy]|qa|r[eosuw]|s[abcdeghijklmnorstuvxyz]|t[cdfghjklmnortvwz]|u[agksyz]|v[aceginu]|w[fs]|y[et]|z[amw])$/;

const LABEL = "[\\p{Script=Latin}\\d](?:[\\p{Script=Latin}\\d-]{0,61}[\\p{Script=Latin}\\d])?";
const HOST = `(?:${LABEL}\\.)+(?:xn--[a-z0-9-]+|[a-z]{2,24})`;

function isRealEnding(host: string, strict: boolean): boolean {
	const ending = host.slice(host.lastIndexOf(".") + 1).toLowerCase();
	if (ending.startsWith("xn--")) return true;
	if (strict && FILE_ENDINGS.has(ending)) return false;
	return ENDINGS.has(ending) || COUNTRY_ENDINGS.test(ending);
}

/** Text copied from a page's source writes & as &amp;. */
const plain = (text: string) => text.replace(/&amp;/gi, "&").replace(/&#64;|&commat;/gi, "@").replace(/&(?:nbsp|lt|gt|quot|#39|apos);/gi, " ");

function tally(found: Iterable<{ value: string; detail: string; key?: string }>): Found[] {
	const seen = new Map<string, Found>();
	for (const { value, detail, key = value } of found) {
		const known = seen.get(key);
		if (known) known.count++;
		else seen.set(key, { value, detail, count: 1 });
	}
	return [...seen.values()];
}

// RFC 5322 also allows & / = ? and |, but in real text these separate an address from what stands before it.
const LOCAL = "\\p{Script=Latin}\\d.!#$%'*+^_{}~`-";
const EMAIL = new RegExp(`(?<![${LOCAL}])[${LOCAL}]+@${HOST}(?![\\p{Script=Latin}\\d-])`, "giu");

// Endings of domains in other scripts. Without a list, the word after an address in Chinese would count as part of it.
const OTHER_ENDINGS =
	"भारतम्|भारोत|भारत|संगठन|कॉम|नेट|ভারত|ভাৰত|বাংলা|భారత్|ભારત|ਭਾਰਤ|ଭାରତ|ഭാരതം|இந்தியா|இலங்கை|சிங்கப்பூர்|ಭಾರತ|ලංකා|بھارت|پاکستان|ایران|السعودية|امارات|مصر|قطر|المغرب|تونس|الجزائر|الاردن|عمان|عراق|فلسطين|سورية|موقع|شبكة|рф|бел|бг|укр|срб|мкд|мон|қаз|ею|онлайн|сайт|орг|ком|дети|москва|рус|ελ|ευ|ישראל|קום|հայ|გე|中国|中國|香港|台湾|台灣|澳門|新加坡|公司|网络|网址|在线|中文网|商城|商店|移动|广告|机构|政务|公益|みんな|コム|ストア|クラウド|セール|グーグル|한국|닷컴|닷넷|삼성|ไทย|คอม";
// One letter that is not Latin, with its vowel signs, a digit or one of the joining signs.
const OTHER = "(?:(?!\\p{Script=Latin})[\\p{L}\\p{M}\\d])";
const OTHER_NAME = `${OTHER}(?:${OTHER}|[._+-](?=${OTHER}))*`;
const OTHER_HOST = `(?:${OTHER}(?:${OTHER}|-(?=${OTHER}))*\\.)+(?:${OTHER_ENDINGS})`;
/** राम@डाकघर.भारत, info@डाकघर.भारत and राम@example.com. The part before @ is Latin or another script, never a mix. */
const OTHER_EMAIL = new RegExp(`(?<![\\p{L}\\p{M}\\d.!#$%'*+^_{}~\`-])(?:${OTHER_NAME}@(?:${OTHER_HOST}|${HOST}(?![\\p{Script=Latin}\\d-]))|[a-z\\d][a-z\\d._+-]*@${OTHER_HOST})`, "giu");

/** The domain is not case-sensitive, and mail services treat the part before @ the same way. */
export function findEmails(text: string): Found[] {
	const found: { value: string; detail: string; index: number }[] = [];
	const readable = plain(text);
	for (const { 0: match, index } of readable.matchAll(EMAIL)) {
		const at = match.lastIndexOf("@");
		const local = match.slice(0, at).replace(/^['`.*_{}~!#$%^-]+|['`.*{}]+$/g, "");
		const host = match.slice(at + 1).toLowerCase();
		if (!local || local.length > 64 || local.includes("..") || FILE_ENDINGS.has(host.slice(host.lastIndexOf(".") + 1))) continue;
		found.push({ value: `${local.toLowerCase()}@${host}`, detail: host, index });
	}
	for (const { 0: match, index } of readable.matchAll(OTHER_EMAIL)) {
		const at = match.lastIndexOf("@");
		// Digits alone before @ were found by the first pattern already.
		if (!/\p{L}/u.test(match.slice(0, at)) && /[a-z]$/i.test(match)) continue;
		found.push({ value: match.toLowerCase(), detail: match.slice(at + 1).toLowerCase(), index });
	}
	return tally(found.sort((a, b) => a.index - b.index));
}

/** Drops the full stop or bracket that belongs to the sentence around a link. */
function trimLink(link: string): string {
	let result = link;
	for (;;) {
		const last = result.slice(-1);
		if (/[.,;:!?'"*_»”’…]/.test(last)) result = result.slice(0, -1);
		else if (")]}".includes(last) && last) {
			const open = "([{"[")]}".indexOf(last)];
			if (result.split(last).length > result.split(open).length) result = result.slice(0, -1);
			else return result;
		} else return result;
	}
}

const FULL_LINK = /\b(?:https?|ftps?|wss?):\/\/[^\s<>"“”`{}|\\^]+/gi;
const BARE_LINK = new RegExp(`(?<![\\p{L}\\d@./:_%+=&#-])${HOST}(?![\\p{L}\\d@_-])(?::\\d{2,5}\\b)?(?:[/?#][^\\s<>"“”\`{}|\\\\^]*)?`, "giu");

/** The address of a link holds xn--mller-kva.de where the text says müller.de. */
const readableHost = (host: string) => host.split(".").map(decodePunycode).join(".").replace(/\.$/, "");

export interface LinkOptions {
	/** Also accept example.com and www.example.com/page. */
	bare?: boolean;
}

interface Link {
	href: string;
	host: string;
	written: string;
}

function links(source: string, bare: boolean): Link[] {
	const text = plain(source);
	const found: (Link & { at: number })[] = [];
	// A Markdown link ends at its bracket even when no space follows: [a](https://b.com)[c](…)
	let rest = "";
	let done = 0;
	const pattern = new RegExp(FULL_LINK);
	for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
		const at = match.index;
		let written = match[0];
		const wrapped = text[at - 1] === "(" || text[at - 1] === "[" || text[at - 1] === "'";
		if (wrapped) {
			const close = text[at - 1] === "(" ? ")" : text[at - 1] === "[" ? "]" : "'";
			let depth = 0;
			for (let i = 0; i < written.length; i++) {
				if (written[i] === "(" && close === ")") depth++;
				else if (written[i] === close && depth-- === 0) {
					written = written.slice(0, i);
					break;
				}
			}
		}
		written = trimLink(written);
		try {
			const url = new URL(written);
			if (url.hostname) found.push({ href: written, host: url.hostname.toLowerCase(), written, at });
		} catch {}
		rest += `${text.slice(done, at)}${" ".repeat(written.length)}`;
		done = at + written.length;
		pattern.lastIndex = done;
	}
	rest += text.slice(done);
	if (bare) {
		for (const match of rest.matchAll(BARE_LINK)) {
			const written = trimLink(match[0]);
			const host = /^[^/?#:]+/.exec(written)?.[0].toLowerCase() ?? "";
			const certain = host.startsWith("www.") || /[/?#]/.test(written);
			if (host.startsWith("www.") ? host.split(".").length > 2 && !FILE_ENDINGS.has(host.split(".")[1]) && isRealEnding(host, false) : isRealEnding(host, !certain)) {
				found.push({ href: `https://${written}`, host, written, at: match.index });
			}
		}
	}
	return found.sort((a, b) => a.at - b.at);
}

/** Links that differ only in the case of the host, or in a missing "/" after it, count as one. */
function linkKey(href: string): string {
	try {
		return new URL(href).href;
	} catch {
		return href;
	}
}

export function findLinks(text: string, { bare = true }: LinkOptions = {}): Found[] {
	return tally(links(text, bare).map(({ href, host }) => ({ value: href, detail: readableHost(host), key: linkKey(href) })));
}

/** example.co.uk for shop.example.co.uk, and name.github.io for a site on a host that gives every customer a name. */
export function mainDomain(host: string): string {
	const labels = host.split(".");
	const shared = SHARED_HOSTS.find((name) => host.endsWith(`.${name}`));
	if (shared) return labels.slice(-shared.split(".").length - 1).join(".");
	const [second, ending] = labels.slice(-2);
	const names = SECOND_LEVEL_NAMES.get(ending);
	// Schools in the UK have one more level: name.county.sch.uk.
	const parts = second === "sch" && ending === "uk" ? 4 : names && (names.has(second) || names.has("*")) ? 3 : 2;
	return labels.slice(-parts).join(".");
}

export interface DomainOptions {
	keepWww?: boolean;
	emails?: boolean;
	/** shop.example.co.uk becomes example.co.uk. */
	main?: boolean;
}

export function findDomains(text: string, { keepWww = false, emails = true, main = false }: DomainOptions = {}): Found[] {
	const name = (host: string) => {
		const readable = readableHost(host);
		return main ? mainDomain(readable) : keepWww ? readable : readable.replace(/^www\.(?=.+\.)/, "");
	};
	const found = links(text, true)
		.filter(({ host }) => host.includes(".") && !parseIPv4(host))
		.map(({ host }) => ({ value: name(host), detail: "link" }));
	const all = tally(found);
	if (!emails) return all;
	const known = new Map(all.map((item) => [item.value, item]));
	for (const { detail, count } of findEmails(text)) {
		const host = name(detail);
		const item = known.get(host);
		if (item) {
			item.count += count;
			if (item.detail === "link") item.detail = "link and e-mail address";
		} else {
			const added = { value: host, detail: "e-mail address", count };
			known.set(host, added);
			all.push(added);
		}
	}
	return all;
}

const PHONE = /(?<![\p{L}\d.,_#=$€£₹%-])(?:\(?\+\s?)?\(?\d+(?:[ \t\u00a0\u202f.\-–/()]{1,3}\d+)*(?:\s?(?:ext\.?|x|extension)\s?\d{1,6})?(?![\p{L}\d%]|[.,:]\d)/giu;

/** Dates, year ranges and IP addresses are made of the same characters as phone numbers. */
function isNoPhone(text: string): boolean {
	return (
		/^\d{4}[-./–]\d{1,2}[-./–]\d{1,2}(?:\D|$)/.test(text) ||
		/^\d{1,2}[-./–]\d{1,2}[-./–](?:19|20)\d\d(?:\D|$)/.test(text) ||
		/^(?:19|20)\d\d\s?[-–/]\s?(?:19|20)\d\d$/.test(text) ||
		/^\d{1,3}(?:\.\d{1,3}){3}$/.test(text) ||
		// 20261230, a date without separators
		/^(?:19|20)\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/.test(text) ||
		// 28.6139391, one number with decimals
		/^[1-9]\d{0,2}\.\d{4,}$/.test(text) ||
		// Aadhaar numbers: twelve digits in three groups of four
		/^[1-9]\d{3}([ -])\d{4}\1\d{4}$/.test(text) ||
		// Payment cards in groups of 4-6-5
		/^3[47]\d\d([ -])\d{6}\1\d{5}$/.test(text) ||
		/^\d{1,3}(?:[ \u00a0\u202f.]\d{3})+$/.test(text) && text.replace(/\D/g, "").length < 10
	);
}

export interface PhoneOptions {
	/** Shortest number of digits. No phone number has more than 15. */
	minimum?: number;
	digitsOnly?: boolean;
}

export function findPhones(text: string, { minimum = 8, digitsOnly = false }: PhoneOptions = {}): Found[] {
	const found: { value: string; detail: string; key: string }[] = [];
	const add = (raw: string) => {
		const [, body, extension] = /^(.*?)(?:\s?(?:ext\.?|x|extension)\s?(\d{1,6}))?$/i.exec(raw) ?? [];
		let written = (body ?? raw).trim();
		if (written.split("(").length > written.split(")").length) written = written.replace("(", "");
		const digits = written.replace(/\D/g, "");
		if (digits.length < minimum || digits.length > 15 || isNoPhone(written) || /^(\d)\1+$/.test(digits)) return;
		const international = written.includes("+");
		const compact = (international ? "+" : "") + (international ? digits.replace(/^(44|49|61|33|31|39)0(?=\d{9,})/, (whole, code: string) => (/\(0\)/.test(written) ? code : whole)) : digits);
		found.push({
			value: digitsOnly ? compact : written.replace(/\s+/g, " "),
			detail: `${compact.replace("+", "").length} digits${international ? ", with country code" : ""}${extension ? `, extension ${extension}` : ""}`,
			key: compact,
		});
	};
	for (const [match] of text.matchAll(PHONE)) {
		if (match.replace(/\D/g, "").length <= 15) {
			add(match);
			continue;
		}
		if (/^\d{4}([ -])\d{4}\1\d{4}\1\d{1,7}$/.test(match)) continue;
		// Two numbers with one space or a slash between them: 98765 43210 91234 56780
		let current = "";
		for (const part of match.split(/\s+|(?<=\d{4})\/(?=\d{4})/)) {
			if (part === "/") {
				if (current.replace(/\D/g, "").length >= 7) add(current);
				current = "";
				continue;
			}
			const joined = `${current} ${part}`.replace(/\D/g, "").length;
			const length = current.replace(/\D/g, "").length;
			if (current && (joined > 15 || length >= 10)) {
				if (length >= 7) add(current);
				current = part;
			} else current = current ? `${current} ${part}` : part;
		}
		// A run of 16 digits or more without a break is a card or an account number.
		if (current) add(current);
	}
	return tally(found);
}

/** The short form of RFC 5952: small letters, no leading zeros, the longest run of zeros as "::". */
export function shortIPv6(groups: number[]): string {
	if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff) {
		return `::ffff:${groups[6] >> 8}.${groups[6] & 255}.${groups[7] >> 8}.${groups[7] & 255}`;
	}
	let start = -1;
	let length = 1;
	for (let i = 0; i < 8; i++) {
		let end = i;
		while (end < 8 && groups[end] === 0) end++;
		if (end - i > length) [start, length] = [i, end - i];
		if (end > i) i = end;
	}
	const text = groups.map((group) => group.toString(16));
	return start < 0 ? text.join(":") : `${text.slice(0, start).join(":")}::${text.slice(start + length).join(":")}`;
}

function rangeV4([a, b, c, d]: number[]): string {
	if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "private";
	if (a === 127) return "loopback";
	if (a === 169 && b === 254) return "link-local";
	if (a === 100 && b >= 64 && b <= 127) return "carrier NAT";
	if ((a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113)) return "documentation";
	if (a === 198 && (b === 18 || b === 19)) return "benchmark tests";
	if (a >= 224 && a <= 239) return "multicast";
	if (a === 255 && b === 255 && c === 255 && d === 255) return "broadcast";
	if (a === 0 || a >= 240) return "reserved";
	return "public";
}

function rangeV6(groups: number[]): string {
	const [a, b] = groups;
	if (groups.slice(0, 7).every((group) => group === 0) && groups[7] <= 1) return groups[7] ? "loopback" : "unspecified";
	if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff) return `IPv4 inside IPv6, ${rangeV4([groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255])}`;
	if ((a & 0xfe00) === 0xfc00) return "unique local (private)";
	if ((a & 0xffc0) === 0xfe80) return "link-local";
	if ((a & 0xff00) === 0xff00) return "multicast";
	if ((a === 0x2001 && b === 0xdb8) || (a === 0x3fff && b < 0x1000)) return "documentation";
	return (a & 0xe000) === 0x2000 ? "public" : "reserved";
}

// A hyphen next to an address belongs to a longer name, except in a range such as 10.0.0.1-10.0.0.9.
const IPV4 = /(?<![\w.:]|(?<!(?<![\w.:-])\d{1,3}(?:\.\d{1,3}){3})-)(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{1,5}))?(\/\d{1,2})?(?!\w|-(?!\d{1,3}(?:\.\d{1,3}){3}(?![\w-]|\.\d))|\.\d)/g;
const IPV6 = /(?<![\w:.])([0-9a-f]{0,4}(?::[0-9a-f]{0,4}){2,8}(?:(?<=:)\d{1,3}(?:\.\d{1,3}){3})?)(?:%[\w.-]+)?(\/\d{1,3})?(?![\w:]|\.\d)/gi;

export interface IpOptions {
	kind?: "all" | "v4" | "v6";
	publicOnly?: boolean;
}

export function findIps(text: string, { kind = "all", publicOnly = false }: IpOptions = {}): Found[] {
	const found: { value: string; detail: string; at: number; scope: string }[] = [];
	if (kind !== "v4") {
		for (const match of text.matchAll(IPV6)) {
			const written = match[1].replace(/(?<!:):$/, "");
			const groups = parseIPv6(written);
			// "::" alone is also a C++ or PHP operator.
			if (!groups || !/[0-9a-f]/i.test(written)) continue;
			const scope = rangeV6(groups);
			found.push({ value: shortIPv6(groups), detail: `IPv6, ${scope}`, scope, at: match.index });
		}
	}
	if (kind !== "v6") {
		for (const match of text.matchAll(IPV4)) {
			const parts = parseIPv4(match[1]);
			if (!parts) continue;
			const scope = rangeV4(parts);
			found.push({ value: match[1], detail: `IPv4, ${scope}`, scope, at: match.index });
		}
	}
	found.sort((a, b) => a.at - b.at);
	return tally(publicOnly ? found.filter(({ scope }) => scope.endsWith("public")) : found);
}

export type FoundOrder = "found" | "alphabet" | "count";

/** 10.0.0.2 comes before 10.0.0.10, and file2 before file10. */
export function sortFound(items: Found[], order: FoundOrder): Found[] {
	if (order === "found") return items;
	const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
	return [...items].sort((a, b) => (order === "count" ? b.count - a.count : 0) || collator.compare(a.value, b.value));
}
