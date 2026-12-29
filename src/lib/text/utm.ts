/** Adds campaign parameters to an address without touching the rest of it. */

export interface UtmValues {
	source: string;
	medium: string;
	campaign: string;
	id: string;
	term: string;
	content: string;
}

export const UTM_NAMES: Record<keyof UtmValues, string> = {
	source: "utm_source",
	medium: "utm_medium",
	campaign: "utm_campaign",
	id: "utm_id",
	term: "utm_term",
	content: "utm_content",
};

/** The full web address that was meant, or an error in plain words. */
export function readWebAddress(input: string): string {
	const text = input.trim();
	if (!text) throw new Error("Enter the address of your page.");
	const scheme = /^([a-z][a-z\d+.-]*):(?!\d)/i.exec(text)?.[1].toLowerCase();
	if (scheme && scheme !== "http" && scheme !== "https") throw new Error(`Links that start with ${scheme}: cannot carry campaign parameters. Use an https:// address.`);
	const address = scheme ? text : `https://${text.replace(/^\/\//, "")}`;
	let host = "";
	try {
		host = new URL(address).hostname;
	} catch {
		throw new Error(`"${text.slice(0, 80)}" is not a web address.`);
	}
	// Some browsers accept a space in the host and write it as %20.
	if (/[%\s]/.test(host) || /\s/.test(text) || (!host.includes(".") && !host.startsWith("[") && host !== "localhost")) throw new Error(`"${text.slice(0, 80)}" is not a web address.`);
	return address;
}

export interface TidyOptions {
	/** Write values in lower case with "_" for spaces. */
	tidy?: boolean;
}

export const tidyValue = (value: string) => value.trim().toLowerCase().replace(/\s+/g, "_");

const nameOf = (pair: string) => {
	const name = pair.split("=")[0];
	try {
		return decodeURIComponent(name).toLowerCase();
	} catch {
		return name.toLowerCase();
	}
};

/** Parameters go in front of the #, and an older value of the same name is replaced. Everything else stays byte for byte. */
export function tagAddress(input: string, values: UtmValues, { tidy = false }: TidyOptions = {}): string {
	const address = readWebAddress(input);
	const hashAt = address.indexOf("#");
	const hash = hashAt < 0 ? "" : address.slice(hashAt);
	const front = hashAt < 0 ? address : address.slice(0, hashAt);
	const queryAt = front.indexOf("?");
	const page = queryAt < 0 ? front : front.slice(0, queryAt);
	const added: string[] = [];
	const names = new Set<string>();
	for (const field of Object.keys(UTM_NAMES) as (keyof UtmValues)[]) {
		const value = tidy ? tidyValue(values[field]) : values[field].trim();
		if (!value) continue;
		names.add(UTM_NAMES[field]);
		added.push(`${UTM_NAMES[field]}=${encodeURIComponent(value.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "\ufffd"))}`);
	}
	const kept = queryAt < 0 ? [] : front.slice(queryAt + 1).split("&").filter((pair) => pair && !names.has(nameOf(pair)));
	const query = [...kept, ...added].join("&");
	// https://example.com needs its slash before the question mark in some older programs.
	const path = /^https?:\/\/[^/]+$/i.test(page) && query ? `${page}/` : page;
	return `${path}${query ? `?${query}` : ""}${hash}`;
}

const PAID = /^(?:.*cp.*|ppc|retargeting|paid.*)$/;
const MAIL = /^e(?:mail|-mail|_mail| mail)$/;

/**
 * Where the default channel report of Google Analytics 4 puts a link, in the order of Google's own list
 * (support.google.com/analytics/answer/9756891). Google also keeps long lists of search, social and video
 * sites, which are not repeated here, so a well-known source can win over this answer.
 */
export function analyticsChannel(source: string, medium: string): string {
	const from = source.trim().toLowerCase();
	const by = medium.trim().toLowerCase();
	if (!from && !by) return "";
	if (by === "cpm") return "Display";
	if (PAID.test(by)) return "Paid Other, or Paid Search, Paid Social or Paid Video for a source that Google knows";
	if (["display", "banner", "expandable", "interstitial"].includes(by)) return "Display";
	if (["social", "social-network", "social-media", "sm", "social network", "social media"].includes(by)) return "Organic Social";
	if (by.includes("video")) return "Organic Video";
	if (by === "organic") return "Organic Search";
	if (["referral", "app", "link"].includes(by)) return "Referral";
	if (MAIL.test(from) || MAIL.test(by)) return "Email";
	if (by === "affiliate") return "Affiliates";
	if (by === "audio") return "Audio";
	if (from === "sms" || by === "sms") return "SMS";
	if (/push$/.test(by) || /mobile|notification/.test(by) || from === "firebase") return "Mobile Push Notifications";
	return "Unassigned";
}

export function utmNotes(values: UtmValues, addresses: string[], tidy: boolean): string[] {
	const notes: string[] = [];
	const missing = (["source", "medium", "campaign"] as const).filter((field) => !values[field].trim()).map((field) => UTM_NAMES[field]);
	if (missing.length) notes.push(`Empty: ${missing.join(", ")}. Google asks for source, medium and campaign in every link. Reports show "(not set)" for a missing one.`);
	if (!tidy && Object.values(values).some((value) => /[A-Z]/.test(value))) notes.push("Capital letters count: Newsletter and newsletter become two rows in the report.");
	const text = Object.values(values).join(" ");
	if (/@/.test(text) && /\S+@\S+\.\S+/.test(text)) notes.push("There is an e-mail address in a value. Google does not allow personal data in Analytics, and everyone who gets the link can read it.");
	if (addresses.some((address) => /[?&]utm_\w+=/i.test(address))) notes.push("The address already had campaign parameters. The ones you filled in here replace them.");
	return notes;
}
