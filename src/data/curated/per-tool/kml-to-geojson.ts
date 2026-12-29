import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a KML file from Google Earth or Google My Maps into GeoJSON for web maps. Points, lines and areas are taken over, with their names and descriptions.

## Getting the KML

In My Maps, open the menu of the map and choose Export to KML/KMZ, then tick KML. In Google Earth on the computer, right-click a folder and choose Save Place As. A KMZ is a KML in a ZIP. Rename it to .zip, unpack it, and take doc.kml.

## What is kept

- Points, lines, areas with holes and mixed groups
- Name and description as properties
- Heights as a third number: 2.3522,48.8566,35 becomes [2.3522, 48.8566, 35]

KML and GeoJSON both write longitude first and both use WGS 84, so nothing has to be computed.

Colours and icons are described differently in the two formats, and a web map gives points its own look anyway. Folders are not kept as a structure, because a FeatureCollection is a flat list.

## Descriptions with HTML

My Maps writes HTML into descriptions, with links and pictures. Such a description becomes an object with the type html and the text as value, so a web map knows what it gets. If the file comes from somebody else, clean the text first and do not put it into your page unchecked.

## Checking

Open the result in geojson.io, or run it through the bounding box tool. Then round the coordinates, since Google exports more digits than anybody needs.`,
	features: [
		"Points, lines, areas and groups",
		"Names and descriptions become properties",
		"Heights are kept",
		"Opens a file or pasted text",
		"Works without a server",
	],
	howToUse: {
		name: "How to convert KML to GeoJSON",
		steps: [
			{ name: "Export the KML", text: "Unpack it first if you have a KMZ." },
			{ name: "Open the KML", text: "Pasting the text works as well." },
			{ name: "Run it", text: "Press Run KML to GeoJSON." },
			{ name: "Test it on a map", text: "Compare the number of places with the original." },
		],
	},
	faqs: [
		{ question: "Can it read KMZ directly?", answer: "No. Unpack it as a ZIP and use the KML inside." },
		{ question: "Why is a network link empty?", answer: "Some KML files only point to an address where the data is. Open the link in Google Earth and save the content." },
		{ question: "Can I go from GeoJSON to KML?", answer: "Not here. QGIS can do it." },
		{ question: "What about tracks from a watch?", answer: "Those are mostly GPX files. There is a converter for them." },
	],
	seoDescription: "Convert KML from Google Earth or My Maps to GeoJSON. Points, lines and areas with names, descriptions and heights, without an upload.",
};
