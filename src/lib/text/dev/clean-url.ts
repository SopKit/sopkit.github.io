/** Takes tracking parameters out of links. The rest of each address stays byte for byte as it was. */

const TRACKING = new RegExp(
	`^(?:${[
		"utm_\\w+", "fbclid", "fb_\\w+", "gclid", "gclsrc", "gbraid", "wbraid", "dclid", "gad_\\w+", "srsltid", "_gl", "_ga", "_ga_\\w+", "_gac_\\w+", "msclkid", "yclid", "ysclid", "ymclid", "ttclid", "twclid", "li_fat_id", "epik",
		"igsh", "igshid", "mc_cid", "mc_eid", "mkt_tok", "_hsenc", "_hsmi", "__hs\\w+", "hsa_\\w+", "hsctatracking", "vero_id", "vero_conv", "oly_enc_id", "oly_anon_id", "rb_clickid", "s_cid", "wickedid", "_openstat", "_kx", "irclickid", "irgwc",
		"mtm_\\w+", "pk_\\w+", "piwik_\\w+", "matomo_\\w+", "sc_\\w*cid", "scid", "ml_subscriber(?:_hash)?", "dm_i", "ef_id", "s_kwcid", "trk_\\w+", "cmpid", "bsft_\\w+",
	].join("|")})$`,
	"i",
);

/** Names that track on one site and mean something else on others. */
const BY_SITE: [RegExp, RegExp][] = [
	[/(?:^|\.)(?:youtube\.com|youtu\.be|spotify\.com)$/, /^(?:si|feature|pp|nd)$/i],
	[/(?:^|\.)(?:twitter\.com|x\.com)$/, /^(?:s|t|ref_src|ref_url)$/i],
	[/(?:^|\.)tiktok\.com$/, /^(?:_r|_t|is_from_webapp|sender_device|is_copy_url)$/i],
	[/(?:^|\.)linkedin\.com$/, /^(?:trk|trackingid|refid|lipi|rcm)$/i],
	[/(?:^|\.)amazon\.[a-z.]+$/, /^(?:ref_?|pd_rd_\w+|pf_rd_\w+|qid|sr|crid|sprefix|content-id|_encoding|dib|dib_tag|psc)$/i],
	[/(?:^|\.)(?:facebook\.com|instagram\.com)$/, /^(?:mibextid|__cft__.*|__tn__|rdid|share_url|ig_\w+)$/i],
];

export interface CleanedUrl {
	url: string;
	removed: string[];
}

const nameOf = (pair: string) => {
	const name = pair.split("=")[0].replace(/\+/g, " ");
	try {
		return decodeURIComponent(name);
	} catch {
		return name;
	}
};

export function cleanUrl(address: string, { all = false, keep = "", remove = "" } = {}): CleanedUrl {
	const text = address.trim();
	let host = "";
	try {
		host = new URL(text).hostname.toLowerCase();
	} catch {
		throw new Error(`"${text.slice(0, 80)}" is not a full address. It has to start with https:// or http://.`);
	}
	const list = (value: string) => value.split(/[\s,]+/).filter(Boolean).map((name) => name.toLowerCase());
	const kept = list(keep);
	const extra = list(remove);
	const [front, hash = ""] = text.split(/(#.*)/s);
	const at = front.indexOf("?");
	if (at < 0) return { url: text, removed: [] };
	const removed: string[] = [];
	const rest = front.slice(at + 1).split("&").filter((pair) => {
		const name = nameOf(pair);
		const known = kept.includes(name.toLowerCase()) ? false : all || extra.includes(name.toLowerCase()) || TRACKING.test(name) || BY_SITE.some(([site, names]) => site.test(host) && names.test(name));
		if (known && pair) removed.push(name);
		return !known && pair !== "";
	});
	return { url: `${front.slice(0, at)}${rest.length ? `?${rest.join("&")}` : ""}${hash}`, removed };
}

/** One address on each line. */
export function cleanUrls(input: string, options: { all?: boolean; keep?: string; remove?: string } = {}) {
	const lines = input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
	if (!lines.length) throw new Error("Paste a link that starts with https:// or http://.");
	const cleaned = lines.map((line) => cleanUrl(line, options));
	const names = [...new Set(cleaned.flatMap((item) => item.removed))];
	return [
		{ name: lines.length === 1 ? "Clean link" : "Clean links", text: cleaned.map((item) => item.url).join("\n") },
		{ name: "Removed", text: names.length ? names.join("\n") : "Nothing. There is no tracking parameter in it." },
	];
}

/** The pairs of a query string, a full address, or a form body. Repeated names stay in order. */
export function readQuery(input: string): { name: string; value: string }[] {
	const text = input.trim();
	if (!text) throw new Error("Paste a query string such as ?name=Ada&page=2, or a full address.");
	const isAddress = /^[a-z][a-z\d+.-]*:\/\//i.test(text) || /^[^?&=]*\?/.test(text);
	const query = isAddress ? (text.includes("?") ? text.slice(text.indexOf("?") + 1) : "") : text;
	const pairs = query.split("#")[0].split("&").filter(Boolean);
	if (!pairs.length) throw new Error("There is no query string in it. A query string comes after the question mark.");
	const decode = (part: string) => {
		const spaced = part.replace(/\+/g, " ");
		try {
			return decodeURIComponent(spaced);
		} catch {
			return spaced;
		}
	};
	return pairs.map((pair) => {
		const at = pair.indexOf("=");
		return { name: decode(at < 0 ? pair : pair.slice(0, at)), value: at < 0 ? "" : decode(pair.slice(at + 1)) };
	});
}

export function queryReport(input: string) {
	const pairs = readQuery(input);
	const object: Record<string, string | string[]> = Object.create(null);
	for (const { name, value } of pairs) {
		const before = object[name];
		object[name] = before === undefined ? value : Array.isArray(before) ? [...before, value] : [before, value];
	}
	return [
		{ name: "Parameters", text: pairs.map(({ name, value }) => `${name} = ${value}`).join("\n") },
		{ name: "JSON", text: JSON.stringify(object, null, 2) },
	];
}

export function buildQuery(input: string, { base = "", spaces = "%20" }: { base?: string; spaces?: string }): string {
	const pairs = input.split(/\r?\n/).filter((line) => line.trim()).map((line) => {
		const at = line.indexOf("=");
		return at < 0 ? [line.trim(), ""] : [line.slice(0, at).trim(), line.slice(at + 1).replace(/\r$/, "").trim()];
	});
	if (!pairs.length) throw new Error("Write one name=value on each line.");
	const wrong = pairs.findIndex(([name]) => !name);
	if (wrong >= 0) throw new Error(`Line ${wrong + 1} has no name before the equals sign.`);
	const encode = (part: string) => encodeURIComponent(part).replace(/%20/g, spaces.startsWith("+") ? "+" : "%20");
	const query = pairs.map(([name, value]) => `${encode(name)}=${encode(value)}`).join("&");
	const [address, hash] = base.trim().split(/#(.*)/s);
	if (!address) return query;
	return `${address}${address.includes("?") ? (/[?&]$/.test(address) ? "" : "&") : "?"}${query}${hash ? `#${hash}` : ""}`;
}
