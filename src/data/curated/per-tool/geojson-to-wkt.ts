import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste GeoJSON to get WKT (well-known text), the format PostGIS, MySQL, SQL Server, Shapely and QGIS accept for geometries. The conversion runs as you type, and you can export one geometry per line, a single GEOMETRYCOLLECTION or a CSV that keeps the properties.

The two formats store the same shapes. This GeoJSON point from the example,

{ "type": "Point", "coordinates": [2.3376, 48.8606] }

becomes POINT (2.3376 48.8606). Commas separate positions instead of numbers, and brackets become parentheses. WKT has no place for names or other attributes, so choose CSV with the properties if you need them.

## Latitude or longitude first?

GeoJSON puts longitude first, and the WKT keeps that order. PostGIS and Shapely expect exactly this. MySQL 8 does not: for SRID 4326 it reads latitude first. Tell it otherwise when you import:

ST_GeomFromText('POINT(2.3376 48.8606)', 4326, 'axis-order=long-lat')

If points land in the sea or an error says that a latitude is out of range, the order is the first thing to check.

## Importing into PostGIS

Plain WKT carries no coordinate system. Pass it as a second argument, as in ST_GeomFromText(wkt, 4326), or switch on Add SRID for PostGIS. Each geometry then starts with SRID=4326; for use with ST_GeomFromEWKT. That prefix is a PostGIS extension, so leave it off for other databases.

Older GeoJSON files sometimes name another coordinate system in a crs member. The numbers are then copied as they are and the page tells you which system to set. Nothing is reprojected.

## Details of the output

- MultiPoint is written as MULTIPOINT ((10 40), (40 30)), with each point in its own parentheses as in the OGC standard.
- Positions with elevation become POINT Z (2.3522 48.8566 35). Use Leave out elevation for programs that accept two dimensions only.
- If only part of a line has elevation, that geometry is written without it, and a note says so.
- Features without a geometry are left out of the WKT but kept as rows in the CSV.
- Coordinates keep up to 17 significant digits. Long ID numbers in the properties are not rounded.

## When a feature is refused

A polygon ring must end at the position where it starts and needs at least four positions. Features that break this or another rule are skipped, and the message gives their number and the reason, so the remaining geometries still convert. Self-intersecting polygons are not detected here; run ST_IsValid in the database for that. TopoJSON and shapefiles need converting to GeoJSON first.`,
	features: [
		"Converts all seven GeoJSON geometry types, features and collections",
		"Writes one geometry per line, one collection, or CSV with properties and feature IDs",
		"Adds the SRID prefix for PostGIS on request",
		"Handles elevation, with a switch to drop it",
		"Reads files with one GeoJSON feature per line",
		"Reports skipped features by number with the reason",
	],
	howToUse: {
		name: "How to convert GeoJSON to WKT",
		steps: [
			{ name: "Provide the GeoJSON", text: "Paste it into the text field or choose a .geojson, .json or .geojsonl file." },
			{ name: "Pick the output", text: "Choose One geometry per line, One GEOMETRYCOLLECTION or CSV with the properties." },
			{ name: "Match your database", text: "Switch on Add SRID for PostGIS or Leave out elevation if the target needs it." },
			{ name: "Copy or download", text: "Read any notes about skipped features, then take the result as a .wkt or .csv file." },
		],
	},
	faqs: [
		{ question: "What is the difference between GeoJSON and WKT?", answer: "GeoJSON is JSON and can hold attributes next to each shape. WKT is a short text for the shape alone, made for use inside SQL and similar places." },
		{ question: "Can WKT store the properties of a feature?", answer: "No. Export CSV with the properties to get the WKT in one column and each property in its own." },
		{ question: "Which SRID should I use?", answer: "4326 for ordinary GeoJSON, because the current standard defines it as WGS 84 longitude and latitude. Use another number only if you know the file was made in a different system." },
		{ question: "Does it convert large files?", answer: "Files up to 100 MB can be opened. A test file with 50,000 points was converted in about a second; the page shows the beginning and the download has everything." },
		{ question: "How do I turn WKT back into GeoJSON?", answer: "Use the WKT to GeoJSON tool on this site, or ST_AsGeoJSON in PostGIS." },
	],
	seoDescription: "Convert GeoJSON to WKT for PostGIS, MySQL or Shapely. Get one geometry per line, a collection or CSV with properties, with optional SRID and elevation.",
};
