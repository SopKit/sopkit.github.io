/**
 * Payloads and checks for the QR code makers. Pure, apart from `drawnText`,
 * which loads the jsQR decoder to read a finished code back.
 */

export type QrLevel = "L" | "M" | "Q" | "H";

/** Share of the code that can be damaged and still read, from ISO/IEC 18004. */
export const QR_LEVELS: { value: QrLevel; label: string }[] = [
	{ value: "L", label: "L: about 7% damage" },
	{ value: "M", label: "M: about 15% damage" },
	{ value: "Q", label: "Q: about 25% damage" },
	{ value: "H", label: "H: about 30% damage" },
];

/** #rgb or #rrggbb as three numbers, or null. */
export function hexRgb(value: string): [number, number, number] | null {
	const short = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value.trim());
	const full = short ? short.slice(1).map((c) => c + c) : /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value.trim())?.slice(1);
	return full ? (full.map((c) => Number.parseInt(c, 16)) as [number, number, number]) : null;
}

/** Relative luminance as WCAG defines it, 0 for black to 1 for white. */
export function luminance([r, g, b]: [number, number, number]): number {
	const [lr, lg, lb] = [r, g, b].map((c) => {
		const s = c / 255;
		return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function contrast(a: [number, number, number], b: [number, number, number]): number {
	const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
}

export interface QrLook {
	dark: string;
	light: string;
	/** Blank border in modules. */
	margin: number;
	/** Picture width in pixels. */
	size: number;
	/** Modules along one side, without the border. */
	modules: number;
}

/** What makes a code hard to scan, in words. Empty when nothing stands out. */
export function qrWarnings({ dark, light, margin, size, modules }: QrLook): string[] {
	const out: string[] = [];
	const [front, back] = [hexRgb(dark), hexRgb(light)];
	if (front && back) {
		const ratio = contrast(front, back);
		if (ratio < 3) out.push(`The two colours are too close (contrast ${ratio.toFixed(1)} to 1). Choose a darker pattern or a lighter background; 4 to 1 or more is safe.`);
		else if (luminance(front) > luminance(back)) out.push("The pattern is lighter than the background. Some scanner apps cannot read such a code, so swap the two colours if it has to work for everybody.");
	}
	if (margin < 4) out.push(`The blank border is ${margin} modules wide and the QR standard asks for 4. Text or a dark surface right next to the code can stop it from scanning.`);
	const perModule = size / (modules + 2 * margin);
	if (perModule < 3) out.push(`Each square is only ${perModule.toFixed(1)} pixels wide. Make the picture larger or the content shorter.`);
	return out;
}

/** Decode a finished picture with jsQR, a separate library from the one that draws. Null when it cannot be read. */
export async function drawnText(picture: { data: Uint8ClampedArray; width: number; height: number }): Promise<string | null> {
	const { default: jsQR } = await import("jsqr");
	return jsQR(picture.data, picture.width, picture.height)?.data ?? null;
}

function need(valid: unknown, message: string): asserts valid {
	if (!valid) throw new Error(message);
}

export const WIFI_SECURITY = ["WPA / WPA2 / WPA3", "WPA3 only", "WEP (old)", "Open, no password"] as const;

export interface WifiInput {
	ssid: string;
	security: string;
	password: string;
	hidden: boolean;
}

const wifiEscape = (value: string) => value.replace(/[\\;,:"]/g, "\\$&");
const bytes = (value: string) => new TextEncoder().encode(value).length;

/**
 * WIFI: text as phone cameras read it. The Wi-Fi Alliance uses T:WPA for every
 * password network and marks WPA3-only ones with R:1 (WPA3 Specification, section 7).
 */
export function wifiPayload({ ssid, security, password, hidden }: WifiInput): string {
	need(ssid.trim(), "Enter the network name.");
	need(bytes(ssid) <= 32, `A network name holds at most 32 bytes and this one has ${bytes(ssid)}. Copy it from the router or phone settings.`);
	const name = `S:${wifiEscape(ssid)};`;
	const tail = `${hidden ? "H:true;" : ""};`;
	if (security.startsWith("Open")) return `WIFI:T:nopass;${name}${tail}`;
	need(password, "Enter the network password, or choose Open, no password.");
	const length = Array.from(password).length;
	if (security.startsWith("WEP")) {
		const hex = /^[0-9a-f]+$/i.test(password);
		need([5, 13].includes(length) || (hex && [10, 26].includes(length)), `A WEP key has 5 or 13 characters, or 10 or 26 hex digits. This one has ${length}.`);
		return `WIFI:T:WEP;${name}P:${wifiEscape(password)};${tail}`;
	}
	const only3 = security === "WPA3 only";
	// WPA3 itself sets no such limit, but phones and routers keep the 8-character minimum.
	need((length >= 8 && length <= 63) || (length === 64 && /^[0-9a-f]+$/i.test(password)), `A WPA password has 8 to 63 characters. This one has ${length}.`);
	return `WIFI:T:WPA;${only3 ? "R:1;" : ""}${name}P:${wifiEscape(password)};${tail}`;
}

/** Things that are valid but often a mistake. */
export function wifiNotes({ ssid, security, password }: WifiInput): string[] {
	const out: string[] = [];
	if (ssid !== ssid.trim()) out.push("The network name starts or ends with a space. It is kept, because a network name can have one.");
	if (!security.startsWith("Open") && password !== password.trim()) out.push("The password starts or ends with a space. It is kept as typed.");
	if (security === "WPA3 only") out.push("Phones do not all read WPA3-only codes the same way. If one refuses to join, switch the router to WPA2/WPA3 mixed mode and choose the first option here.");
	return out;
}

export interface ContactInput {
	first: string;
	last: string;
	title?: string;
	organization: string;
	phone: string;
	email: string;
	web: string;
	address?: string;
}

/** vCard 3.0 (RFC 2426): text values escaped, web address left alone, lines ended with CRLF. */
export function contactPayload({ first, last, title = "", organization, phone, email, web, address = "" }: ContactInput): string {
	const text = (value: string) => value.trim().replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/[;,]/g, "\\$&");
	const plain = (value: string) => value.replace(/[\r\n]+/g, " ").trim();
	const name = `${first.trim()} ${last.trim()}`.trim();
	need(name, "Enter a first or last name.");
	need(!phone.trim() || /\d/.test(phone), "The phone number has no digits in it.");
	need(!email.trim() || /^\S+@\S+\.\S+$/.test(email.trim()), "The email address looks incomplete. It needs an @ and a domain, such as name@example.com.");
	const link = plain(web);
	const rows: [string, string][] = [
		["TITLE", text(title)],
		["ORG", text(organization)],
		["TEL;TYPE=CELL,VOICE", plain(phone)],
		["EMAIL;TYPE=INTERNET", text(email)],
		// A phone opens the link only when it has a scheme.
		["URL", link && !/^[a-z][a-z\d+.-]*:/i.test(link) ? `https://${link}` : link],
		["ADR;TYPE=WORK", address.trim() ? `;;${text(address)};;;;` : ""],
	];
	return [
		"BEGIN:VCARD",
		"VERSION:3.0",
		`N:${text(last)};${text(first)};;;`,
		`FN:${text(name)}`,
		...rows.filter(([, value]) => value).map(([label, value]) => `${label}:${value}`),
		"END:VCARD",
	].join("\r\n");
}
