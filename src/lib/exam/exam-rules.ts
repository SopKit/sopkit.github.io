/**
 * @file src/lib/exam/exam-rules.ts
 * @description Upload rules for Indian exam, PAN and passport forms, copied from
 * the official documents named in each entry. One place feeds the photo
 * resizers and the Form Image Size Checker, so the two can never disagree.
 *
 * When a new notice comes out: read its upload section, change the numbers,
 * the document name and `RULES_CHECKED_ON`, and run
 * `bun test tests/unit/exam-rules.test.ts`. Leave out anything the document
 * does not say; `sizeNote` must admit when the pixel size is our own choice.
 */

/** The day the documents below were last opened and read. */
export const RULES_CHECKED_ON = "29 December 2026";

export type UploadKind = "photo" | "signature" | "prints" | "handwriting" | "document";

export interface SizeChoice {
	label: string;
	width: number;
	height: number;
}

/** What the document says about pixels. Null when it gives no pixel size. */
export type PixelRule =
	| { type: "exact"; width: number; height: number }
	| { type: "preferred"; width: number; height: number }
	| { type: "minimum"; width: number; height: number }
	| { type: "range"; min: number; max: number };

export interface UploadRule {
	id: string;
	label: string;
	labelHi: string;
	kind: UploadKind;
	/** Output size this site starts with, in pixels. */
	width: number;
	height: number;
	/** Written into the JPEG header, so a program that reads it gets the paper size right. */
	dpi: number;
	minKb: number;
	maxKb: number;
	pixels: PixelRule | null;
	/** Where the starting pixel size comes from, in words. */
	sizeNote: string;
	/** Other sizes worth one click. */
	choices?: SizeChoice[];
	/** Black and white output, only where the document asks for it. */
	mono?: boolean;
	/** File name the portal insists on, without ".jpg". */
	fileName?: string;
	/** What the document asks for, one point per line. */
	asks: string[];
	/** Hair-to-chin height the guide oval marks, as a share of the picture height. */
	faceShare?: number;
	/** Set when this file is not part of the current form. */
	outOfUse?: string;
}

export interface RuleSet {
	id: string;
	/** Short name used in sentences: "SSC", "NEET (UG)". */
	name: string;
	document: string;
	/** Date printed on the document. */
	documentDate: string;
	url: string;
	/** Shown above the tool when something about the form surprises people. */
	notice?: { title: string; text: string; titleHi: string; textHi: string };
	uploads: UploadRule[];
}

const PASSPORT_300: SizeChoice = { label: "3.5 × 4.5 cm at 300 DPI", width: 413, height: 531 };
const PASSPORT_200: SizeChoice = { label: "3.5 × 4.5 cm at 200 DPI", width: 276, height: 354 };

const SSC: RuleSet = {
	id: "ssc",
	name: "SSC",
	document: "Notice of the Junior Engineer Examination, 2026, paragraphs 10.4 to 10.6",
	documentDate: "2 September 2026",
	url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/notice_16092026.pdf",
	notice: {
		title: "SSC no longer takes a photo file",
		text: "The form takes your picture with the camera while you fill it in. Photographing an old photo gets the form rejected. The signature is the only image you prepare yourself.",
		titleHi: "SSC अब फोटो फाइल नहीं लेता",
		textHi: "फॉर्म भरते समय कैमरे से आपकी लाइव फोटो ली जाती है। पुरानी फोटो की फोटो खींचने पर फॉर्म रद्द हो जाता है। आपको केवल हस्ताक्षर की इमेज तैयार करनी है।",
	},
	uploads: [
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 709,
			height: 236,
			dpi: 300,
			minKb: 10,
			maxKb: 20,
			pixels: null,
			sizeNote: "The notice gives centimetres, not pixels: about 6.0 × 2.0 cm. At 300 DPI that is 709 × 236 pixels.",
			choices: [
				{ label: "6.0 × 2.0 cm", width: 709, height: 236 },
				{ label: "4.0 × 2.0 cm", width: 472, height: 236 },
			],
			asks: [
				"JPEG file from 10 KB to 20 KB",
				"About 6.0 cm wide and 2.0 cm high",
				"Not blurred and not tiny: such forms are rejected, unless you applied with Aadhaar authentication",
			],
		},
		{
			id: "photo",
			label: "Photo (other forms)",
			labelHi: "फोटो (अन्य फॉर्म)",
			kind: "photo",
			width: 413,
			height: 531,
			dpi: 300,
			minKb: 20,
			maxKb: 50,
			pixels: null,
			sizeNote: "A 3.5 × 4.5 cm passport photo at 300 DPI, between 20 KB and 50 KB. This is a general size, not a current SSC rule.",
			choices: [PASSPORT_300, PASSPORT_200],
			asks: ["The current SSC form has no box for a photo file. Use this tab only for another form that asks for one."],
			faceShare: 0.75,
			outOfUse: "SSC does not accept this file. It is here for other forms that still ask for a 20 KB to 50 KB photo.",
		},
	],
};

const UPSC: RuleSet = {
	id: "upsc",
	name: "UPSC",
	document: "Instructions for Uploading the Photo & Signature, on the UPSC application portal",
	documentDate: "4 February 2026",
	url: "https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf",
	uploads: [
		{
			id: "photo",
			label: "Photo",
			labelHi: "फोटो",
			kind: "photo",
			width: 600,
			height: 600,
			dpi: 300,
			minKb: 20,
			maxKb: 200,
			pixels: null,
			sizeNote:
				"The current instructions give no pixel size for the photo. Two older UPSC FAQs allow 350 to 1,000 and 550 to 1,000 pixels a side, so 600 × 600 satisfies both.",
			choices: [
				{ label: "600 × 600", width: 600, height: 600 },
				{ label: "350 × 350", width: 350, height: 350 },
				{ label: "1000 × 1000", width: 1000, height: 1000 },
			],
			fileName: "photo",
			asks: [
				"Color JPG from 20 KB to 200 KB, saved with the name “photo”",
				"The face covers at least 75% of the picture. In UPSC’s own samples, photos with shoulders and tie in view are marked “Rejected”",
				"Plain white background, no shadow, both ear lobes visible, eyes open and looking at the camera",
				"No dark or colored glasses, no uniform, and nothing signed on the photo",
				"The form also takes a live photo. If it does not match this one, you cannot go on with the application",
			],
			faceShare: 0.88,
		},
		{
			id: "signature",
			label: "Signature × 3",
			labelHi: "तीन हस्ताक्षर",
			kind: "signature",
			width: 450,
			height: 500,
			dpi: 200,
			minKb: 20,
			maxKb: 100,
			pixels: { type: "range", min: 350, max: 500 },
			sizeNote: "The instructions ask for 350 to 500 pixels. 450 × 500 leaves room for three signatures one below the other.",
			choices: [
				{ label: "450 × 500", width: 450, height: 500 },
				{ label: "500 × 500", width: 500, height: 500 },
				{ label: "350 × 350", width: 350, height: 350 },
			],
			fileName: "signature",
			asks: [
				"Sign three times, one below the other, on plain white paper with a black pen",
				"All three signatures in one JPG from 20 KB to 100 KB, saved with the name “signature”",
				"350 to 500 pixels, upright, sharp and evenly lit",
			],
		},
	],
};

const NTA_SIGNATURE_NOTE = "The bulletin gives no pixel size for the signature. 600 × 200 is this page's own choice; it stays readable and fits the KB range.";
const NTA_PHOTO_NOTE = "The bulletin says “passport size” and gives no pixels. 413 × 531 is 3.5 × 4.5 cm at 300 DPI.";

const NEET: RuleSet = {
	id: "neet",
	name: "NEET (UG)",
	document: "Information Bulletin NEET (UG)-2026, pages 15 to 17",
	documentDate: "8 February 2026",
	url: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602081576322299.pdf",
	uploads: [
		{
			id: "photo",
			label: "Passport photo",
			labelHi: "पासपोर्ट फोटो",
			kind: "photo",
			width: 413,
			height: 531,
			dpi: 300,
			minKb: 10,
			maxKb: 200,
			pixels: null,
			sizeNote: NTA_PHOTO_NOTE,
			choices: [PASSPORT_300, { label: "Twice as large", width: 826, height: 1062 }],
			asks: [
				"JPG/JPEG from 10 KB to 200 KB, in color or black and white",
				"The face fills 80% of the picture, ears visible, no mask, white background",
				"Taken after 1 January 2026 for the 2026 exam",
				"The form also takes a live photo with your webcam or phone, so have good light ready",
				"Glasses only if you wear them all the time. Polaroids and computer-made photos are refused",
			],
			faceShare: 0.85,
		},
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 600,
			height: 200,
			dpi: 300,
			minKb: 10,
			maxKb: 100,
			pixels: null,
			sizeNote: NTA_SIGNATURE_NOTE,
			asks: ["JPG/JPEG from 10 KB to 100 KB, clearly legible"],
		},
		{
			id: "fingerprints",
			label: "Finger prints",
			labelHi: "उंगलियों के निशान",
			kind: "prints",
			width: 1000,
			height: 700,
			dpi: 200,
			minKb: 10,
			maxKb: 200,
			pixels: null,
			sizeNote: "The bulletin gives no pixel size. 1000 × 700 is this page's own choice, large enough to keep the ridges visible.",
			asks: [
				"Left and right hand finger and thumb impressions as JPG/JPEG, 10 KB to 200 KB",
				"Check this one carefully: the bulletin gives no chance to correct the photo, signature or impressions later",
			],
		},
	],
};

const JEE: RuleSet = {
	id: "jee",
	name: "JEE (Main)",
	document: "Information Bulletin JEE (Main)-2027, pages 8 and 9",
	documentDate: "24 October 2026",
	url: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
	uploads: [
		{
			id: "photo",
			label: "Scanned photo",
			labelHi: "स्कैन की हुई फोटो",
			kind: "photo",
			width: 413,
			height: 531,
			dpi: 300,
			minKb: 10,
			maxKb: 200,
			pixels: null,
			sizeNote: NTA_PHOTO_NOTE,
			choices: [PASSPORT_300, { label: "Twice as large", width: 826, height: 1062 }],
			asks: [
				"Color JPG/JPEG from 10 KB to 200 KB, clearly legible",
				"80% face including the ears, no mask, white background",
				"The form also takes a live photo, against a white background with good light",
			],
			faceShare: 0.85,
		},
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 600,
			height: 200,
			dpi: 300,
			minKb: 10,
			maxKb: 100,
			pixels: null,
			sizeNote: NTA_SIGNATURE_NOTE,
			asks: ["JPG/JPEG from 10 KB to 100 KB, clearly legible"],
		},
	],
};

const CUET: RuleSet = {
	id: "cuet",
	name: "CUET (UG)",
	document: "Information Bulletin CUET (UG) 2026, pages 9 and 10",
	documentDate: "3 January 2026",
	url: "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf",
	uploads: [
		{
			id: "photo",
			label: "Photo",
			labelHi: "फोटो",
			kind: "photo",
			width: 413,
			height: 531,
			dpi: 300,
			minKb: 10,
			maxKb: 200,
			pixels: null,
			sizeNote: NTA_PHOTO_NOTE,
			choices: [PASSPORT_300, { label: "Twice as large", width: 826, height: 1062 }],
			asks: [
				"Color JPG/JPEG from 10 KB to 200 KB",
				"80% face including the ears, no mask, white background",
				"A live photo is taken as well, against a light background",
			],
			faceShare: 0.85,
		},
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 600,
			height: 200,
			dpi: 300,
			minKb: 10,
			maxKb: 50,
			pixels: null,
			sizeNote: NTA_SIGNATURE_NOTE,
			asks: ["JPG/JPEG from 10 KB to 50 KB, clearly legible"],
		},
		{
			id: "id-proof",
			label: "ID proof",
			labelHi: "पहचान पत्र",
			kind: "document",
			width: 1100,
			height: 700,
			dpi: 300,
			minKb: 10,
			maxKb: 200,
			pixels: null,
			sizeNote: "The bulletin gives no pixel size. 1100 × 700 is this page's own choice and suits an ID card lying flat.",
			choices: [
				{ label: "Card lying flat", width: 1100, height: 700 },
				{ label: "Upright page", width: 900, height: 1200 },
			],
			asks: ["JPG/JPEG from 10 KB to 200 KB, needed only if you verify your identity without Aadhaar or DigiLocker"],
		},
	],
};

const IBPS: RuleSet = {
	id: "ibps",
	name: "IBPS",
	document: "Detailed Notification CRP PO/MT-XVI, Annexure III",
	documentDate: "30 June 2026",
	url: "https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf",
	uploads: [
		{
			id: "photo",
			label: "Photo",
			labelHi: "फोटो",
			kind: "photo",
			width: 200,
			height: 230,
			dpi: 200,
			minKb: 20,
			maxKb: 50,
			pixels: { type: "preferred", width: 200, height: 230 },
			sizeNote: "200 × 230 pixels is the size the notification prefers.",
			choices: [
				{ label: "200 × 230 (preferred)", width: 200, height: 230 },
				{ label: "400 × 460 (same shape)", width: 400, height: 460 },
			],
			asks: [
				"Recent passport-style color picture, 20 KB to 50 KB",
				"200 × 230 pixels preferred, light background, preferably white",
				"No cap, hat or dark glasses. Religious headwear may not cover the face",
				"A live photo by webcam or phone is needed as well",
			],
			faceShare: 0.7,
		},
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 140,
			height: 60,
			dpi: 200,
			minKb: 10,
			maxKb: 20,
			pixels: { type: "preferred", width: 140, height: 60 },
			sizeNote: "140 × 60 pixels is the size the notification prefers.",
			choices: [
				{ label: "140 × 60 (preferred)", width: 140, height: 60 },
				{ label: "280 × 120 (same shape)", width: 280, height: 120 },
			],
			asks: ["Black ink on white paper, not in capital letters", "10 KB to 20 KB, 140 × 60 pixels preferred"],
		},
		{
			id: "thumb",
			label: "Left thumb",
			labelHi: "बायां अंगूठा",
			kind: "prints",
			width: 240,
			height: 240,
			dpi: 200,
			minKb: 20,
			maxKb: 50,
			pixels: { type: "preferred", width: 240, height: 240 },
			sizeNote: "240 × 240 pixels at 200 DPI (3 × 3 cm) is the size the notification prefers.",
			asks: ["Left thumb on white paper in black or blue ink", "JPG/JPEG, 20 KB to 50 KB, 240 × 240 pixels at 200 DPI preferred"],
		},
		{
			id: "declaration",
			label: "Declaration",
			labelHi: "घोषणा",
			kind: "handwriting",
			width: 800,
			height: 400,
			dpi: 200,
			minKb: 50,
			maxKb: 100,
			pixels: { type: "preferred", width: 800, height: 400 },
			sizeNote: "800 × 400 pixels at 200 DPI (10 × 5 cm) is the size the notification prefers.",
			asks: [
				"Written by you in English with black ink, not in capital letters",
				"JPG/JPEG, 50 KB to 100 KB, 800 × 400 pixels at 200 DPI preferred",
				"Copy the wording from your own notification",
			],
		},
	],
};

const RAILWAY: RuleSet = {
	id: "railway",
	name: "RRB Group D",
	document: "CEN 09/2025 (Level 1), paragraphs 16.4 and 16.5",
	documentDate: "30 January 2026",
	url: "https://www.rrbcdg.gov.in/uploads/2025/09-LVL1/092025-CEN.pdf",
	notice: {
		title: "Railway forms take a live photo, not a photo file",
		text: "The RRB form opens your webcam or front camera. Wear dark, not white, clothes and take off glasses and cap. A picture of a printed or saved photo is rejected. You upload only the signature.",
		titleHi: "रेलवे फॉर्म फोटो फाइल नहीं, लाइव फोटो लेता है",
		textHi: "RRB फॉर्म आपका वेबकैम या फ्रंट कैमरा खोलता है। सफेद नहीं, गहरे रंग के कपड़े पहनें और चश्मा व टोपी उतार दें। छपी या सेव की हुई फोटो की तस्वीर रद्द हो जाती है। आपको केवल हस्ताक्षर अपलोड करना है।",
	},
	uploads: [
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 413,
			height: 236,
			dpi: 300,
			minKb: 30,
			maxKb: 49,
			pixels: { type: "minimum", width: 140, height: 60 },
			sizeNote: "The form's box is 35 × 20 mm and the smallest size allowed is 140 × 60 pixels. 413 × 236 is that box at 300 DPI.",
			choices: [
				{ label: "413 × 236 (35 × 20 mm)", width: 413, height: 236 },
				{ label: "827 × 472 (sharper)", width: 827, height: 472 },
			],
			asks: [
				"JPG/JPEG from 30 KB to 49 KB, at least 140 × 60 pixels, scanned at 100 DPI or more",
				"Black pen on white paper, in joined running handwriting. Block or capital letters are rejected",
				"The whole signature in view and centered in the 35 × 20 mm box",
				"It must match how you sign at the exam, document verification and medical",
			],
		},
	],
};

const PAN_PROTEAN: RuleSet = {
	id: "pan-protean",
	name: "PAN (Protean)",
	document: "Protean guide “Change PAN Card Photo”, upload requirements",
	documentDate: "undated web page",
	url: "https://www.proteantech.in/articles/pan-card-photo-up-date/",
	uploads: [
		{
			id: "photo",
			label: "Photo",
			labelHi: "फोटो",
			kind: "photo",
			width: 197,
			height: 276,
			dpi: 200,
			minKb: 0,
			maxKb: 50,
			pixels: null,
			sizeNote: "Protean gives 3.5 cm high × 2.5 cm wide at 200 DPI. That works out at 197 × 276 pixels.",
			asks: ["JPEG of 50 KB or less at 200 DPI", "3.5 cm high and 2.5 cm wide, in color"],
			faceShare: 0.75,
		},
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 354,
			height: 157,
			dpi: 200,
			minKb: 0,
			maxKb: 50,
			pixels: null,
			sizeNote: "Protean gives 2 cm high × 4.5 cm wide at 200 DPI. That works out at 354 × 157 pixels.",
			asks: ["JPEG of 50 KB or less at 200 DPI", "2 cm high and 4.5 cm wide"],
		},
	],
};

const PAN_PROTEAN_DSC: RuleSet = {
	...PAN_PROTEAN,
	id: "pan-protean-dsc",
	name: "PAN (Protean, DSC)",
	document: "Protean instructions for online PAN applications signed with a DSC",
	url: "https://tin.tin.proteantech.in/pan/InstructionDSC.html",
	uploads: [
		{ ...PAN_PROTEAN.uploads[0], maxKb: 20, asks: ["Color JPEG of 20 KB or less at 200 DPI", "3.5 × 2.5 cm"] },
		{ ...PAN_PROTEAN.uploads[1], maxKb: 10, asks: ["Color JPEG of 10 KB or less at 200 DPI", "2 × 4.5 cm"] },
	],
};

const PAN_UTIITSL: RuleSet = {
	id: "pan-utiitsl",
	name: "PAN (UTIITSL)",
	document: "UTIITSL page “Scanning Specifications”",
	documentDate: "undated web page",
	url: "https://www.myutiitsl.com/panonlineservices/scanSpecification.html",
	uploads: [
		{
			id: "photo",
			label: "Photo",
			labelHi: "फोटो",
			kind: "photo",
			width: 213,
			height: 213,
			dpi: 300,
			minKb: 0,
			maxKb: 30,
			pixels: { type: "exact", width: 213, height: 213 },
			sizeNote: "213 × 213 pixels at 300 DPI is written in the specification.",
			asks: ["Color JPEG under 30 KB", "213 × 213 pixels at 300 DPI"],
			faceShare: 0.75,
		},
		{
			id: "signature",
			label: "Signature",
			labelHi: "हस्ताक्षर",
			kind: "signature",
			width: 1063,
			height: 472,
			dpi: 600,
			minKb: 0,
			maxKb: 60,
			pixels: null,
			mono: true,
			sizeNote: "The specification asks for 600 DPI and gives no size. 1063 × 472 pixels is 4.5 × 2 cm at 600 DPI, this page's own choice.",
			asks: ["Black and white JPEG under 60 KB", "Scanned at 600 DPI"],
		},
	],
};

export const RULE_SETS = {
	ssc: SSC,
	upsc: UPSC,
	neet: NEET,
	jee: JEE,
	cuet: CUET,
	ibps: IBPS,
	railway: RAILWAY,
	"pan-protean": PAN_PROTEAN,
	"pan-protean-dsc": PAN_PROTEAN_DSC,
	"pan-utiitsl": PAN_UTIITSL,
} satisfies Record<string, RuleSet>;

export type RuleSetId = keyof typeof RULE_SETS;

export interface PdfRule {
	id: string;
	name: string;
	document: string;
	documentDate: string;
	url: string;
	/** Certificates the range covers. */
	covers: string;
	minKb: number;
	maxKb: number;
	/** File names the portal insists on, without ".pdf". */
	fileNames?: string[];
}

const source = ({ document, documentDate, url }: RuleSet) => ({ document, documentDate, url });

/** KB ranges for certificates uploaded as PDF. */
export const PDF_RULES: PdfRule[] = [
	{
		id: "upsc-pdf",
		name: "UPSC certificate",
		document: "Instructions for uploading documents, on the UPSC application portal",
		documentDate: "31 July 2025",
		url: "https://upsconline.nic.in/candidate/resources/bzh30/login/upsc-candidates-portal/dist/assets/Instructions%20for%20uploading%20documents-new-2-CFBYTKvU.pdf",
		covers: "Class 10, caste, disability and name change certificates",
		minKb: 50,
		maxKb: 300,
		fileNames: [
			"name_change",
			"board_certificate",
			"caste_certificate",
			"disability_certificate",
			"pw_recommendation",
			"bachelor_marksheet",
			"bachelor_certificate",
			"writing_extremity_certificate",
			"age_relaxation_certificate",
		],
	},
	{ id: "neet-pdf", name: "NEET (UG) certificate", ...source(NEET), covers: "Class 10, category, disability and address proof", minKb: 50, maxKb: 300 },
	{ id: "jee-pdf", name: "JEE (Main) certificate", ...source(JEE), covers: "Class 10 and disability certificates", minKb: 50, maxKb: 300 },
	{ id: "cuet-pdf", name: "CUET (UG) certificate", ...source(CUET), covers: "Disability certificate", minKb: 50, maxKb: 300 },
	{ id: "railway-pdf", name: "RRB Group D certificate", ...source(RAILWAY), covers: "SC/ST certificate for the free travel pass", minKb: 0, maxKb: 399 },
	{
		id: "pan-pdf",
		name: "PAN documents (Protean)",
		document: "Protean instructions for online PAN applications signed with a DSC",
		documentDate: "undated web page",
		url: "https://tin.tin.proteantech.in/pan/InstructionDSC.html",
		covers: "Supporting documents, counted for each page",
		minKb: 0,
		maxKb: 300,
	},
];

/** Maps the `examName` prop used across the app to a rule set, and to one upload when the name says so. */
export function rulesForExamName(examName: string): { rules: RuleSet; uploadId?: string } | null {
	const [first, second] = examName.trim().toLowerCase().split(/\s+/);
	const rules = (RULE_SETS as Record<string, RuleSet>)[first === "rrb" ? "railway" : first];
	if (!rules) return null;
	const uploadId = rules.uploads.find((upload) => upload.id === second)?.id;
	return uploadId ? { rules, uploadId } : { rules };
}

/** "20 KB to 50 KB", or "50 KB or less" when the document sets no minimum. */
export const kbWindow = (rule: { minKb: number; maxKb: number }): string =>
	rule.minKb > 0 ? `${rule.minKb} KB to ${rule.maxKb} KB` : `${rule.maxKb} KB or less`;
