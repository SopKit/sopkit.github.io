import { describe, expect, test } from "bun:test";
import { decodeXml, gpxToFeatures, readGpx, writeFeatures } from "../../src/lib/geo/gpx";

const point = (lat: number, lon: number, second: number, hr?: number) => `<trkpt lat="${lat}" lon="${lon}"><ele>${200 + second}</ele><time>2026-05-01T06:00:0${second}Z</time>${hr ? `<extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>${hr}</gpxtpx:hr><gpxtpx:cad>80</gpxtpx:cad></gpxtpx:TrackPointExtension><power>210</power></extensions>` : ""}</trkpt>`;
const gpx = (body: string) => `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1" xmlns:gpxtpx="x"><metadata><name>File</name><time>2026-05-01T06:00:00Z</time></metadata>${body}</gpx>`;
const lines = { shape: "lines" as const, recorded: true };

describe("gpx-to-geojson", () => {
	test("puts longitude first and keeps elevation, name and symbol of a waypoint", () => {
		const { features } = gpxToFeatures(readGpx(gpx('<wpt lat="28.61" lon="77.21"><ele>216</ele><time>2026-05-01T06:00:00Z</time><name>Caf&#233; &amp; stop</name><sym>Flag</sym><link href="https://example.com/a?b=1&amp;c=2"><text>Site</text></link></wpt>')), lines);
		expect(features).toEqual([{ type: "Feature", properties: { name: "Café & stop", sym: "Flag", links: [{ href: "https://example.com/a?b=1&c=2", text: "Site" }], time: "2026-05-01T06:00:00Z" }, geometry: { type: "Point", coordinates: [77.21, 28.61, 216] } }]);
	});

	test("reads the url element of GPX 1.0", () => {
		expect(readGpx('<gpx version="1.0"><wpt lat="1" lon="2"><url>https://example.com/</url><urlname>Page</urlname></wpt></gpx>').waypoints[0].info).toEqual({ links: [{ href: "https://example.com/", text: "Page" }] });
	});

	test("turns a track into a line with times and sensor values in step with the coordinates", () => {
		const [track] = gpxToFeatures(readGpx(gpx(`<trk><name>Ride</name><type>cycling</type><trkseg>${point(28.6, 77.1, 0, 101)}${point(28.7, 77.2, 1)}</trkseg></trk>`)), lines).features;
		expect(track.geometry).toEqual({ type: "LineString", coordinates: [[77.1, 28.6, 200], [77.2, 28.7, 201]] });
		expect(track.properties).toEqual({ _gpxType: "trk", name: "Ride", type: "cycling", coordinateProperties: { times: ["2026-05-01T06:00:00Z", "2026-05-01T06:00:01Z"], heart: [101, null], cads: [80, null], powers: [210, null] } });
	});

	test("keeps pauses as separate lines and routes apart from tracks", () => {
		const converted = gpxToFeatures(readGpx(gpx(`<rte><name>Plan</name><rtept lat="1" lon="2"/><rtept lat="3" lon="4"/></rte><trk><trkseg>${point(1, 1, 0)}${point(2, 2, 1)}</trkseg><trkseg>${point(3, 3, 2)}</trkseg><trkseg>${point(4, 4, 3)}${point(5, 5, 4)}</trkseg></trk>`)), lines);
		expect(converted.features.map((f) => [f.geometry.type, f.properties._gpxType])).toEqual([["LineString", "rte"], ["MultiLineString", "trk"]]);
		expect((converted.features[1].geometry.coordinates as unknown[][]).length).toBe(2);
		expect(converted.shortSegments).toBe(1);
	});

	test("can write every recorded point as its own feature, or leave out what was recorded", () => {
		const read = readGpx(gpx(`<trk><name>Ride</name><trkseg>${point(28.6, 77.1, 0, 101)}${point(28.7, 77.2, 1)}</trkseg></trk>`));
		const { features } = gpxToFeatures(read, { shape: "points", recorded: true });
		expect(features[0]).toEqual({ type: "Feature", properties: { track: "Ride", point: 1, time: "2026-05-01T06:00:00Z", ele: 200, hr: 101, cad: 80, power: 210 }, geometry: { type: "Point", coordinates: [77.1, 28.6, 200] } });
		expect(gpxToFeatures(read, { shape: "lines", recorded: false }).features[0].properties).toEqual({ _gpxType: "trk", name: "Ride" });
	});

	test("keeps the finished part of a file that was cut off, and counts unusable points", () => {
		const whole = gpx(`<trk><trkseg>${point(1, 1, 0)}${point(2, 2, 1)}${point(3, 3, 2)}</trkseg></trk>`);
		const cut = readGpx(whole.slice(0, whole.indexOf("<ele>202")));
		expect([cut.cutOff, cut.lines[0].segments[0].length]).toEqual([true, 2]);
		expect(readGpx(gpx('<wpt lat="95" lon="1"/><wpt lon="1"/><wpt lat="5" lon="1"/>'))).toMatchObject({ badPoints: 2, cutOff: false });
	});

	test("reads the encoding named in the file and names other formats", () => {
		const latin = Uint8Array.from('<?xml version="1.0" encoding="ISO-8859-1"?><gpx><wpt lat="1" lon="2"><name>Café</name></wpt></gpx>', (c) => c.charCodeAt(0));
		expect(readGpx(decodeXml(latin)).waypoints[0].info.name).toBe("Café");
		expect(() => readGpx("<kml></kml>")).toThrow("KML");
		expect(() => readGpx("hello")).toThrow("no GPX data");
		expect(() => decodeXml(Uint8Array.from("\u000e\u0010\u0000\u0000\u0000\u0000\u0000\u0000.FIT", (c) => c.charCodeAt(0)))).toThrow("FIT file");
	});

	test("writes valid JSON with one feature per line", () => {
		const text = writeFeatures(gpxToFeatures(readGpx(gpx('<wpt lat="1" lon="2"/><wpt lat="3" lon="4"/>')), lines).features);
		expect(JSON.parse(text).features.length).toBe(2);
		expect(text.split("\n").length).toBe(5);
		expect(JSON.parse(writeFeatures([]))).toEqual({ type: "FeatureCollection", features: [] });
	});
});
