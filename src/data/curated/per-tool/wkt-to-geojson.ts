import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn Well-Known Text into GeoJSON. Databases such as PostGIS, MySQL and SQL Server print shapes as POINT (2.35 48.86), and web maps need them as JSON.

## What can be read

POINT, LINESTRING, POLYGON, their MULTI forms and GEOMETRYCOLLECTION, one shape on each line. A height, written POINT Z (1 2 3), is kept. The prefix SRID=4326; from PostGIS is accepted. An area must end with the point it started with, in WKT as well as in GeoJSON.

The result can be a FeatureCollection, a GeometryCollection or, for a single shape, the geometry alone. Take the first for Leaflet, Mapbox and QGIS. The properties are empty, since WKT holds only the shape.

## Longitude first

In WKT, the first number is x, so the longitude: POINT (73.8567 18.5204) for Pune. MySQL 8 is an exception and expects latitude first for SRID 4326. If you copy from there, use ST_AsText(shape, 'axis-order=long-lat').

## Metres instead of degrees

Numbers such as 378512 2048731 come from a projected system like UTM. GeoJSON always means degrees in WGS 84. Convert in the database first, in PostGIS with ST_Transform(geom, 4326).

If you have the database at hand, ST_AsGeoJSON(geom) gives GeoJSON at once. This page is for the moment when somebody sends you a line of WKT or a CSV with a column of it, and you want to see where it lies. Copy only the column with the shapes, without its heading and without quotation marks around them.`,
	features: [
		"All seven common types of shapes",
		"One shape per line, or a file",
		"Reads the prefix SRID=4326",
		"Keeps heights",
		"Three forms of output",
	],
	howToUse: {
		name: "How to convert WKT to GeoJSON",
		steps: [
			{ name: "Paste the WKT", text: "One shape on each line." },
			{ name: "Choose the output", text: "FeatureCollection suits most maps." },
			{ name: "Run it", text: "Press Convert to GeoJSON." },
			{ name: "Look at the place", text: "Open converted.geojson in a map program." },
		],
	},
	faqs: [
		{ question: "What does \"Invalid WKT geometry\" mean?", answer: "A bracket is missing, a number too few was given, or the type is unknown. The line number is shown." },
		{ question: "Can it read WKB, the long row of hex digits?", answer: "No. Use ST_AsText in the database first." },
		{ question: "Why must an area repeat its first point?", answer: "Both formats want a closed ring." },
		{ question: "Can I go the other way?", answer: "Yes, with GeoJSON to WKT." },
	],
	seoDescription: "Convert WKT from PostGIS, MySQL or SQL Server to GeoJSON. Points, lines, areas and collections, one per line, with heights and SRID prefix.",
};
