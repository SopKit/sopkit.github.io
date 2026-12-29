import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Check a GeoJSON file against the standard RFC 7946: right types, closed areas, coordinates within their range. Many map programs show an empty map when one of these is wrong and give no reason.

## What is checked

- type is one of the nine allowed names, with the right capitals: Point and not point
- An area ends where it began. The first and last position of each ring must be equal, so a square has five positions
- A line has at least two positions, a ring at least four
- Longitude lies between -180 and 180, latitude between -90 and 90
- A feature has geometry and properties, even if one of them is null

## If the map is still empty

The file can be valid and wrong. The most frequent reason is swapped coordinates: 18.52, 73.85 are both within the range, and the point lies in the Arctic Ocean instead of Pune. GeoJSON wants longitude first.

The second reason is another coordinate system. Values such as 378512, 2048731 are metres from a national grid and no degrees. The validator reports them as out of range. Convert the data in QGIS to EPSG:4326.

## Direction of areas

RFC 7946 says that the outer ring runs counter-clockwise and holes clockwise. Most programs accept both, and the tool does not insist on it. A few, D3 among them, fill the whole world except your area if the direction does not suit them.`,
	features: [
		"Follows RFC 7946",
		"Checks closed rings and number of positions",
		"Checks the range of coordinates",
		"Names the type if the file is valid",
		"Nothing is uploaded",
	],
	howToUse: {
		name: "How to validate GeoJSON",
		steps: [
			{ name: "Paste the GeoJSON", text: "The complete text." },
			{ name: "Run it", text: "Press Run GeoJSON Validator." },
			{ name: "Correct the fault", text: "Close rings and check the order of coordinates first." },
			{ name: "Look at a map", text: "Open the file in geojson.io to see whether it is in the right place." },
		],
	},
	faqs: [
		{ question: "Is a list of points valid GeoJSON?", answer: "Not by itself. It needs a type, for example MultiPoint." },
		{ question: "May I add my own fields?", answer: "Yes. Best put them into properties." },
		{ question: "What about the field crs?", answer: "It is from an older version. RFC 7946 has removed it, and data is always in WGS 84." },
		{ question: "How large may a file be?", answer: "Some megabytes work well. Beyond that, use a program such as QGIS." },
	],
	seoDescription: "Validate GeoJSON against RFC 7946: types, closed rings, number of positions and coordinate ranges, with reasons why a map stays empty.",
};
