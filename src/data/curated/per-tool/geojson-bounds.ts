import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Find the corners of a GeoJSON file: the smallest and largest longitude and latitude, and how many positions it has. Map programs need these four numbers to zoom to your data.

## The result

[2.35151, 48.85668, 4.90414, 52.36757] means west, south, east, north. This is the order of the field bbox in GeoJSON, and you can put the list into your file as it is.

Other programs want another order:

- Leaflet: [[south, west], [north, east]], latitude first
- Mapbox and MapLibre: [[west, south], [east, north]]
- Overpass and many search services: south, west, north, east

A wrong order is a common reason for an empty map, so compare with a place you know.

## A quick check of the data

The corners show faults at a glance. If all your shops are in Maharashtra, the longitude must lie between 72 and 81. A 0 in the result means that a point without coordinates was saved as 0,0, a place in the Atlantic that map makers jokingly call Null Island. A longitude below 40 and a latitude above 70 hint at swapped values.

## Across the date line

For data around Fiji or eastern Russia, the simple smallest and largest values are misleading: from -179 to 179 is nearly the whole world, though the points lie close together. The standard writes such a box with west larger than east. This tool gives the plain extremes, so correct it by hand there.`,
	features: [
		"West, south, east and north",
		"Ready for the field bbox",
		"Number of positions",
		"All types of geometry, collections too",
		"No digits are lost",
	],
	howToUse: {
		name: "How to get a bounding box",
		steps: [
			{ name: "Paste the GeoJSON", text: "A whole collection or one shape." },
			{ name: "Run it", text: "Press Run GeoJSON Bounds." },
			{ name: "Check the corners", text: "Compare them with the region you expect." },
			{ name: "Use the numbers", text: "Change the order to what your map program wants." },
		],
	},
	faqs: [
		{ question: "Is the centre of the box the centre of my data?", answer: "Only roughly. One far point moves it a lot." },
		{ question: "Are heights included?", answer: "No, only longitude and latitude." },
		{ question: "What is a bbox for?", answer: "Programs can see from it whether a file is needed for a part of the map, without reading all of it." },
		{ question: "How do I add a margin?", answer: "Subtract and add a small number, for instance 0.01 degrees, about 1 km." },
	],
	seoDescription: "Get the bounding box of a GeoJSON file as west, south, east and north, with the number of positions and the order other map programs expect.",
};
