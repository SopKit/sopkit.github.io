import { describe, expect, test } from "bun:test";
import { convertToWkt, readGeojson } from "../../src/lib/geo/wkt";

const plain = { flat: false, format: "lines" as const, srid: "" };
const wkt = (geometry: unknown, options = {}) => convertToWkt(readGeojson(JSON.stringify(geometry)).rows, { ...plain, ...options });

describe("geojson-to-wkt", () => {
	// Pairs from the "Well-known text representation of geometry" article, which follow the OGC examples.
	test.each([
		[{ type: "Point", coordinates: [30, 10] }, "POINT (30 10)"],
		[{ type: "LineString", coordinates: [[30, 10], [10, 30], [40, 40]] }, "LINESTRING (30 10, 10 30, 40 40)"],
		[{ type: "Polygon", coordinates: [[[30, 10], [40, 40], [20, 40], [10, 20], [30, 10]]] }, "POLYGON ((30 10, 40 40, 20 40, 10 20, 30 10))"],
		[{ type: "Polygon", coordinates: [[[35, 10], [45, 45], [15, 40], [10, 20], [35, 10]], [[20, 30], [35, 35], [30, 20], [20, 30]]] }, "POLYGON ((35 10, 45 45, 15 40, 10 20, 35 10), (20 30, 35 35, 30 20, 20 30))"],
		[{ type: "MultiPoint", coordinates: [[10, 40], [40, 30], [20, 20], [30, 10]] }, "MULTIPOINT ((10 40), (40 30), (20 20), (30 10))"],
		[{ type: "MultiLineString", coordinates: [[[10, 10], [20, 20], [10, 40]], [[40, 40], [30, 30], [40, 20], [30, 10]]] }, "MULTILINESTRING ((10 10, 20 20, 10 40), (40 40, 30 30, 40 20, 30 10))"],
		[{ type: "MultiPolygon", coordinates: [[[[30, 20], [45, 40], [10, 40], [30, 20]]], [[[15, 5], [40, 10], [10, 20], [5, 10], [15, 5]]]] }, "MULTIPOLYGON (((30 20, 45 40, 10 40, 30 20)), ((15 5, 40 10, 10 20, 5 10, 15 5)))"],
		[{ type: "GeometryCollection", geometries: [{ type: "Point", coordinates: [40, 10] }, { type: "LineString", coordinates: [[10, 10], [20, 20], [10, 40]] }] }, "GEOMETRYCOLLECTION (POINT (40 10), LINESTRING (10 10, 20 20, 10 40))"],
	])("writes %j", (geometry, expected) => {
		expect(wkt(geometry).text).toBe(`${expected}\n`);
	});

	test("writes elevation, drops it on request, and reports geometries where some positions lack it", () => {
		expect(wkt({ type: "Point", coordinates: [2.3522, 48.8566, 35] }).text).toBe("POINT Z (2.3522 48.8566 35)\n");
		expect(wkt({ type: "Point", coordinates: [2.3522, 48.8566, 35] }, { flat: true }).text).toBe("POINT (2.3522 48.8566)\n");
		const mixed = wkt({ type: "LineString", coordinates: [[1, 2, 3], [4, 5]] });
		expect([mixed.text, mixed.uneven]).toEqual(["LINESTRING (1 2, 4 5)\n", 1]);
	});

	test("accepts the crs member of older files when it means longitude and latitude", () => {
		const point = { type: "Point", coordinates: [1, 2] };
		const named = (name: string) => readGeojson(JSON.stringify({ ...point, crs: { type: "name", properties: { name } } })).crs;
		expect(named("urn:ogc:def:crs:OGC:1.3:CRS84")).toBe("");
		expect(named("EPSG:4326")).toBe("");
		expect(named("urn:ogc:def:crs:EPSG::4326")).toBe("");
		expect(named("urn:ogc:def:crs:EPSG::3857")).toBe("urn:ogc:def:crs:EPSG::3857");
		expect(wkt({ type: "Point", coordinates: [261845, 6250566] }).outside).toBe(1);
	});

	test("keeps properties, feature ids and long numbers in the CSV table", () => {
		const source = '{"type":"FeatureCollection","features":[{"type":"Feature","id":7,"properties":{"parcel":12345678901234567890,"code":"007","tags":["a"],"wkt":"x"},"geometry":{"type":"Point","coordinates":[1,2]}},{"type":"Feature","properties":null,"geometry":null}]}';
		const { table, withoutGeometry } = convertToWkt(readGeojson(source).rows, { ...plain, format: "csv", srid: "4326" });
		expect(table).toEqual([["_wkt", "id", "parcel", "code", "tags", "wkt"], ["SRID=4326;POINT (1 2)", "7", "12345678901234567890", "007", '["a"]', "x"], ["", "", "", "", "", ""]]);
		expect(withoutGeometry).toBe(1);
	});

	test("leaves out broken geometries, says why, and converts the rest", () => {
		const source = ['{"type":"Feature","properties":{},"geometry":{"type":"Point","coordinates":[1,2]}}', '{"type":"Feature","properties":{},"geometry":{"type":"Polygon","coordinates":[[[0,0],[1,0],[1,1],[0,1]]]}}', '{"type":"Feature","properties":{},"geometry":{"type":"Circle","coordinates":[1,2]}}', '{"type":"Feature","properties":{},"geometry":{"type":"LineString","coordinates":[1,2]}}'].join("\n");
		const result = convertToWkt(readGeojson(source).rows, { ...plain, format: "collection" });
		expect(result.text).toBe("GEOMETRYCOLLECTION (POINT (1 2))\n");
		expect(result.broken).toEqual(["Feature 2: a polygon ring does not end where it starts.", 'Feature 3: "Circle" is not a GeoJSON geometry type.', "Feature 4: the coordinates are not nested as this type needs."]);
	});

	test("writes empty geometries and explains other input", () => {
		expect(wkt({ type: "MultiPoint", coordinates: [] }).text).toBe("MULTIPOINT EMPTY\n");
		expect(() => readGeojson("{")).toThrow("not valid JSON");
		expect(() => readGeojson('{"a":1}')).toThrow("not GeoJSON");
		expect(() => readGeojson('{"type":"Topology"}')).toThrow("TopoJSON");
	});
});
