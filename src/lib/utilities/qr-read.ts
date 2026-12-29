// Pure helpers for the QR code reader: which sizes to try, contrast repair, and
// turning the decoded text into labelled fields.

export interface ScanPass {
	/** Longest side of the picture handed to the decoder, in pixels. */
	maxSide: number;
	/** Stretch the greys to full black and white first. */
	stretch: boolean;
}

/**
 * The decoder reads fixed 8-pixel blocks, so a 12-megapixel photo has modules
 * that are too large and too noisy for it. Smaller copies read better, and pale
 * prints need their contrast stretched. The order puts the cheap wins first.
 */
export function scanPasses(width: number, height: number): ScanPass[] {
	const side = Math.max(width, height);
	const sizes = side > 1800 ? [1000, 1800, 600, 2600] : side > 1000 ? [side, 1000, 600] : side < 300 ? [side, side * 3] : [side, 600];
	const unique = [...new Set(sizes)];
	return [...unique.map((maxSide) => ({ maxSide, stretch: false })), ...unique.map((maxSide) => ({ maxSide, stretch: true }))];
}

/** Grey the picture and stretch its 1st to 99th percentile to 0-255, in place. False when the picture is one flat tone. */
export function stretchContrast(rgba: Uint8ClampedArray): boolean {
	const histogram = new Uint32Array(256);
	const pixels = rgba.length / 4;
	for (let i = 0; i < rgba.length; i += 4) {
		const grey = Math.round(rgba[i] * 0.2126 + rgba[i + 1] * 0.7152 + rgba[i + 2] * 0.0722);
		rgba[i] = grey;
		histogram[grey]++;
	}
	const cut = pixels * 0.01;
	let low = 0;
	let seen = 0;
	while (low < 255 && seen + histogram[low] <= cut) seen += histogram[low++];
	let high = 255;
	seen = 0;
	while (high > 0 && seen + histogram[high] <= cut) seen += histogram[high--];
	if (high - low < 3) return false;
	const scale = 255 / (high - low);
	for (let i = 0; i < rgba.length; i += 4) {
		const value = (rgba[i] - low) * scale;
		rgba[i] = value;
		rgba[i + 1] = value;
		rgba[i + 2] = value;
	}
	return true;
}

export type QrKind = "Web link" | "Wi-Fi network" | "Contact card" | "Email" | "Phone number" | "Text message" | "Map location" | "UPI payment" | "Calendar event" | "Plain text";

export interface QrContent {
	kind: QrKind;
	fields: { label: string; value: string }[];
	/** Something worth reading before acting on the code. */
	caution?: string;
}

/** Split WIFI: fields on unescaped semicolons and undo the backslash escapes. */
function wifiFields(body: string): Record<string, string> {
	const out: Record<string, string> = {};
	let current = "";
	const parts: string[] = [];
	for (let i = 0; i < body.length; i++) {
		if (body[i] === "\\" && i + 1 < body.length) {
			current += body[i] + body[++i];
		} else if (body[i] === ";") {
			parts.push(current);
			current = "";
		} else current += body[i];
	}
	if (current) parts.push(current);
	for (const part of parts) {
		const colon = part.indexOf(":");
		if (colon > 0) out[part.slice(0, colon).toUpperCase()] = part.slice(colon + 1).replace(/\\(.)/g, "$1");
	}
	return out;
}

function vcardFields(text: string): { label: string; value: string }[] {
	const labels: Record<string, string> = { FN: "Name", ORG: "Organisation", TITLE: "Job title", TEL: "Phone", EMAIL: "Email", URL: "Website", ADR: "Address" };
	const fields: { label: string; value: string }[] = [];
	let familyGiven = "";
	// Long vCard lines are folded: a line that starts with a space continues the one before.
	for (const line of text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/)) {
		const colon = line.indexOf(":");
		if (colon < 1) continue;
		const key = line.slice(0, colon).split(";")[0].split(".").pop()?.toUpperCase() ?? "";
		const value = line
			.slice(colon + 1)
			.replace(/\\n/gi, ", ")
			.replace(/\\([,;\\])/g, "$1")
			.trim();
		if (!value) continue;
		if (key === "N") familyGiven = value.split(";").slice(0, 2).reverse().filter(Boolean).join(" ");
		else if (labels[key]) fields.push({ label: labels[key], value: key === "ADR" || key === "ORG" ? value.split(";").filter(Boolean).join(", ") : value });
	}
	if (familyGiven && !fields.some((field) => field.label === "Name")) fields.unshift({ label: "Name", value: familyGiven });
	return fields;
}

const decode = (value: string) => {
	try {
		return decodeURIComponent(value.replace(/\+/g, " "));
	} catch {
		return value;
	}
};

function linkCaution(url: URL): string | undefined {
	if (url.username || url.password) return `The part before the @ is not the site. This link opens ${url.hostname}.`;
	if (/^(\d{1,3}\.){3}\d{1,3}$/.test(url.hostname) || url.hostname.startsWith("[")) return "This link goes to a bare number address, not a named site.";
	if (url.hostname.split(".").some((part) => part.startsWith("xn--"))) return "The site name uses letters from another alphabet that can look like ordinary ones.";
	if (url.protocol === "http:") return "This link is not encrypted (http, not https). Do not type a password or card number there.";
	return undefined;
}

export function describeQr(text: string): QrContent {
	const value = text.trim();
	if (/^wifi:/i.test(value)) {
		const wifi = wifiFields(value.slice(5));
		const open = !wifi.T || /^nopass$/i.test(wifi.T);
		return {
			kind: "Wi-Fi network",
			fields: [
				{ label: "Network name", value: wifi.S ?? "" },
				{ label: "Password", value: open ? "None (open network)" : (wifi.P ?? "") },
				{ label: "Security", value: open ? "Open" : wifi.T },
				...(/^true$/i.test(wifi.H ?? "") ? [{ label: "Hidden network", value: "Yes" }] : []),
			],
		};
	}
	if (/^begin:vcard/i.test(value)) return { kind: "Contact card", fields: vcardFields(value) };
	if (/^mecard:/i.test(value)) {
		const card = wifiFields(value.slice(7));
		return {
			kind: "Contact card",
			fields: [
				["Name", card.N?.split(",").reverse().join(" ").trim()],
				["Phone", card.TEL],
				["Email", card.EMAIL],
				["Website", card.URL],
			]
				.filter((pair): pair is [string, string] => Boolean(pair[1]))
				.map(([label, v]) => ({ label, value: v })),
		};
	}
	if (/^begin:vevent|^begin:vcalendar/i.test(value)) {
		const pick = (key: string) => value.match(new RegExp(`^${key}[^:\\n]*:(.*)$`, "im"))?.[1]?.trim();
		return {
			kind: "Calendar event",
			fields: [
				["Event", pick("SUMMARY")],
				["Starts", pick("DTSTART")],
				["Ends", pick("DTEND")],
				["Place", pick("LOCATION")],
			]
				.filter((pair): pair is [string, string] => Boolean(pair[1]))
				.map(([label, v]) => ({ label, value: v })),
		};
	}
	if (/^upi:\/\/pay\?/i.test(value)) {
		const query = new URLSearchParams(value.slice(value.indexOf("?") + 1));
		const rows: [string, string | null][] = [
			["Pays to", query.get("pa")],
			["Name in the code", query.get("pn")],
			["Amount", query.get("am") ? `${query.get("cu") ?? "INR"} ${query.get("am")}` : null],
			["Note", query.get("tn")],
		];
		return {
			kind: "UPI payment",
			fields: rows.filter((row): row is [string, string] => Boolean(row[1])).map(([label, v]) => ({ label, value: v })),
			caution: "Paying with this code sends money. You never need to scan a code or enter your PIN to receive money. Trust the name your UPI app shows, not the name in the code.",
		};
	}
	if (/^mailto:/i.test(value) || /^matmsg:/i.test(value)) {
		if (/^matmsg:/i.test(value)) {
			const mail = wifiFields(value.slice(7));
			return {
				kind: "Email",
				fields: [
					{ label: "To", value: mail.TO ?? "" },
					{ label: "Subject", value: mail.SUB ?? "" },
					{ label: "Message", value: mail.BODY ?? "" },
				].filter((field) => field.value),
			};
		}
		const [to, query = ""] = value.slice(7).split("?");
		const params = new URLSearchParams(query.replace(/\+/g, "%2B"));
		return {
			kind: "Email",
			fields: [
				{ label: "To", value: decode(to) },
				{ label: "Subject", value: params.get("subject") ?? "" },
				{ label: "Message", value: params.get("body") ?? "" },
			].filter((field) => field.value),
		};
	}
	if (/^tel:/i.test(value)) return { kind: "Phone number", fields: [{ label: "Number", value: value.slice(4) }] };
	if (/^sms(to)?:/i.test(value)) {
		const body = value.replace(/^sms(to)?:/i, "");
		const [number, message = ""] = body.includes("?") ? [body.split("?")[0], new URLSearchParams(body.split("?")[1]).get("body") ?? ""] : [body.split(":")[0], body.split(":").slice(1).join(":")];
		return { kind: "Text message", fields: [{ label: "To", value: number }, ...(message ? [{ label: "Message", value: message }] : [])] };
	}
	if (/^geo:/i.test(value)) {
		const [latitude, longitude] = value.slice(4).split(/[?;]/)[0].split(",");
		return { kind: "Map location", fields: [{ label: "Latitude", value: latitude ?? "" }, { label: "Longitude", value: longitude ?? "" }] };
	}
	if (/^https?:\/\//i.test(value)) {
		try {
			const url = new URL(value);
			return { kind: "Web link", fields: [{ label: "Site", value: url.hostname }], caution: linkCaution(url) };
		} catch {
			// Falls through to plain text.
		}
	}
	return { kind: "Plain text", fields: [] };
}

/** Saved results come from storage the visitor can edit, so trust nothing about their shape. */
export function parseHistory(stored: string | null): string[] {
	if (!stored) return [];
	try {
		const list: unknown = JSON.parse(stored);
		return Array.isArray(list) ? list.filter((item): item is string => typeof item === "string").slice(0, 10) : [];
	} catch {
		return [];
	}
}
