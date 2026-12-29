import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn GeoJSON points into a table. Longitude and latitude get their own columns, and every property becomes a column, so you can sort and filter places in a spreadsheet.

## Example

A point for Paris with the property name becomes

longitude,latitude,name
2.35151,48.85668,Paris

If points have a height or an ID, there is a column for each. Properties that are lists or objects are written into one cell as JSON. Points without a certain property get an empty cell.

## Only points

A road or a border consists of hundreds of positions and does not fit into one row. The tool refuses lines and areas and does not write half of them. For such data, convert to WKT, where a shape is one piece of text and fits into a cell. QGIS can also export the centre of each area as a point.

## Order of the columns

Longitude comes first, as in the GeoJSON. For Google Maps, which expects latitude first, change the order of the two columns or choose the right one in the import dialog of My Maps.

## Precision

The digits are taken over as they are. Five decimals are about a metre, seven about a centimetre, more than any phone measures. If the file should be small, round it first with the precision tool. For distances between places, use a map program: degrees are not metres, and one degree of longitude gets shorter towards the poles.`,
	features: [
		"Columns for longitude, latitude and height",
		"Every property as a column",
		"Keeps IDs and all digits",
		"Refuses lines and areas with a message",
		"Opens in any spreadsheet",
	],
	howToUse: {
		name: "How to convert GeoJSON to CSV",
		steps: [
			{ name: "Paste the GeoJSON", text: "A FeatureCollection, a feature or a point." },
			{ name: "Run it", text: "Press Run GeoJSON to CSV." },
			{ name: "Check the columns", text: "Properties with gaps show up as empty cells." },
			{ name: "Save", text: "Download result.csv." },
		],
	},
	faqs: [
		{ question: "What if my file has points and areas?", answer: "Filter the points first, for example in QGIS." },
		{ question: "Can I turn the table back into GeoJSON?", answer: "Yes, with CSV to GeoJSON." },
		{ question: "Why does Excel change my coordinates?", answer: "In countries with a decimal comma, Excel may misread the point. Import the columns as text or set the decimal sign during import." },
		{ question: "Is the file sent to a map service?", answer: "No." },
	],
	seoDescription: "Convert GeoJSON points to CSV with longitude, latitude, height and one column per property. Keeps all digits and refuses lines and areas.",
};
