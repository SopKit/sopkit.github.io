/** GeoJSON (RFC 7946) to well-known text as defined in OGC Simple Features. */
import { isSafeNumber, parse } from "lossless-json";
import { checkJson } from "@/lib/text/json-doc";

export interface Geometry {
	type: string;
	coordinates?: unknown;
	geometries?: Geometry[];
}

export interface Row {
	id: unknown;
	properties: Record<string, unknown>;
	geometry: Geometry | null;
}

export interface GeojsonInput {
	rows: Row[];
	/** Name of an old-style crs member, unless it means plain longitude and latitude. */
	crs: string;
}

/** Nesting of the coordinates array for each type. */
const DEPTH = new Map([["Point", 0], ["MultiPoint", 1], ["LineString", 1], ["MultiLineString", 2], ["Polygon", 2], ["MultiPolygon", 3]]);
const has = (record: object, key: string) => Object.prototype.hasOwnProperty.call(record, key);

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
/** Numbers with more digits than a double holds, such as long parcel IDs, stay as text. */
const read = (text: string): unknown => parse(text, null, (value) => (isSafeNumber(value) ? Number(value) : value));

export function decodeGeojson(bytes: Uint8Array): string {
	if (bytes[0] === 0x50 && bytes[1] === 0x4b) throw new Error("This is a ZIP file, perhaps a zipped shapefile. Choose a GeoJSON file.");
	const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? "utf-16le" : bytes[0] === 0xfe && bytes[1] === 0xff ? "utf-16be" : "utf-8";
	return new TextDecoder(encoding).decode(bytes);
}

export function readGeojson(source: string): GeojsonInput {
	const text = source.replace(/^\ufeff/, "").trim();
	if (!text) throw new Error("There is no GeoJSON yet. Paste some or choose a file.");
	let values: unknown[];
	try {
		values = [read(text)];
	} catch (error) {
		// Newline-delimited GeoJSON holds one feature per line.
		const lines = text.split(/\r?\n/).map((line) => line.replace(/^\u001e/, "").trim()).filter(Boolean);
		try {
			if (lines.length < 2) throw error;
			values = lines.map(read);
		} catch {
			// One feature on each line: name the line that is wrong, not the second one.
			const bad = lines.length > 1 && checkJson(lines[0]).valid ? lines.findIndex((line) => !checkJson(line).valid) : -1;
			const first = checkJson(bad < 0 ? text : lines[bad]).problems[0];
			throw new Error(`This is not valid JSON. ${first ? `Line ${bad < 0 ? first.line : bad + 1}, column ${first.column}: ${first.message}` : "It could not be read."}`);
		}
	}
	let crs = "";
	const rows = values.flatMap((value): Row[] => {
		if (!isObject(value) || typeof value.type !== "string") throw new Error('This is JSON, but not GeoJSON. GeoJSON has a "type" such as FeatureCollection, Feature or Point.');
		const named = isObject(value.crs) && isObject(value.crs.properties) ? value.crs.properties.name : null;
		if (typeof named === "string" && !/(?:CRS84|EPSG:.*:?4326)$/i.test(named)) crs = named;
		if (value.type === "FeatureCollection") {
			if (!Array.isArray(value.features)) throw new Error("The FeatureCollection has no features list.");
			return value.features.map(rowOf);
		}
		if (value.type === "Topology") throw new Error("This is TopoJSON, not GeoJSON. Convert it to GeoJSON first.");
		return [value.type === "Feature" ? rowOf(value) : { id: undefined, properties: {}, geometry: value as unknown as Geometry }];
	});
	return { rows, crs };
}

function rowOf(value: unknown): Row {
	const feature = isObject(value) ? value : {};
	return { id: feature.id, properties: isObject(feature.properties) ? feature.properties : {}, geometry: isObject(feature.geometry) ? (feature.geometry as unknown as Geometry) : null };
}

export interface WktOptions {
	/** Leave out the third number of every position. */
	flat: boolean;
}

export interface Tally {
	/** Geometries where only some positions have an elevation. */
	uneven: number;
	/** Positions with more than three numbers. */
	extra: number;
	/** Positions that cannot be longitude and latitude in degrees. */
	outside: number;
}

/** Writes one geometry. Throws with a plain reason if it breaks the rules of its type. */
export function geometryToWkt(geometry: Geometry, options: WktOptions, tally: Tally): string {
	const type = geometry?.type;
	if (type === "GeometryCollection") {
		if (!Array.isArray(geometry.geometries)) throw new Error("the GeometryCollection has no geometries list");
		return geometry.geometries.length === 0 ? "GEOMETRYCOLLECTION EMPTY" : `GEOMETRYCOLLECTION (${geometry.geometries.map((g) => geometryToWkt(g, options, tally)).join(", ")})`;
	}
	const depth = DEPTH.get(type) ?? -1;
	if (depth < 0) throw new Error(`"${String(type)}" is not a GeoJSON geometry type`);
	const { coordinates } = geometry;
	if (!Array.isArray(coordinates)) throw new Error("it has no coordinates list");
	const name = type.toUpperCase();
	if (coordinates.length === 0) return `${name} EMPTY`;

	const positions: number[][] = [];
	const collect = (value: unknown, level: number): void => {
		if (!Array.isArray(value)) throw new Error("the coordinates are not nested as this type needs");
		if (level > 0) {
			for (const item of value) collect(item, level - 1);
			return;
		}
		const numbers = value.map((n) => (typeof n === "number" || typeof n === "string" ? Number(n) : Number.NaN));
		if (numbers.length < 2 || !numbers.every(Number.isFinite)) throw new Error("a position is not a list of two or three numbers");
		positions.push(numbers);
	};
	collect(coordinates, depth);

	if (positions.some((p) => p.length > 3)) tally.extra++;
	if (positions.some((p) => Math.abs(p[0]) > 180 || Math.abs(p[1]) > 90)) tally.outside++;
	const deep = positions.filter((p) => p.length > 2).length;
	if (!options.flat && deep > 0 && deep < positions.length) tally.uneven++;
	const size = !options.flat && deep > 0 && deep === positions.length ? 3 : 2;

	let next = 0;
	const position = () => positions[next++].slice(0, size).join(" ");
	const list = (value: unknown[]) => `(${value.map(position).join(", ")})`;
	const line = (value: unknown[]) => {
		if (value.length < 2) throw new Error("a line needs at least two positions");
		return list(value);
	};
	const ring = (value: unknown[]) => {
		const [first, last] = [positions[next], positions[next + value.length - 1]];
		if (value.length < 4) throw new Error("a polygon ring needs at least four positions");
		if (first[0] !== last[0] || first[1] !== last[1]) throw new Error("a polygon ring does not end where it starts");
		return list(value);
	};
	const items = coordinates as unknown[][];
	const body = (() => {
		switch (type) {
			case "Point": return `(${position()})`;
			case "LineString": return line(items);
			// The standard puts every point of a MultiPoint in its own brackets.
			case "MultiPoint": return `(${items.map(() => `(${position()})`).join(", ")})`;
			case "MultiLineString": return `(${items.map(line).join(", ")})`;
			case "Polygon": return `(${items.map(ring).join(", ")})`;
			default: return `(${(items as unknown[][][]).map((polygon) => `(${polygon.map(ring).join(", ")})`).join(", ")})`;
		}
	})();
	return `${name}${size === 3 ? " Z" : ""} ${body}`;
}

export type WktFormat = "lines" | "collection" | "csv";

export interface WktResult extends Tally {
	/** For "lines" and "collection" the text, for "csv" the rows with the column names first. */
	text: string;
	table: string[][];
	written: number;
	/** Features whose geometry is null. */
	withoutGeometry: number;
	/** Reasons for features that were left out. */
	broken: string[];
}

export function convertToWkt(rows: Row[], options: WktOptions & { format: WktFormat; srid: string }): WktResult {
	const tally: Tally = { uneven: 0, extra: 0, outside: 0 };
	const broken: string[] = [];
	const done: { row: Row; wkt: string }[] = [];
	let withoutGeometry = 0;
	for (const [i, row] of rows.entries()) {
		if (!row.geometry) {
			withoutGeometry++;
			// A table keeps the row; a list of geometries has nothing to write.
			if (options.format === "csv") done.push({ row, wkt: "" });
			continue;
		}
		try {
			done.push({ row, wkt: geometryToWkt(row.geometry, options, tally) });
		} catch (error) {
			broken.push(`Feature ${i + 1}: ${error instanceof Error ? error.message : "it could not be read"}.`);
		}
	}
	const prefix = options.srid ? `SRID=${options.srid};` : "";
	const written = done.filter((d) => d.wkt).length;
	const result = { ...tally, broken, withoutGeometry, written, text: "", table: [] as string[][] };
	if (options.format === "csv") {
		const columns = [...new Set(done.flatMap((d) => Object.keys(d.row.properties)))];
		const withId = done.some((d) => d.row.id !== undefined) && !columns.includes("id");
		let geometryColumn = "wkt";
		while (columns.includes(geometryColumn)) geometryColumn = `_${geometryColumn}`;
		const show = (value: unknown) => (value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value));
		result.table = [
			[geometryColumn, ...(withId ? ["id"] : []), ...columns],
			...done.map(({ row, wkt }) => [wkt && prefix + wkt, ...(withId ? [show(row.id)] : []), ...columns.map((column) => (has(row.properties, column) ? show(row.properties[column]) : ""))]),
		];
	} else if (options.format === "collection") {
		result.text = written === 0 ? "" : `${prefix}GEOMETRYCOLLECTION (${done.map((d) => d.wkt).join(", ")})\n`;
	} else {
		result.text = done.map((d) => `${prefix}${d.wkt}\n`).join("");
	}
	return result;
}
