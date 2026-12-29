/**
 * @file src/lib/image/exif-summary.ts
 * @description Turns the grouped output of `ExifReader.load(data, { expanded: true })`
 * into the facts a person looks for: when, with what, and where a photo was
 * taken. Pure; tested in tests/unit/exif-reader.test.ts.
 */

interface RawTag {
	description?: unknown;
	value?: unknown;
}
export type ExpandedTags = Record<string, Record<string, RawTag | number | undefined> | undefined>;

export interface GpsPosition {
	/** Signed decimal degrees: south and west are negative. */
	latitude: number;
	longitude: number;
	/** Metres, negative below sea level. */
	altitude: number | null;
}

export interface PhotoFact {
	label: string;
	value: string;
}

export interface TagRow {
	group: string;
	name: string;
	value: string;
}

const GROUP_LABEL: Record<string, string> = {
	exif: "EXIF",
	gps: "GPS",
	iptc: "IPTC",
	xmp: "XMP",
	icc: "Color profile",
	file: "File",
	jfif: "JFIF",
	png: "PNG",
	pngFile: "PNG",
	pngText: "PNG text",
	riff: "WebP",
	gif: "GIF",
	photoshop: "Photoshop",
	composite: "Calculated",
	makerNotes: "Maker notes",
};

/** Groups a camera or an editor wrote, as opposed to facts about the file format itself. */
const PHOTO_GROUPS = ["exif", "gps", "iptc", "xmp", "makerNotes"];

function describe(tags: ExpandedTags, name: string): string | null {
	const tag = tags.exif?.[name];
	if (!tag || typeof tag === "number") return null;
	const text = String(tag.description ?? "").replace(/\0/g, "").trim();
	return text && text !== "undefined" ? text : null;
}

/** "2023:06:14 18:05:09" becomes "2023-06-14 18:05:09"; unset cameras write zeros or spaces, which is no date. */
export function readableDate(text: string | null, offset: string | null = null): string | null {
	const match = text?.match(/^(\d{4})[:-](\d{2})[:-](\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)/);
	if (!match || match[1] === "0000" || match[2] === "00") return null;
	return `${match[1]}-${match[2]}-${match[3]} ${match[4]}${offset ? ` (UTC${offset})` : ""}`;
}

export function readGps(tags: ExpandedTags): GpsPosition | null {
	const { Latitude: latitude, Longitude: longitude, Altitude: altitude } = (tags.gps ?? {}) as Record<string, unknown>;
	if (typeof latitude !== "number" || typeof longitude !== "number") return null;
	if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
	if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
	return { latitude, longitude, altitude: typeof altitude === "number" && Number.isFinite(altitude) ? altitude : null };
}

/** 33.8567667 south becomes 33° 51' 24.4" S. */
export function toDms(value: number, axis: "latitude" | "longitude"): string {
	const tenths = Math.round(Math.abs(value) * 36000);
	const degrees = Math.floor(tenths / 36000);
	const minutes = Math.floor((tenths % 36000) / 600);
	const seconds = ((tenths % 600) / 10).toFixed(1);
	const letter = axis === "latitude" ? (value < 0 ? "S" : "N") : value < 0 ? "W" : "E";
	return `${degrees}° ${minutes}' ${seconds}" ${letter}`;
}

/** Six decimals is about 11 cm on the ground, finer than any phone records. */
export const toDecimal = (gps: GpsPosition): string => `${gps.latitude.toFixed(6)}, ${gps.longitude.toFixed(6)}`;

function cameraName(make: string | null, model: string | null): string | null {
	if (!make || !model) return model ?? make;
	// Many makers repeat their name in the model: "Canon" + "Canon EOS 80D".
	return model.toLowerCase().startsWith(make.toLowerCase().split(" ")[0]) ? model : `${make} ${model}`;
}

export function photoFacts(tags: ExpandedTags): PhotoFact[] {
	const taken = readableDate(describe(tags, "DateTimeOriginal"), describe(tags, "OffsetTimeOriginal"));
	const saved = readableDate(describe(tags, "DateTime"));
	const exposure = describe(tags, "ExposureTime");
	const focal = describe(tags, "FocalLength");
	const focal35 = describe(tags, "FocalLengthIn35mmFilm");
	const facts: [string, string | null][] = [
		["Taken", taken],
		["Last saved", saved && saved !== taken ? saved : null],
		["Camera", cameraName(describe(tags, "Make"), describe(tags, "Model"))],
		["Lens", describe(tags, "LensModel")],
		["Shutter speed", exposure ? `${exposure.replace(/\s*s$/, "")} s` : null],
		["Aperture", describe(tags, "FNumber")],
		["ISO", describe(tags, "ISOSpeedRatings") ?? describe(tags, "PhotographicSensitivity")],
		["Focal length", focal ? `${focal}${focal35 ? ` (${focal35.replace(/\s*mm$/, "")} mm on 35 mm film)` : ""}` : null],
		["Flash", describe(tags, "Flash")],
		["Software", describe(tags, "Software")],
		["Artist", describe(tags, "Artist")],
		["Copyright", describe(tags, "Copyright")],
	];
	return facts.filter((fact): fact is [string, string] => fact[1] !== null).map(([label, value]) => ({ label, value }));
}

export const hasPhotoMetadata = (tags: ExpandedTags): boolean =>
	PHOTO_GROUPS.some((group) => Object.keys(tags[group] ?? {}).length > 0);

export function allTagRows(tags: ExpandedTags): TagRow[] {
	const rows: TagRow[] = [];
	for (const [group, entries] of Object.entries(tags)) {
		// `pngFile` is a second copy of what `png` already lists.
		if (group === "Thumbnail" || (group === "pngFile" && tags.png) || !entries || typeof entries !== "object") continue;
		for (const [name, tag] of Object.entries(entries)) {
			if (tag === undefined || tag === null || name === "_raw") continue;
			const value = typeof tag === "object" ? String(tag.description ?? "") : String(tag);
			if (!value || value === "undefined") continue;
			rows.push({ group: GROUP_LABEL[group] ?? group, name, value });
		}
	}
	return rows;
}
