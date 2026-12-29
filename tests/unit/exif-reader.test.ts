import { describe, expect, test } from "bun:test";
import { allTagRows, hasPhotoMetadata, photoFacts, readableDate, readGps, toDecimal, toDms } from "../../src/lib/image/exif-summary";

const exif = (tags: Record<string, string>) => ({
	exif: Object.fromEntries(Object.entries(tags).map(([name, description]) => [name, { description }])),
});

describe("photo facts", () => {
	test("the shooting date is DateTimeOriginal, not the later save date", () => {
		const facts = photoFacts(exif({ DateTime: "2024:02:01 09:30:00", DateTimeOriginal: "2023:06:14 18:05:09", OffsetTimeOriginal: "+10:00" }));
		expect(facts).toEqual([
			{ label: "Taken", value: "2023-06-14 18:05:09 (UTC+10:00)" },
			{ label: "Last saved", value: "2024-02-01 09:30:00" },
		]);
	});
	test("a file with only a save date does not claim a shooting date", () => {
		expect(photoFacts(exif({ DateTime: "2024:02:01 09:30:00" }))).toEqual([{ label: "Last saved", value: "2024-02-01 09:30:00" }]);
	});
	test("unset clocks are not dates", () => {
		expect(readableDate("0000:00:00 00:00:00")).toBeNull();
		expect(readableDate("    :  :     :  :  ")).toBeNull();
	});
	test("does not repeat the maker's name", () => {
		expect(photoFacts(exif({ Make: "Canon", Model: "Canon EOS 80D" }))[0].value).toBe("Canon EOS 80D");
		expect(photoFacts(exif({ Make: "NIKON CORPORATION", Model: "NIKON D750" }))[0].value).toBe("NIKON D750");
		expect(photoFacts(exif({ Make: "Apple", Model: "iPhone 13" }))[0].value).toBe("Apple iPhone 13");
	});
});

describe("GPS", () => {
	const sydney = { latitude: -33.8567667, longitude: 151.2153667, altitude: 12.5 };
	test("south and west are negative and read S and W", () => {
		expect(readGps({ gps: { Latitude: -33.8567667, Longitude: 151.2153667, Altitude: 12.5 } })).toEqual(sydney);
		expect(toDecimal(sydney)).toBe("-33.856767, 151.215367");
		// 0.8567667 x 60 = 51.406 minutes; 0.406 x 60 = 24.4 seconds.
		expect(toDms(-33.8567667, "latitude")).toBe(`33° 51' 24.4" S`);
		expect(toDms(-0.1275, "longitude")).toBe(`0° 7' 39.0" W`);
	});
	test("rounding never shows 60 seconds", () => {
		expect(toDms(9.99999999, "latitude")).toBe(`10° 0' 0.0" N`);
	});
	test("missing or impossible positions are null", () => {
		expect(readGps({})).toBeNull();
		expect(readGps({ gps: { Altitude: 5 } })).toBeNull();
		expect(readGps({ gps: { Latitude: Number.NaN, Longitude: 0 } })).toBeNull();
		expect(readGps({ gps: { Latitude: 91, Longitude: 0 } })).toBeNull();
	});
});

test("format facts alone do not count as photo metadata", () => {
	const png = { file: { FileType: { description: "PNG" } }, png: { "Image Width": { description: "10px" } } };
	expect(hasPhotoMetadata(png)).toBe(false);
	expect(allTagRows(png)).toEqual([
		{ group: "File", name: "FileType", value: "PNG" },
		{ group: "PNG", name: "Image Width", value: "10px" },
	]);
	expect(hasPhotoMetadata(exif({ Make: "Canon" }))).toBe(true);
});
