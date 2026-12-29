/** Marriage and job biodata: the fields, a made-up example and the A4 page built from them. */

import { escapeHtml } from "@/lib/files/print-frame";
import { longDate } from "@/lib/writers/draft";

export type BioMode = "marriage" | "job";
export type BioTheme = "maroon" | "rose" | "navy" | "plain";

export interface BioField {
	key: string;
	label: string;
	kind?: "date" | "area" | "phone" | "email";
	hint?: string;
}

export interface BioSection {
	id: string;
	title: string;
	fields: BioField[];
}

export type BioValues = Record<string, string>;

export interface BioData {
	mode: BioMode;
	theme: BioTheme;
	/** Line at the top, such as a prayer. Empty for none. */
	motto: string;
	/** Picture as a data address, or empty. */
	photo: string;
	values: BioValues;
	/** Section ids the visitor switched off. */
	hidden: string[];
}

const PERSONAL: BioField[] = [
	{ key: "name", label: "Full name" },
	{ key: "dob", label: "Date of birth", kind: "date" },
];
const CONTACT: BioField[] = [
	{ key: "phone", label: "Phone", kind: "phone" },
	{ key: "email", label: "Email", kind: "email" },
	{ key: "address", label: "Address" },
];
const EXTRA: BioField = { key: "extra", label: "Other details", kind: "area", hint: "One on each line, as Label: value" };

export const BIO_SECTIONS: Record<BioMode, BioSection[]> = {
	marriage: [
		{
			id: "personal",
			title: "Personal details",
			fields: [
				...PERSONAL,
				{ key: "tob", label: "Time of birth" },
				{ key: "pob", label: "Place of birth" },
				{ key: "height", label: "Height" },
				{ key: "complexion", label: "Complexion" },
				{ key: "blood", label: "Blood group" },
				{ key: "tongue", label: "Mother tongue" },
				{ key: "community", label: "Religion and community" },
				{ key: "diet", label: "Diet" },
			],
		},
		{
			id: "horoscope",
			title: "Horoscope",
			fields: [
				{ key: "rashi", label: "Rashi" },
				{ key: "nakshatra", label: "Nakshatra" },
				{ key: "gotra", label: "Gotra" },
				{ key: "manglik", label: "Manglik" },
			],
		},
		{
			id: "work",
			title: "Education and work",
			fields: [
				{ key: "education", label: "Education" },
				{ key: "occupation", label: "Occupation" },
				{ key: "employer", label: "Works at" },
				{ key: "income", label: "Yearly income" },
			],
		},
		{
			id: "family",
			title: "Family",
			fields: [
				{ key: "father", label: "Father" },
				{ key: "fatherWork", label: "Father's occupation" },
				{ key: "mother", label: "Mother" },
				{ key: "motherWork", label: "Mother's occupation" },
				{ key: "siblings", label: "Brothers and sisters" },
				{ key: "native", label: "Native place" },
			],
		},
		{ id: "contact", title: "Contact", fields: [{ key: "contactPerson", label: "Contact person" }, ...CONTACT] },
		{ id: "more", title: "More", fields: [EXTRA] },
	],
	job: [
		{
			id: "personal",
			title: "Personal details",
			fields: [
				...PERSONAL,
				{ key: "father", label: "Father's name" },
				{ key: "nationality", label: "Nationality" },
				{ key: "languages", label: "Languages known" },
				{ key: "marital", label: "Marital status" },
			],
		},
		{ id: "contact", title: "Contact", fields: CONTACT },
		{ id: "goal", title: "Career objective", fields: [{ key: "objective", label: "Career objective", kind: "area" }] },
		{ id: "study", title: "Education", fields: [{ key: "studies", label: "Education", kind: "area", hint: "One qualification on each line, with school, year and marks" }] },
		{ id: "jobs", title: "Work experience", fields: [{ key: "experience", label: "Work experience", kind: "area" }] },
		{ id: "skills", title: "Skills", fields: [{ key: "skills", label: "Skills", kind: "area" }] },
		{ id: "more", title: "More", fields: [EXTRA] },
		{
			id: "sign",
			title: "Declaration",
			fields: [
				{ key: "declaration", label: "Declaration", kind: "area" },
				{ key: "place", label: "Place" },
				{ key: "date", label: "Date", kind: "date" },
			],
		},
	],
};

export const BIO_EXAMPLE: BioValues = {
	name: "Rohan Kulkarni",
	dob: "1997-08-15",
	tob: "8:45 am",
	pob: "Nashik, Maharashtra",
	height: "5 ft 9 in (175 cm)",
	blood: "B+",
	tongue: "Marathi",
	diet: "Vegetarian",
	rashi: "Simha",
	nakshatra: "Magha",
	gotra: "Kashyap",
	manglik: "No",
	education: "B.E. Mechanical, Pune",
	occupation: "Design engineer",
	employer: "A pump manufacturer in Pune",
	income: "₹9 lakh",
	father: "Mr. Suresh Kulkarni",
	fatherWork: "Retired bank officer",
	mother: "Mrs. Meena Kulkarni",
	motherWork: "School teacher",
	siblings: "One younger sister, studying",
	native: "Sinnar, Nashik district",
	contactPerson: "Mr. Suresh Kulkarni (father)",
	phone: "98200 00000",
	email: "kulkarni.family@example.com",
	address: "Gangapur Road, Nashik 422013",
	nationality: "Indian",
	languages: "Marathi, Hindi, English",
	marital: "Unmarried",
	objective: "To work as a design engineer where I can use my experience with pumps and pressure parts.",
	studies: "B.E. Mechanical, 2019, 68%\nHSC, 2015, 74%\nSSC, 2013, 82%",
	experience: "Design engineer, pump manufacturer, Pune, 2021 to now\nTrainee engineer, machine shop, Nashik, 2019 to 2021",
	skills: "AutoCAD, SolidWorks, reading GD&T drawings, supplier visits",
	declaration: "I declare that the details above are true to the best of my knowledge.",
	place: "Nashik",
};

export const THEMES: { value: BioTheme; label: string; ink: string }[] = [
	{ value: "maroon", label: "Maroon with border", ink: "#7a1f1f" },
	{ value: "rose", label: "Rose with border", ink: "#a3315c" },
	{ value: "navy", label: "Navy with border", ink: "#1f3a68" },
	{ value: "plain", label: "Black, no border", ink: "#222222" },
];

export const BIO_CSS = `
.bio{background:#fff;color:#1a1a1a;font:14px/1.5 Georgia,"Times New Roman","Noto Serif","Noto Serif Devanagari",serif;text-align:left;padding:22px 26px;overflow-wrap:anywhere}
.bio.framed{border:3px double var(--ink)}
.bio p,.bio h2,.bio h3,.bio dl,.bio dd{margin:0;color:inherit;font-family:inherit;font-size:inherit;letter-spacing:normal}
.bio .motto{text-align:center;color:var(--ink);font-weight:700;margin-bottom:8px}
.bio h2{text-align:center;color:var(--ink);font-size:22px;font-weight:700;line-height:1.25;letter-spacing:.04em;margin-bottom:10px}
.bio .top{display:flex;flex-wrap:wrap-reverse;gap:14px 18px;align-items:flex-end}
.bio .top>section{flex:1 1 240px;min-width:0;margin-top:0}
.bio .photo{flex:none;width:118px;height:148px;object-fit:cover;border:1px solid var(--ink)}
.bio section{margin-top:14px}
.bio h3{font-size:14px;font-weight:700;line-height:1.3;color:var(--ink);border-bottom:1px solid var(--ink);padding-bottom:2px;margin-bottom:5px;break-after:avoid}
.bio dl div{display:flex;gap:10px;break-inside:avoid}
.bio dt{flex:0 0 38%;max-width:170px;color:#555}
.bio dd{flex:1 1 0;min-width:0}
.bio .text{white-space:pre-line}
.bio .sign{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-top:26px;break-inside:avoid}
.bio .sign span{border-top:1px solid #333;padding:3px 18px 0}
`;

export const BIO_PRINT_CSS = `@page{size:A4;margin:12mm}${BIO_CSS}.bio{min-height:272mm;font-size:15px}.bio h2{font-size:25px}.bio h3{font-size:15.5px}`;

/** Lines typed as "Label: value". A line without a colon becomes plain text. */
export function extraLines(text: string): { label: string; value: string }[] {
	return text
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean)
		.map((line) => {
			const colon = line.indexOf(":");
			return colon > 0 && colon < 40 ? { label: line.slice(0, colon).trim(), value: line.slice(colon + 1).trim() } : { label: "", value: line };
		});
}

const shownValue = (field: BioField, value: string) => (field.kind === "date" ? longDate(value) || value : value.trim());

/** The page as HTML. Empty fields and empty sections are left out; everything typed is escaped. */
export function bioHtml(data: BioData): string {
	const theme = THEMES.find((t) => t.value === data.theme) ?? THEMES[0];
	const value = (key: string) => (data.values[key] ?? "").trim();
	const row = (label: string, text: string) => `<div>${label ? `<dt>${escapeHtml(label)}</dt>` : ""}<dd>${escapeHtml(text)}</dd></div>`;
	const blocks: string[] = [];
	for (const section of BIO_SECTIONS[data.mode]) {
		if (data.hidden.includes(section.id) || section.id === "sign") continue;
		const rows: string[] = [];
		const texts: string[] = [];
		for (const field of section.fields) {
			if (field.key === "name" || !value(field.key)) continue;
			if (field.key === "extra") rows.push(...extraLines(value("extra")).map((line) => row(line.label, line.value)));
			else if (field.kind === "area") texts.push(`<p class="text">${escapeHtml(value(field.key))}</p>`);
			else rows.push(row(field.label, shownValue(field, value(field.key))));
		}
		if (rows.length || texts.length) blocks.push(`<section><h3>${escapeHtml(section.title)}</h3>${rows.length ? `<dl>${rows.join("")}</dl>` : ""}${texts.join("")}</section>`);
	}
	const photo = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(data.photo) ? `<img class="photo" src="${data.photo}" alt="">` : "";
	const [first = "", ...rest] = blocks;
	let sign = "";
	if (data.mode === "job" && !data.hidden.includes("sign")) {
		const place = [value("place") && `Place: ${value("place")}`, value("date") && `Date: ${longDate(value("date"))}`].filter(Boolean).map((line) => escapeHtml(String(line))).join("<br>");
		sign = `${value("declaration") ? `<section><h3>Declaration</h3><p class="text">${escapeHtml(value("declaration"))}</p></section>` : ""}<div class="sign"><p>${place}</p><span>Signature</span></div>`;
	}
	const motto = data.mode === "marriage" && data.motto.trim() ? `<p class="motto">${escapeHtml(data.motto.trim())}</p>` : "";
	return `<div class="bio${data.theme === "plain" ? "" : " framed"}" style="--ink:${theme.ink}">${motto}<h2>${escapeHtml(value("name") || "Your name")}</h2><div class="top">${first}${photo}</div>${rest.join("")}${sign}</div>`;
}

/** Read a saved draft. Throws with a sentence for the visitor when it is not one. */
export function readDraft(text: string): BioData {
	let raw: unknown;
	try {
		raw = JSON.parse(text);
	} catch {
		throw new Error("This file is not a saved biodata. Choose the .json file you saved here.");
	}
	const data = raw as Partial<BioData>;
	if (!data || typeof data !== "object" || !data.values || typeof data.values !== "object" || (data.mode !== "marriage" && data.mode !== "job")) {
		throw new Error("This file is not a saved biodata. Choose the .json file you saved here.");
	}
	return {
		mode: data.mode,
		theme: THEMES.some((t) => t.value === data.theme) ? (data.theme as BioTheme) : "maroon",
		motto: typeof data.motto === "string" ? data.motto : "",
		photo: typeof data.photo === "string" ? data.photo : "",
		values: Object.fromEntries(Object.entries(data.values).filter((entry): entry is [string, string] => typeof entry[1] === "string")),
		hidden: Array.isArray(data.hidden) ? data.hidden.filter((id): id is string => typeof id === "string") : [],
	};
}
