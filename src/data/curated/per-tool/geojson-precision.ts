import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Round the coordinates of a GeoJSON file to fewer decimals and make it much smaller. Map programs often export 15 digits, and 5 or 6 are enough for nearly everything.

## How exact is a decimal?

At the equator, one degree is about 111 kilometres. So

- 2 decimals are about 1 km, enough for a city on a world map
- 4 decimals are about 11 m, a building
- 5 decimals are about 1.1 m, a tree
- 6 decimals are about 11 cm. RFC 7946 calls this a sensible default
- 7 decimals are about 1 cm, for surveying

A phone in the open is right to about 3 to 5 metres. The digits after the sixth are noise.

## How much is saved

A position such as 73.856743512098,18.520430219874 needs 32 characters, and 73.85674,18.52043 needs 17. For borders of countries or long tracks, the file often shrinks by a third or more. Afterwards, minify it, since the spaces of the layout take room too.

## Not too few

With too few decimals, neighbouring points fall together. Corners get lost, and thin areas can become a line. Two areas that share a border stay next to each other, because the same position is always rounded in the same way.

Rounding also protects people. With 2 decimals, the place of a home is known to a kilometre only. For real anonymity, that alone may not be enough in the countryside.`,
	features: [
		"0 to 15 decimal places",
		"Rounds all types of geometry",
		"Heights are rounded too",
		"Properties stay unchanged",
		"Keeps the structure of the file",
	],
	howToUse: {
		name: "How to round coordinates",
		steps: [
			{ name: "Paste the GeoJSON", text: "Any type works." },
			{ name: "Set the decimals", text: "5 or 6 for most maps." },
			{ name: "Run it", text: "Press Run GeoJSON Precision." },
			{ name: "Compare on a map", text: "Look at small areas before you replace the original." },
		],
	},
	faqs: [
		{ question: "Does rounding move my points?", answer: "By half a unit of the last decimal at most, with 5 decimals about half a metre." },
		{ question: "Can it remove points from a line?", answer: "No. For fewer points, use the function Simplify in QGIS or mapshaper." },
		{ question: "Are repeated points removed?", answer: "No. They remain after rounding." },
		{ question: "Is a copy of my original kept?", answer: "Your file is not changed. Save the result under another name." },
	],
	seoDescription: "Round GeoJSON coordinates to fewer decimals to make files smaller. Shows what 4, 5 or 6 decimals mean in metres and keeps all properties.",
};
