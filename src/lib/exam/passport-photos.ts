/**
 * @file src/lib/exam/passport-photos.ts
 * @description Photo sizes for passports, OCI cards and visas, with the page
 * each number came from. Checked together with `exam-rules.ts`.
 */

export interface PassportPhoto {
	id: string;
	label: string;
	/** Printed size in millimetres. */
	widthMm: number;
	heightMm: number;
	/** Upload size in pixels. */
	width: number;
	height: number;
	maxKb: number;
	background: string;
	/** Middle of the allowed face height, as a share of the picture. */
	faceShare: number;
	faceText: string;
	rules: string[];
	/** `throughSearch` marks a page whose text was read in search results because it could not be opened. */
	source: { name: string; url: string; throughSearch?: boolean } | null;
}

export const PASSPORT_PHOTOS: PassportPhoto[] = [
	{
		id: "india",
		label: "Indian passport",
		widthMm: 35,
		heightMm: 45,
		width: 630,
		height: 810,
		maxKb: 200,
		background: "Plain white",
		faceShare: 0.82,
		faceText: "80 to 85% of the picture",
		rules: [
			"630 × 810 pixels, in color, on a white background",
			"Head and top of the shoulders close up, face 80 to 85% of the picture",
			"Eyes open, mouth closed, no shadows. Take glasses off to avoid reflections",
			"Not changed with software, so do not smooth skin or swap the background",
		],
		source: {
			name: "High Commission of India, Gaborone: new ICAO photo guidelines",
			url: "https://www.hcigaborone.gov.in/docs/1764218847Notice%20_%20New%20ICAO-Guidelines.pdf",
		},
	},
	{
		id: "oci",
		label: "OCI card",
		widthMm: 51,
		heightMm: 51,
		width: 600,
		height: 600,
		maxKb: 200,
		background: "Plain light color, not white",
		faceShare: 0.8,
		faceText: "about 80% of the picture",
		rules: [
			"Square, at least 51 × 51 mm, 200 to 900 pixels a side",
			"Plain light background that is not white",
			"Face about 80% of the picture",
			"JPEG of 200 KB or less",
		],
		source: { name: "OCI portal, Frequently Asked Questions", url: "https://ociservices.gov.in/onlineOCI/faq" },
	},
	{
		id: "us-visa",
		label: "US visa",
		widthMm: 50.8,
		heightMm: 50.8,
		width: 600,
		height: 600,
		maxKb: 240,
		background: "Plain white or off-white",
		faceShare: 0.6,
		faceText: "head 50 to 69% of the height",
		rules: [
			"Square JPEG, 600 to 1200 pixels a side, 240 KB or less",
			"Head 50 to 69% of the picture height",
			"Plain white or off-white background",
			"No filters or other digital changes to how you look",
		],
		source: {
			name: "US Department of State: Digital Image Requirements",
			url: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html",
			throughSearch: true,
		},
	},
	{
		id: "print",
		label: "35 × 45 mm print",
		widthMm: 35,
		heightMm: 45,
		width: 413,
		height: 531,
		maxKb: 200,
		background: "As your form asks",
		faceShare: 0.75,
		faceText: "about three quarters of the picture",
		rules: [
			"The usual “passport size” photo for paper forms and admit cards",
			"413 × 531 pixels is 35 × 45 mm at 300 DPI, the normal resolution for photo prints",
			"Forms differ on background and face size, so read yours",
		],
		source: null,
	},
];

export interface Paper {
	id: string;
	label: string;
	width: number;
	height: number;
	/** Unprintable edge most printers leave, in mm. */
	margin: number;
}

/** Sheet sizes in millimetres, upright. */
export const PAPERS: Paper[] = [
	{ id: "4x6", label: "4 × 6 inch photo paper", width: 101.6, height: 152.4, margin: 3 },
	{ id: "5x7", label: "5 × 7 inch photo paper", width: 127, height: 177.8, margin: 3 },
	{ id: "a4", label: "A4", width: 210, height: 297, margin: 5 },
];

/** White space between two photos, in mm, wide enough for scissors. */
export const SHEET_GAP = 2;

export const mmToPixels = (mm: number, dpi: number): number => Math.round((mm / 25.4) * dpi);
