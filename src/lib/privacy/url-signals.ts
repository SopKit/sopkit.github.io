import { decodePunycode, editDistance, splitHost } from "./host";

/** Warning signs that can be read from a web address itself. Nothing here opens the address. */

export type Level = "strong" | "check";
export interface Signal {
	level: Level;
	title: string;
	detail: string;
}
export interface UrlReport {
	/** Where the browser would really go. */
	host: string;
	/** Unicode spelling, if the host uses other scripts. */
	shown: string;
	registered: string;
	path: string;
	signals: Signal[];
	/** A reason for trust that the address itself gives, if any. */
	inFavour: string | null;
}

/** Names that phishing pages like to borrow, with addresses the owners use. `anyCountry` also accepts brand.<country domain>. */
const BRANDS: { name: string; words: string[]; official: string[]; anyCountry?: boolean }[] = [
	{ name: "Google", words: ["google", "gmail", "youtube"], official: ["google.com", "youtube.com", "gmail.com", "google.dev", "googleapis.com", "googleusercontent.com", "googleblog.com", "withgoogle.com"], anyCountry: true },
	{ name: "Amazon", words: ["amazon"], official: ["amazon.com", "amazon.dev", "amazonaws.com", "amazon.jobs", "amazonpay.in"], anyCountry: true },
	{ name: "Facebook", words: ["facebook"], official: ["facebook.com", "facebook.net"] },
	{ name: "Instagram", words: ["instagram"], official: ["instagram.com"] },
	{ name: "WhatsApp", words: ["whatsapp"], official: ["whatsapp.com", "whatsapp.net"] },
	{ name: "Apple", words: ["apple", "icloud"], official: ["apple.com", "icloud.com", "apple.news"] },
	{ name: "Microsoft", words: ["microsoft", "outlook", "office365"], official: ["microsoft.com", "outlook.com", "office365.com", "microsoftonline.com", "office.com"] },
	{ name: "PayPal", words: ["paypal"], official: ["paypal.com", "paypal.me"] },
	{ name: "Netflix", words: ["netflix"], official: ["netflix.com"] },
	{ name: "LinkedIn", words: ["linkedin"], official: ["linkedin.com"] },
	{ name: "Dropbox", words: ["dropbox"], official: ["dropbox.com", "dropboxusercontent.com"] },
	{ name: "Adobe", words: ["adobe"], official: ["adobe.com", "adobe.io"] },
	{ name: "Spotify", words: ["spotify"], official: ["spotify.com", "spotify.link"] },
	{ name: "Flipkart", words: ["flipkart"], official: ["flipkart.com"] },
	{ name: "Paytm", words: ["paytm"], official: ["paytm.com", "paytm.in"] },
	{ name: "PhonePe", words: ["phonepe"], official: ["phonepe.com"] },
];

const SHORTENERS = new Set(["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "rebrand.ly", "cutt.ly", "rb.gy", "shorturl.at", "t.ly", "tiny.cc", "v.gd", "s.id", "lnkd.in", "bl.ink"]);
const LURES = ["login", "signin", "verify", "verification", "secure", "security", "account", "update", "kyc", "refund", "reward", "wallet", "unlock", "suspended", "billing", "support", "otp"];

/** Cyrillic and Greek letters that look like Latin ones. */
const TWINS: Record<string, string> = { а: "a", е: "e", о: "o", р: "p", с: "c", х: "x", у: "y", і: "i", ӏ: "l", ѕ: "s", ј: "j", һ: "h", ԁ: "d", ԛ: "q", ԝ: "w", ɡ: "g", ο: "o", α: "a", ν: "v", ρ: "p", τ: "t", κ: "k" };

/** Turns look-alike letters, digits and letter pairs into the letters they imitate. */
const plain = (label: string) => Array.from(label, (ch) => TWINS[ch] ?? ch).join("").replace(/0/g, "o").replace(/[1|]/g, "l").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t").replace(/rn/g, "m").replace(/vv/g, "w");

/** A known brand on its own domain. */
function isOfficial(host: string): boolean {
	const { registered, label } = splitHost(host);
	return BRANDS.some((brand) => brand.official.includes(registered) || (brand.anyCountry && brand.words.includes(label) && /\.[a-z]{2}$/.test(registered)));
}

function brandSignal(host: string, shown: string): Signal | null {
	const { registered } = splitHost(host);
	const tokens = shown.split(/[.-]/);
	for (const brand of BRANDS) {
		const home = brand.official[0];
		for (const word of brand.words) {
			const inside = word.length > 5 && shown.includes(word);
			if (inside && !tokens.includes(word) && !LURES.some((w) => shown.includes(w))) {
				return { level: "check", title: `Contains the name ${brand.name}`, detail: `The site belongs to whoever registered ${registered}, which is not ${home}. It may be unrelated, or it may be meant to look related.` };
			}
			if (inside || tokens.includes(word)) {
				return { level: "strong", title: `Uses the name ${brand.name} but is not ${home}`, detail: `The word "${word}" is in the address, yet the site belongs to whoever registered ${registered}. Anybody can put a famous name in front of their own domain.` };
			}
			const close = tokens.find((t) => t !== word && t.length >= 5 && (plain(t) === word || plain(t) === plain(word) || (word.length >= 6 && t[0] === word[0] && editDistance(t, word) === 1)));
			if (close) return { level: "strong", title: `"${close}" is one step away from "${word}"`, detail: `A swapped, missing or look-alike character is a common trick. The real address is ${home}.` };
		}
	}
	return null;
}

export function readUrl(raw: string): UrlReport | { error: string } {
	const text = raw.trim();
	if (!text) return { error: "Paste a link to check." };
	if (/^(?:javascript|data|vbscript):/i.test(text)) return { error: "This is not a web address. It is code that would run in your browser. Do not open it." };
	const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text);
	let url: URL;
	try {
		url = new URL(hasScheme ? text : `https://${text}`);
	} catch {
		return { error: "That is not a complete web address. Copy the whole link, for example https://example.com/page." };
	}
	const host = url.hostname.replace(/\.$/, "").toLowerCase();
	const isIp = /^\d+(\.\d+){3}$/.test(host) || host.startsWith("[");
	if (!/^https?:$/.test(url.protocol)) return { error: `This link starts with ${url.protocol} and does not open a normal web page. This tool reads http and https links.` };
	if (!isIp && !host.includes(".")) return { error: "That is not a complete web address. Copy the whole link, for example https://example.com/page." };

	const signals: Signal[] = [];
	const shown = host.split(".").map(decodePunycode).join(".");
	const { registered, sub, sharedHost } = isIp ? { registered: host, sub: "", sharedHost: null } : splitHost(host);

	if (url.username || url.password) {
		signals.push({ level: "strong", title: "The part before @ is a decoy", detail: `A browser ignores "${decodeURIComponentSafe(url.username).slice(0, 60)}" and opens ${host}. Real companies do not send links like this.` });
	}
	if (isIp) signals.push({ level: "strong", title: "A number in place of a name", detail: `The link opens the IP address ${host}. That is normal for your own router, and unusual for a public website.` });

	for (const label of shown.split(".")) {
		if (/[^\x00-\x7f]/.test(label)) {
			const mixed = /[a-z]/i.test(label) && /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(label);
			signals.push(
				mixed
					? { level: "strong", title: "Letters from two alphabets in one word", detail: `"${label}" mixes Latin letters with Cyrillic or Greek ones that look the same. In its raw form the address is ${host}.` }
					: { level: "check", title: "Letters outside a to z", detail: `The address is written as ${host} behind the scenes. That is normal for sites in other languages, and also used to imitate English names.` },
			);
		}
	}

	const official = !isIp && isOfficial(host);
	const brand = isIp || official ? null : brandSignal(host, shown);
	if (brand) signals.push(brand);
	if (SHORTENERS.has(registered)) signals.push({ level: "check", title: "Short link: the real target is hidden", detail: `${registered} forwards to an address you cannot see here. With bit.ly you can add + to the end of the link to see the target first.` });
	if (sharedHost) signals.push({ level: "check", title: "Free hosting", detail: `Anybody can publish under ${sharedHost} in minutes. A bank, shop or government office would use its own domain.` });
	const lures = LURES.filter((w) => shown.split(/[.-]/).includes(w));
	if (lures.length > 0 && !official && !signals.some((s) => s.level === "strong")) signals.push({ level: "check", title: `Pressure words in the address: ${lures.join(", ")}`, detail: "Honest sites use these too, mostly in front of a name you know. Look at the main domain." });
	if ((shown.match(/-/g) ?? []).length >= 3) signals.push({ level: "check", title: "Many hyphens in the domain", detail: "Long hyphenated names are cheap to register and are often made to look official." });
	if (sub.split(".").filter(Boolean).length >= 3) signals.push({ level: "check", title: "Many names in front of the domain", detail: `On a phone only the start of the address may be visible. What counts is the end: ${registered}.` });
	const inner = decodeURIComponentSafe(url.search + url.hash).match(/https?:\/\/([^/&?#\s]+)/i);
	if (inner && inner[1].toLowerCase() !== host) signals.push({ level: "check", title: "Contains a second address", detail: `The link carries ${inner[1]} inside it and may forward you there.` });
	const file = url.pathname.match(/\.(apk|exe|msi|scr|bat|cmd|dmg|iso|js|vbs|zip|rar|7z)$/i);
	if (file) signals.push({ level: "check", title: `Downloads a .${file[1].toLowerCase()} file`, detail: "Open such a file only if you asked for it. Install Android apps from the Play Store, not from an .apk link in a message." });
	if (url.port) signals.push({ level: "check", title: `Uses port ${url.port}`, detail: "Public websites almost never show a port number in links to customers." });
	if (hasScheme && url.protocol === "http:") signals.push({ level: "check", title: "Not encrypted (http)", detail: "Do not type a password or card number on this page. The reverse is not true: https and the padlock do not show that a site is honest." });

	// RBI circular of 22 April 2025: rbi.org.in/scripts/NotificationUser.aspx?Id=12837
	const inFavour = registered.endsWith(".bank.in") ? "The address ends in .bank.in. The Reserve Bank of India set this ending aside for banks, and only IDRBT, the banks' own technology institute, can register names under it." : null;
	// Under a hosting service every name in front belongs to somebody else, so the whole host counts.
	return { host, shown, registered: sharedHost ? host : registered, path: url.pathname === "/" ? "" : url.pathname, signals, inFavour };
}

function decodeURIComponentSafe(text: string): string {
	try {
		return decodeURIComponent(text);
	} catch {
		return text;
	}
}
