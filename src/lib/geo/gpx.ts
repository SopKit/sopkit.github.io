/** Reads GPX files and writes GeoJSON (RFC 7946). Sensor values use the property names of the toGeoJSON library. */
import { scanXml } from "@/lib/spreadsheet/xml";

export interface GpxPoint {
	/** Longitude, latitude and, when recorded, elevation in metres. */
	position: number[];
	time: string;
	/** Values such as heart rate or cadence, by the element name in the file. */
	sensors: Record<string, number>;
	info: Record<string, unknown>;
}

export interface GpxLine {
	kind: "trk" | "rte";
	info: Record<string, unknown>;
	segments: GpxPoint[][];
}

export interface Gpx {
	waypoints: GpxPoint[];
	lines: GpxLine[];
	/** Points without a usable position. */
	badPoints: number;
	/** The file ends before the closing gpx tag. */
	cutOff: boolean;
}

export interface GeoFeature {
	type: "Feature";
	properties: Record<string, unknown>;
	geometry: { type: string; coordinates: unknown };
}

/** Bytes to text, following the encoding named in the XML declaration. */
export function decodeXml(bytes: Uint8Array): string {
	if (bytes[0] === 0x50 && bytes[1] === 0x4b) throw new Error("This is a ZIP file. Unpack it first and choose the GPX file inside.");
	if (String.fromCharCode(...bytes.slice(8, 12)) === ".FIT") throw new Error("This is a FIT file from a sports watch, not GPX. Export the activity as GPX from the watch maker's site.");
	const start = new TextDecoder("latin1").decode(bytes.slice(0, 200));
	const named = /encoding\s*=\s*["']([\w-]+)["']/.exec(start)?.[1] ?? "utf-8";
	const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? "utf-16le" : bytes[0] === 0xfe && bytes[1] === 0xff ? "utf-16be" : /^utf-?16/i.test(named) ? "utf-8" : named;
	try {
		return new TextDecoder(encoding).decode(bytes);
	} catch {
		return new TextDecoder("utf-8").decode(bytes);
	}
}

const TEXTS = new Set(["name", "desc", "cmt", "src", "sym", "type", "number", "fix", "sat", "hdop", "vdop", "pdop"]);
const NUMERIC = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
const numberOf = (text: string | undefined) => (text !== undefined && NUMERIC.test(text.trim()) ? Number(text) : Number.NaN);

export function readGpx(source: string): Gpx {
	const result: Gpx = { waypoints: [], lines: [], badPoints: 0, cutOff: false };
	const path: string[] = [];
	let line: GpxLine | null = null;
	let segment: GpxPoint[] | null = null;
	let point: (GpxPoint & { valid: boolean }) | null = null;
	let link: Record<string, unknown> | null = null;
	let extension = 0;
	let text = "";
	let closed = false;

	scanXml(source, {
		open(name, attributes) {
			if (path.length === 0 && name !== "gpx") throw new Error(ROOTS[name] ?? `This file starts with <${name.slice(0, 40)}>, not with <gpx>. Choose a GPX file.`);
			path.push(name);
			text = "";
			if (name === "extensions") extension = path.length;
			if (extension) return;
			if (name === "trk" || name === "rte") {
				line = { kind: name, info: {}, segments: [] };
				segment = name === "rte" ? [] : null;
			} else if (name === "trkseg") {
				segment = [];
			} else if (name === "wpt" || name === "trkpt" || name === "rtept") {
				const [lon, lat] = [numberOf(attributes.lon), numberOf(attributes.lat)];
				point = { position: [lon, lat], time: "", sensors: {}, info: {}, valid: Math.abs(lon) <= 180 && Math.abs(lat) <= 90 };
			} else if (name === "link") {
				link = attributes.href ? { href: attributes.href } : null;
			}
		},
		text(value) {
			text += value;
		},
		close(name) {
			// An end tag that does not match closes everything opened after its start tag.
			const at = path.lastIndexOf(name);
			if (at < 0) return;
			path.length = at;
			const value = text.trim();
			text = "";
			if (extension) {
				if (path.length < extension) extension = 0;
				else if (point && NUMERIC.test(value)) point.sensors[name] = Number(value);
				return;
			}
			const owner = path[path.length - 1];
			const target: Record<string, unknown> | undefined = point?.info ?? line?.info;
			switch (name) {
				case "gpx":
					closed = true;
					break;
				case "ele":
					if (point && Number.isFinite(numberOf(value))) point.position[2] = Number(value);
					break;
				case "time":
					if (point) point.time = value;
					break;
				case "link":
					if (link && target) target.links = [...((target.links as unknown[]) ?? []), link];
					link = null;
					break;
				case "wpt":
				case "trkpt":
				case "rtept":
					if (point?.valid) (name === "wpt" ? result.waypoints : segment)?.push(point);
					else if (point) result.badPoints++;
					point = null;
					break;
				case "trkseg":
					if (segment?.length) line?.segments.push(segment);
					segment = null;
					break;
				case "trk":
				case "rte":
					if (segment?.length) line?.segments.push(segment);
					if (line?.segments.length) result.lines.push(line);
					line = null;
					segment = null;
					break;
				// GPX 1.0 has url and urlname instead of link.
				case "url":
					if (value && target) target.links = [{ href: value }];
					break;
				case "urlname":
					if (value && Array.isArray(target?.links)) target.links[0].text = value;
					break;
				default:
					if (!value) break;
					if (owner === "link" && link) link[name] = value;
					else if (TEXTS.has(name) && target && owner !== "metadata") target[name] = value;
			}
		},
	});
	if (path.length === 0 && !closed) throw new Error("There is no GPX data here. A GPX file starts with <gpx> and holds wpt, rte or trk elements.");
	if (!closed) {
		// Recorders that lose power leave the last elements open; keep what was finished.
		result.cutOff = true;
		const [openLine, openSegment] = [line as GpxLine | null, segment as GpxPoint[] | null];
		if (openSegment?.length) openLine?.segments.push(openSegment);
		if (openLine?.segments.length) result.lines.push(openLine);
	}
	return result;
}

const ROOTS: Record<string, string> = {
	kml: "This is a KML file, not GPX. Use the KML to GeoJSON tool.",
	TrainingCenterDatabase: "This is a TCX file, not GPX. Export the activity as GPX and choose that file.",
	html: "This is a web page, not a GPX file. The download may have needed a sign-in.",
};

/** heart, cads, atemps, powers: one array per value, in step with the coordinates. */
const sensorKey = (name: string) => (name === "hr" || name === "heart" || name === "heartrate" ? "heart" : name.endsWith("s") ? name : `${name}s`);

function valuesAlong(segments: GpxPoint[][]): Record<string, unknown> {
	const keys = new Map<string, string>();
	for (const points of segments) for (const p of points) for (const name of Object.keys(p.sensors)) keys.set(name, sensorKey(name));
	const found: Record<string, unknown> = {};
	const spread = (read: (p: GpxPoint) => unknown) => {
		const lists = segments.map((points) => points.map(read));
		return lists.length === 1 ? lists[0] : lists;
	};
	if (segments.some((points) => points.some((p) => p.time))) found.times = spread((p) => p.time || null);
	for (const [name, key] of keys) found[key] = spread((p) => p.sensors[name] ?? null);
	return found;
}

export type GpxShape = "lines" | "points";

export interface Converted {
	features: GeoFeature[];
	/** Segments with a single point, which cannot be drawn as a line. */
	shortSegments: number;
}

export function gpxToFeatures(gpx: Gpx, options: { shape: GpxShape; recorded: boolean }): Converted {
	const features: GeoFeature[] = [];
	let shortSegments = 0;
	const add = (type: string, coordinates: unknown, properties: Record<string, unknown>) => features.push({ type: "Feature", properties, geometry: { type, coordinates } });
	for (const p of gpx.waypoints) add("Point", p.position, { ...p.info, ...(p.time ? { time: p.time } : {}), ...(options.recorded ? p.sensors : {}) });
	for (const line of gpx.lines) {
		if (options.shape === "points") {
			for (const [s, points] of line.segments.entries()) {
				for (const [i, p] of points.entries()) {
					add("Point", p.position, {
						...(line.info.name ? { [line.kind === "trk" ? "track" : "route"]: line.info.name } : {}),
						...(line.segments.length > 1 ? { segment: s + 1 } : {}),
						point: i + 1,
						...p.info,
						...(options.recorded ? { ...(p.time ? { time: p.time } : {}), ...(p.position.length > 2 ? { ele: p.position[2] } : {}), ...p.sensors } : {}),
					});
				}
			}
			continue;
		}
		const segments = line.segments.filter((points) => points.length > 1);
		shortSegments += line.segments.length - segments.length;
		if (segments.length === 0) continue;
		const along = options.recorded ? valuesAlong(segments) : {};
		const coordinates = segments.map((points) => points.map((p) => p.position));
		add(segments.length === 1 ? "LineString" : "MultiLineString", segments.length === 1 ? coordinates[0] : coordinates, {
			_gpxType: line.kind,
			...line.info,
			...(Object.keys(along).length > 0 ? { coordinateProperties: along } : {}),
		});
	}
	return { features, shortSegments };
}

/** One feature per line: valid GeoJSON that stays readable and is far smaller than fully indented JSON. */
export function writeFeatures(features: GeoFeature[]): string {
	return `{"type":"FeatureCollection","features":[${features.length > 0 ? `\n${features.map((f) => JSON.stringify(f)).join(",\n")}\n` : ""}]}\n`;
}
