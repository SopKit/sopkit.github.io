/**
 * Image prompts: Midjourney parameters, and lists of things to leave out.
 *
 * Midjourney, read on 30 December 2026 from archived copies of its help pages:
 * docs.midjourney.com/hc/en-us/articles/32199405667853-Version (parameter table by version)
 * docs.midjourney.com/hc/en-us/articles/32859204029709-Parameter-List
 * docs.midjourney.com/hc/en-us/articles/32173351982093-No
 */

export const VERSIONS = [
	{ value: "9", label: "V9 (default since December 2026)", flag: "--v 9" },
	{ value: "8.2", label: "V8.2", flag: "--v 8.2" },
	{ value: "8.1", label: "V8.1", flag: "--v 8.1" },
	{ value: "7", label: "V7", flag: "--v 7" },
	{ value: "niji 8", label: "Niji 8 (anime)", flag: "--niji 8" },
	{ value: "niji 7", label: "Niji 7 (anime)", flag: "--niji 7" },
	{ value: "none", label: "Another image generator (words only)", flag: "" },
] as const;
export type Version = (typeof VERSIONS)[number]["value"];

/** Which parameters a version accepts. */
export const supports = (version: Version) => ({
	parameters: version !== "none",
	quality: version === "7",
	hd: version === "9" || version === "8.2" || version === "8.1" || version === "niji 8",
	thinking: version === "9",
	draft: version === "9" || version === "7",
	oneWayTile: version === "9",
	/** The official table lists these for V7 to V9 only. */
	weird: !version.startsWith("niji"),
});

export interface MidjourneyOptions {
	subject: string;
	modifiers: string[];
	version: Version;
	ratio: string;
	stylize: number;
	chaos: number;
	weird: number;
	quality: "1" | "2" | "4";
	tile: "" | "--tile" | "--tile x" | "--tile y";
	raw: boolean;
	hd: boolean;
	thinking: boolean;
	draft: boolean;
	exclude: string;
	discord: boolean;
}

export const words = (value: string) => [...new Set(value.split(/[,;\n]/).map((part) => part.trim()).filter(Boolean))];

export function buildMidjourney(options: MidjourneyOptions): { prompt: string; notes: string[] } {
	const { version } = options;
	const can = supports(version);
	const notes: string[] = [];
	const subject = options.subject.trim().replace(/\s+/g, " ").replace(/[\s.,;]+$/, "");
	const text = [subject, ...options.modifiers].filter(Boolean).join(", ");
	if (/(?:^|\s)--?[a-z]+\b/i.test(subject) && /\s--[a-z]/i.test(` ${subject}`)) notes.push("The description already holds a parameter (--). Move it to the settings, because parameters belong at the end.");
	if (/::/.test(subject) && can.parameters) notes.push("Weights written with :: do not work in V7 and later.");
	if (/(?:^|\s)(?:no|without|don't|do not)\s/i.test(subject)) notes.push(can.parameters ? 'Words such as "no" and "without" tend to add the thing. Put it in "Leave out" instead.' : 'Say what should be there instead of what should not: "empty street", not "no people".');
	if (!can.parameters) {
		if (words(options.exclude).length) notes.push("The words under Leave out are not in this prompt. Paste them in the negative prompt box of your generator, if it has one.");
		return { prompt: text, notes };
	}

	const ratio = options.ratio.trim().match(/^(\d{1,4}):(\d{1,4})$/);
	if (!ratio || !Number(ratio[1]) || !Number(ratio[2])) throw new Error("Write the aspect ratio as two whole numbers, such as 16:9.");
	const shape = Math.max(Number(ratio[1]) / Number(ratio[2]), Number(ratio[2]) / Number(ratio[1]));
	const hd = options.hd && can.hd;
	if (shape > (hd ? 4 : 14)) throw new Error(hd ? "HD images go up to 4:1. Choose a squarer shape or turn HD off." : "Midjourney accepts shapes up to 14:1.");

	const parameters = [`--ar ${Number(ratio[1])}:${Number(ratio[2])}`];
	if (options.raw) parameters.push("--raw");
	if (options.stylize !== 100) parameters.push(`--stylize ${options.stylize}`);
	if (options.chaos) parameters.push(`--chaos ${options.chaos}`);
	if (options.weird && can.weird) parameters.push(`--weird ${options.weird}`);
	if (options.quality !== "1" && can.quality) parameters.push(`--q ${options.quality}`);
	if (options.tile) parameters.push(can.oneWayTile ? options.tile : "--tile");
	if (hd) parameters.push("--hd");
	if (options.thinking && can.thinking) parameters.push("--thinking");
	if (options.draft && can.draft) parameters.push("--draft");
	const left = words(options.exclude);
	if (left.length) {
		parameters.push(`--no ${left.join(", ")}`);
		if (left.some((part) => /\s/.test(part))) notes.push("Midjourney's filter reads each word after --no by itself, so --no modern clothing is also read as no clothing. Use single words, or describe what you do want.");
	}
	parameters.push(VERSIONS.find((entry) => entry.value === version)?.flag ?? "");
	return { prompt: `${options.discord ? "/imagine prompt: " : ""}${text}${text ? " " : ""}${parameters.join(" ")}`, notes };
}

/* --------------------------------------------------------- negative prompts */

export interface Unwanted {
	term: string;
	/** Wording for models without a negative prompt. */
	instead: string;
}
export const UNWANTED: { key: string; label: string; hint: string; terms: Unwanted[] }[] = [
	{
		key: "quality",
		label: "Image quality",
		hint: "For photographs and detailed renders.",
		terms: [
			["blurry", "sharp focus throughout"],
			["low quality", "clean, high-quality image"],
			["lowres", "fine detail"],
			["jpeg artifacts", "smooth gradients"],
			["noise", "clean low-ISO look"],
			["overexposed", "balanced exposure with detail in the highlights"],
			["underexposed", "well-lit scene"],
			["oversaturated", "natural colours"],
		].map(([term, instead]) => ({ term, instead })),
	},
	{
		key: "body",
		label: "Hands, faces and bodies",
		hint: "For pictures with people. Leave these out for objects and landscapes.",
		terms: [
			["bad hands", "natural hands with five fingers"],
			["extra fingers", "natural hands with five fingers"],
			["fused fingers", "clearly separated fingers"],
			["extra limbs", "correct human anatomy"],
			["bad anatomy", "correct human anatomy"],
			["deformed", "natural proportions"],
			["asymmetrical eyes", "even, symmetrical eyes"],
			["long neck", "natural proportions"],
		].map(([term, instead]) => ({ term, instead })),
	},
	{
		key: "text",
		label: "Text and marks",
		hint: "For pictures that should hold no lettering.",
		terms: [
			["text", "blank surfaces without lettering"],
			["watermark", "clean, unmarked image"],
			["signature", "clean, unmarked image"],
			["logo", "plain, unbranded surfaces"],
			["username", "clean, unmarked image"],
		].map(([term, instead]) => ({ term, instead })),
	},
	{
		key: "framing",
		label: "Framing",
		hint: "For one complete subject.",
		terms: [
			["cropped", "the whole subject inside the frame"],
			["out of frame", "the whole subject inside the frame"],
			["duplicate", "a single subject"],
			["collage", "one continuous scene"],
			["border", "image reaching all four edges"],
			["cluttered background", "plain, uncluttered background"],
		].map(([term, instead]) => ({ term, instead })),
	},
	{
		key: "style",
		label: "Unwanted styles",
		hint: "For photographs. Do not use these when you want a drawing.",
		terms: [
			["cartoon", "real photograph"],
			["anime", "real photograph"],
			["painting", "real photograph"],
			["3d render", "real photograph"],
			["cgi", "real photograph"],
			["plastic skin", "natural skin texture with visible pores"],
			["airbrushed", "natural skin texture with visible pores"],
		].map(([term, instead]) => ({ term, instead })),
	},
];

export const UNWANTED_PRESETS: { name: string; terms: string[] }[] = [
	{ name: "Portrait photo", terms: ["blurry", "low quality", "bad hands", "extra fingers", "deformed", "asymmetrical eyes", "text", "watermark", "cartoon", "3d render", "plastic skin"] },
	{ name: "Landscape", terms: ["blurry", "low quality", "overexposed", "oversaturated", "text", "watermark", "border", "cartoon", "3d render"] },
	{ name: "Product photo", terms: ["blurry", "noise", "underexposed", "text", "watermark", "logo", "cropped", "duplicate", "cluttered background"] },
	{ name: "Illustration", terms: ["blurry", "low quality", "jpeg artifacts", "text", "watermark", "signature", "cropped", "border"] },
];

export type NegativeTarget = "sd" | "midjourney" | "flux";

export function buildNegative(terms: string[], target: NegativeTarget): string {
	const unique = [...new Set(terms.map((term) => term.trim()).filter(Boolean))];
	if (!unique.length) return "";
	if (target === "midjourney") return `--no ${unique.join(", ")}`;
	if (target === "sd") return unique.join(", ");
	const known = new Map(UNWANTED.flatMap((group) => group.terms.map(({ term, instead }) => [term, instead] as const)));
	return [...new Set(unique.map((term) => known.get(term)).filter(Boolean))].join(", ");
}
/** Own words have no ready positive wording. */
export const withoutWording = (terms: string[]) => {
	const known = new Set(UNWANTED.flatMap((group) => group.terms.map(({ term }) => term)));
	return terms.filter((term) => !known.has(term));
};
