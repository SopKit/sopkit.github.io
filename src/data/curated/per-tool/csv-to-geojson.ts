import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a table with coordinates into GeoJSON points for Leaflet, Mapbox, QGIS or geojson.io. Each row becomes a point, and its other columns become the properties.

## The mistake nearly everyone makes

GeoJSON writes longitude first: [73.8567, 18.5204] is Pune. People and Google Maps say latitude first: 18.5204, 73.8567. If places in India land in the Arctic Ocean, the two are swapped. Here you name the columns, so the order in the table does not matter, only that you do not mix up the names.

- Latitude runs from -90 to 90, south to north
- Longitude runs from -180 to 180, west to east

In India, latitude lies between 8 and 37 and longitude between 68 and 97. The larger number is the longitude.

## Form of the numbers

Decimal degrees with a point are needed. 18°31'13"N has to be computed first: 18 + 31/60 + 13/3600 = 18.5203. A value outside the ranges stops the run with the row number.

A column for the height above sea level and one for an ID can be added. Column names are free: lon and lat, x and y, or anything else, as long as you enter them.

## Addresses

A table with addresses and no coordinates cannot be used here. For that, you need a geocoding service, which looks up each address. To check the result, paste it into geojson.io or drop the file onto QGIS.`,
	features: [
		"You choose the coordinate columns",
		"Height and ID as an option",
		"All other columns become properties",
		"Checks the range of each value",
		"Names the row with a fault",
	],
	howToUse: {
		name: "How to convert CSV to GeoJSON",
		steps: [
			{ name: "Load the table", text: "Open the CSV or paste it." },
			{ name: "Name the columns", text: "Enter the headings for longitude and latitude." },
			{ name: "Run it", text: "Press Run CSV to GeoJSON." },
			{ name: "Look at a map", text: "Open points.geojson in a map program and check one place you know." },
		],
	},
	faqs: [
		{ question: "Which coordinate system is used?", answer: "WGS 84, as GPS and Google Maps use it. The GeoJSON standard asks for it." },
		{ question: "Can it make lines or areas?", answer: "No, only points." },
		{ question: "Are numbers in other columns kept as numbers?", answer: "Yes, unless they look like codes." },
		{ question: "How many points can a web map take?", answer: "Some thousand without trouble. For more, group them or use vector tiles." },
	],
	seoDescription: "Convert CSV with latitude and longitude to GeoJSON points for Leaflet, Mapbox and QGIS. Checks the ranges and keeps other columns as properties.",
};
