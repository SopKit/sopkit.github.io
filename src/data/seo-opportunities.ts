export type SeoDifficulty = "low" | "medium" | "high" | "extreme";
export type MonetizationSafety = "safe" | "caution" | "risky";

// Long-tail "SEO opportunity" pages.
//
// An entry survives here only when it delivers something the parent tool
// does not offer by default: an exam-specific photo or signature preset, a
// distinct QR payload type, a distinct unit, or a specific academic
// calculator tab. Each entry's prose is written for its own preset values
// and must not be a keyword-swapped copy of a sibling.
//
// `standalone: true` entries are rendered at /<slug> by
// src/app/(intent)/[slug]/page.tsx and listed in the sitemap.
// `standalone: false` entries share a slug with a real registry tool; the
// real tool page renders them through ToolLayout (SeoOpportunityContent)
// and they never get a route of their own.
//
// Retired entries (numeric KB permutations, provider API-key clones, GPA
// synonym pages, "-online"/"-free" twins) are 301-redirected to their parent
// tool via src/seo/redirects/opportunities.json. Do not re-add them here.

export type SeoOpportunity = {
	slug: string;
	route: string;
	parentToolSlug: string;
	parentToolRoute: string;
	title: string;
	h1: string;
	keyword: string;
	difficulty: SeoDifficulty;
	intent: string;
	searchIntent: string;
	category: string;
	categoryHub: string;
	priority: 1 | 2 | 3 | 4;
	standalone: boolean;
	monetizationSafety: MonetizationSafety;
	metaDescription: string;
	intro: string;
	steps: string[];
	useCases: string[];
	commonProblems: string[];
	faqs: { question: string; answer: string }[];
	relatedSlugs: string[];
	recommendedCTA: string;
	canonicalStrategy: string;
	toolPreset?:
		| {
				type: "exam-image";
				examName: string;
				width: number;
				height: number;
				minKb: number;
				maxKb: number;
				showSignatureOption?: boolean;
				unit?: "px" | "cm" | "inch";
		  }
		| { type: "attendance" }
		| { type: "grades"; defaultTab: "sgpa" | "cgpa" | "cgpa-pct" | "req-marks" }
		| { type: "api-key"; provider: string }
		| { type: "qr"; sample: string }
		| { type: "seo-check"; mode: "open-graph" | "meta-tags" }
		| { type: "pdf-compress" }
		| { type: "pdf-to-image" }
		| { type: "pdf-unlock" }
		| { type: "pdf-protect" }
		| { type: "pdf-repair" }
		| { type: "pdf-delete-pages" }
		| { type: "pdf-merge" }
		| { type: "word-to-pdf" }
		| { type: "image-to-pdf" }
		| { type: "text-remove-dupes" }
		| { type: "text-word-counter" }
		| { type: "text-lorem-ipsum" }
		| { type: "text-case-converter" };
	monetization: {
		adsAllowed: boolean;
		affiliateAllowed: boolean;
		serviceCTA: boolean;
		proUpsell: string;
		affiliateSlot?: "design" | "developer" | "seo" | "hosting";
	};
};

export const seoOpportunities: SeoOpportunity[] = [
	{
		slug: "compress-image-to-20kb",
		route: "/compress-image-to-20kb",
		parentToolSlug: "image-compressor",
		parentToolRoute: "/image-compressor",
		title: "Compress Image to 20 KB: JPG, PNG, WebP, HEIC",
		h1: "Compress Image to 20 KB",
		keyword: "compress image to 20kb",
		difficulty: "low",
		intent: "Users need one or more photos of 20KB or less for a strict upload field.",
		searchIntent: "Bring a photo to 20KB or less.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Compress one or many images to 20 KB or less. The page picks the sharpest pixel size, keeps the shape, and fills up to a minimum if a form has one.",
		intro: "Every picture you add is saved as a JPG of 20 KB or less. The shape stays the same, and the pixel size is lowered only as far as needed to keep the picture clean.",
		steps: ["Drop one or more pictures on the box; compression starts by itself.", "Read the new KB and pixel size in the list.", "Type a minimum, or switch on Exact pixel size, if the form asks for it.", "Download one JPG, or all of them as a ZIP."],
		useCases: ["Upload fields that refuse anything above 20 KB", "Several document photos with the same limit", "Small profile pictures"],
		commonProblems: ["Busy backgrounds use up the 20 KB quickly; crop them away first.", "A form with a lower limit as well needs a value in the Minimum box.", "Screenshots of text get blurry at 20 KB; use a PDF for them."],
		faqs: [
			{ question: "Does the picture get cropped?", answer: "No, unless you switch on Exact pixel size. Otherwise the whole picture is kept." },
			{ question: "What happens to a picture that is already under 20 KB?", answer: "A JPEG inside the limit is returned unchanged." },
		],
		relatedSlugs: ["compress-image-to-10kb", "compress-image-to-30kb", "compress-image-to-50kb", "signature-resizer-under-20kb", "form-image-size-checker"],
		recommendedCTA: "Compress 100 photos at once with SopKit Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "exam-image", examName: "20KB Limit", width: 350, height: 350, minKb: 0, maxKb: 20, showSignatureOption: false },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch compress multiple images with SopKit Pro.", affiliateSlot: "design" },
	},
	{
		slug: "compress-image-to-50kb",
		route: "/compress-image-to-50kb",
		parentToolSlug: "image-compressor",
		parentToolRoute: "/image-compressor",
		title: "Compress Image to 50 KB: JPG, PNG, WebP, HEIC",
		h1: "Compress Image to 50 KB",
		keyword: "compress image to 50kb",
		difficulty: "low",
		intent: "Users need one or more photos of 50KB or less for a form upload.",
		searchIntent: "Bring one or many photos to 50KB or less.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: true,
		monetizationSafety: "safe",
		metaDescription: "Compress JPG, PNG, WebP or HEIC pictures to 50 KB or less, one or many at a time. The shape is kept, and a minimum KB or exact pixel size can be set.",
		intro: "Add pictures and each one comes back as a JPG of 50 KB or less with its shape unchanged. If your form also wants a minimum or an exact pixel size, set both next to the box.",
		steps: ["Add your pictures.", "Compare old and new size in the list.", "Set a minimum such as 20 KB if your form has a range.", "Save each JPG, or the whole list as a ZIP."],
		useCases: ["Form fields with a 50 KB ceiling", "A batch of photos for a class or office", "Range limits such as 20 to 50 KB"],
		commonProblems: ["An exact pixel size crops evenly from the middle; for an off-center face use the photo page of your exam.", "A file below the minimum is refused too, so fill in both limits.", "A photo sent through a chat app is already damaged; use the original."],
		faqs: [
			{ question: "How is this different from Photo Compressor Under 50KB?", answer: "That page makes several versions of one photo to compare. This one brings many pictures under the limit in one go." },
			{ question: "Is 50 KB counted as 50,000 or 51,200 bytes?", answer: "The files stay under 50,000 bytes, so they pass both ways of counting." },
		],
		relatedSlugs: ["photo-compressor-under-50kb", "compress-image-to-20kb", "compress-image-to-100kb", "image-compressor", "ibps-photo-resizer"],
		recommendedCTA: "Batch compress all application images with SopKit Pro.",
		canonicalStrategy: "Standalone preset page canonicalized to itself and linked from the image compressor.",
		toolPreset: { type: "exam-image", examName: "50KB Limit", width: 350, height: 450, minKb: 0, maxKb: 50, showSignatureOption: false },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch compress multiple images with SopKit Pro.", affiliateSlot: "design" },
	},
	{
		slug: "ssc-photo-resizer",
		route: "/ssc-photo-resizer",
		parentToolSlug: "ssc-photo-resizer",
		parentToolRoute: "/ssc-photo-resizer",
		title: "SSC Photo and Signature Resizer: 10-20 KB JPG",
		h1: "SSC Photo and Signature Resizer",
		keyword: "ssc photo resizer",
		difficulty: "low",
		intent: "SSC candidates need a signature JPEG of 10KB to 20KB; the photo is captured live in the form.",
		searchIntent: "Prepare the SSC signature file and learn that the photo is taken live.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "SSC takes a live photo now, so you only upload a signature. Make it a 10 to 20 KB JPG at 6 x 2 cm or 4 x 2 cm, with the paper trimmed and whitened.",
		intro: "SSC forms take your photo live with the camera. The file you prepare is the signature: a JPG of 10 to 20 KB, about 6 × 2 cm.",
		steps: ["Photograph your signature on white paper.", "Add the picture; blank paper is trimmed and whitened.", "Choose 6.0 × 2.0 cm or 4.0 × 2.0 cm, as your notice says.", "Download the JPG and upload it in the form."],
		useCases: ["Signature for CGL, CHSL, JE, GD and Stenographer forms", "Replacing a signature that was called blurred or miniature", "A 20 to 50 KB photo for other forms, on the second tab"],
		commonProblems: ["A photo of an old photo gets the form rejected.", "A tiny signature on a large white page counts as miniature.", "The 2026 notices give two different widths, so read yours."],
		faqs: [
			{ question: "Is there an SSC photo to upload?", answer: "No. The form uses your webcam or phone camera." },
			{ question: "Which notice are the numbers from?", answer: "The Junior Engineer Examination 2026 notice, paragraphs 10.4 to 10.6. It is linked under the tool." },
		],
		relatedSlugs: ["ssc-signature-resizer", "compress-image-to-50kb", "signature-resizer-under-20kb", "upsc-photo-resizer", "rrb-group-d-photo-resizer"],
		recommendedCTA: "Use SopKit Pro for batch SSC photo and signature preparation.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "exam-image", examName: "SSC", width: 709, height: 236, minKb: 10, maxKb: 20, showSignatureOption: true },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch process SSC photos and signatures with Pro.", affiliateSlot: "design" },
	},
	{
		slug: "ssc-signature-resizer",
		route: "/ssc-signature-resizer",
		parentToolSlug: "ssc-photo-resizer",
		parentToolRoute: "/ssc-photo-resizer",
		title: "SSC Signature Resizer: 6 x 2 cm, 10 to 20 KB",
		h1: "SSC Signature Resizer",
		keyword: "ssc signature resizer",
		difficulty: "low",
		intent: "SSC applicants need a signature JPEG between 10KB and 20KB, about 6.0 x 2.0 cm.",
		searchIntent: "Resize and compress the SSC signature image.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: true,
		monetizationSafety: "safe",
		metaDescription: "Turn a phone picture of your signature into the SSC file: JPG, 10 to 20 KB, 6 x 2 cm or 4 x 2 cm. Blank paper is cut away and gray paper made white.",
		intro: "This page opens on the SSC signature: about 6 × 2 cm, saved as a JPG of 10 to 20 KB. Empty paper around the ink is removed, so the signature fills the box.",
		steps: ["Sign once with a dark pen on plain white paper.", "Take the picture from straight above and add it.", "Pick the width your notice names.", "Check that File size says OK, then download."],
		useCases: ["The signature box on SSC forms", "A signature that was refused for being over 20 KB", "A signature that came out under 10 KB"],
		commonProblems: ["Ruled paper leaves lines behind the signature.", "A shaky picture stays blurred at any size.", "A picture that lies on its side has to be turned first with Turn 90°."],
		faqs: [
			{ question: "What size in pixels is 6 × 2 cm?", answer: "709 × 236 pixels at 300 DPI. The notice itself gives only centimetres." },
			{ question: "What if the signature is under 10 KB?", answer: "Empty data is added inside the JPG until it passes 10 KB. The picture does not change." },
		],
		relatedSlugs: ["ssc-photo-resizer", "signature-resizer-under-20kb", "upsc-signature-resizer", "form-image-size-checker", "compress-image-to-20kb"],
		recommendedCTA: "Batch prepare SSC documents with SopKit Pro.",
		canonicalStrategy: "Standalone signature preset page canonicalized to itself.",
		toolPreset: { type: "exam-image", examName: "SSC Signature", width: 709, height: 236, minKb: 10, maxKb: 20, showSignatureOption: false },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch prepare SSC signatures with Pro.", affiliateSlot: "design" },
	},
	{
		slug: "upsc-photo-resizer",
		route: "/upsc-photo-resizer",
		parentToolSlug: "upsc-photo-resizer",
		parentToolRoute: "/upsc-photo-resizer",
		title: "UPSC Photo and Signature Resizer (20-200 KB)",
		h1: "UPSC Photo and Signature Resizer",
		keyword: "upsc photo resizer",
		difficulty: "low",
		intent: "UPSC applicants need photo.jpg of 20KB to 200KB with 75% face coverage, and signature.jpg with three signatures, 20KB to 100KB.",
		searchIntent: "UPSC form photo preparation.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Make the two files UPSC asks for: photo.jpg of 20 to 200 KB with the face filling 75%, and signature.jpg with three signatures at 350 to 500 pixels.",
		intro: "UPSC takes a photo of 20 to 200 KB in which the face covers three quarters of the picture, and one file with your signature written three times. This page makes both, with the file names the portal expects.",
		steps: ["Add a front-facing photo taken against a white wall.", "Zoom until your head fills the dashed oval, with both ears visible.", "Download photo.jpg.", "Open Signature × 3, add the sheet with three signatures, and download signature.jpg."],
		useCases: ["Civil Services, CDS, NDA and other UPSC forms", "A photo that was refused for low face coverage", "The new triple signature"],
		commonProblems: ["Shoulders and tie in the picture mean the face is too small for UPSC.", "One signature is not enough; the portal wants three, one below the other.", "A file called photo (1).jpg has to be renamed."],
		faqs: [
			{ question: "Is the UPSC limit 200 KB or 300 KB?", answer: "The portal instructions say 200 KB. Some notices still print 300 KB, and a file under 200 KB suits both." },
			{ question: "Does UPSC take a live photo as well?", answer: "Yes. It is compared with the uploaded photo, and a mismatch stops the application." },
		],
		relatedSlugs: ["upsc-signature-resizer", "ssc-photo-resizer", "compress-image-to-50kb", "resize-image-in-cm", "form-image-size-checker"],
		recommendedCTA: "Batch prepare UPSC images with Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "exam-image", examName: "UPSC", width: 600, height: 600, minKb: 20, maxKb: 200, showSignatureOption: true },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch prepare UPSC photos and signatures with Pro.", affiliateSlot: "design" },
	},
	{
		slug: "upsc-signature-resizer",
		route: "/upsc-signature-resizer",
		parentToolSlug: "upsc-photo-resizer",
		parentToolRoute: "/upsc-photo-resizer",
		title: "UPSC Signature Resizer: 3 Signatures, 20-100 KB",
		h1: "UPSC Signature Resizer",
		keyword: "upsc signature resizer",
		difficulty: "low",
		intent: "UPSC applicants need one JPG with three signatures, 20KB to 100KB, 350 to 500 pixels.",
		searchIntent: "Prepare the UPSC triple signature image.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: true,
		monetizationSafety: "safe",
		metaDescription: "Make the UPSC signature file: three signatures one below the other, 350 to 500 pixels, 20 to 100 KB, saved as signature.jpg from a phone picture.",
		intro: "UPSC wants your signature three times in one picture. This page opens on that file: 450 × 500 pixels, 20 to 100 KB, saved as signature.jpg.",
		steps: ["Sign three times on unlined white paper, one below the other, in black.", "Photograph all three together and add the picture.", "Check that no signature touches the edge.", "Download and keep the name signature.jpg."],
		useCases: ["The signature box on the UPSC portal", "Replacing an old file that has only one signature", "Bringing a scan into 350 to 500 pixels"],
		commonProblems: ["Signatures that touch each other are hard to tell apart; leave a gap.", "Lined or colored paper is not allowed.", "A sideways picture is refused, so turn it upright."],
		faqs: [
			{ question: "Can I sign once and copy it three times on the computer?", answer: "The instructions ask you to sign three times on paper. Do that instead of pasting copies." },
			{ question: "Why 450 × 500 pixels?", answer: "UPSC allows 350 to 500 pixels. A slightly upright picture has room for three signatures." },
		],
		relatedSlugs: ["upsc-photo-resizer", "ssc-signature-resizer", "form-image-size-checker", "jpg-to-pdf-exam-forms", "pdf-compressor-under-200kb"],
		recommendedCTA: "Batch process UPSC document images with Pro.",
		canonicalStrategy: "Standalone signature preset page canonicalized to itself.",
		toolPreset: { type: "exam-image", examName: "UPSC Signature", width: 450, height: 500, minKb: 20, maxKb: 100, showSignatureOption: false },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch process signatures with SopKit Pro.", affiliateSlot: "design" },
	},
	{
		slug: "neet-photo-resizer",
		route: "/neet-photo-resizer",
		parentToolSlug: "neet-photo-resizer",
		parentToolRoute: "/neet-photo-resizer",
		title: "NEET Photo, Signature and Fingerprint Resizer",
		h1: "NEET Photo, Signature and Fingerprint Resizer",
		keyword: "neet photo resizer",
		difficulty: "low",
		intent: "NEET applicants need a photo of 10KB to 200KB, a signature of 10KB to 100KB and finger impressions of 10KB to 200KB.",
		searchIntent: "NEET application image preparation.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Resize the NEET (UG) photo to 10-200 KB, the signature to 10-100 KB and the finger prints to 10-200 KB. Rules from the 2026 bulletin, no upload.",
		intro: "Three tabs for the three NEET images: photo, signature, and the finger and thumb impressions of both hands. The KB ranges are those of the 2026 Information Bulletin.",
		steps: ["Frame your face in the Passport photo tab and download it.", "Add your signature in the second tab.", "Add the sheet with your impressions in the third.", "Open each file once more at full size before you submit the form."],
		useCases: ["NEET (UG) application images", "Finger and thumb impression sheets", "A clearer copy of a photo that is over 200 KB"],
		commonProblems: ["Too much ink closes the ridges of a fingerprint.", "The images cannot be corrected after submission.", "The 4 × 6 inch photo is a print for the admit card proforma, not an upload."],
		faqs: [
			{ question: "Does the bulletin give a pixel size?", answer: "No, only KB and “passport size”. This page starts at 413 × 531 pixels, which you can change." },
			{ question: "Can the photo be black and white?", answer: "Yes, for NEET (UG) 2026 both color and black and white are allowed." },
		],
		relatedSlugs: ["jee-photo-resizer", "cuet-photo-resizer", "compress-image-to-50kb", "signature-resizer-under-20kb", "resize-image-in-cm"],
		recommendedCTA: "Batch prepare NTA images with Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "exam-image", examName: "NEET", width: 413, height: 531, minKb: 10, maxKb: 200, showSignatureOption: true },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch prepare NEET photos with Pro.", affiliateSlot: "design" },
	},
	{
		slug: "jee-photo-resizer",
		route: "/jee-photo-resizer",
		parentToolSlug: "jee-photo-resizer",
		parentToolRoute: "/jee-photo-resizer",
		title: "JEE Main Photo and Signature Resizer 2027",
		h1: "JEE Main Photo and Signature Resizer",
		keyword: "jee photo resizer",
		difficulty: "low",
		intent: "JEE (Main) candidates need a color photo of 10KB to 200KB and a signature of 10KB to 100KB.",
		searchIntent: "JEE form photo preparation.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Make the JEE (Main) 2027 color photo 10-200 KB and the signature 10-100 KB. Drag to frame the face, see the finished size, and download the JPG.",
		intro: "JEE (Main) 2027 asks for a color photo of 10 to 200 KB and a signature of 10 to 100 KB. Frame the face, check the size, and save both files.",
		steps: ["Add your photo to the Scanned photo tab.", "Drag and zoom until the head fills the oval.", "Download it, then open the Signature tab.", "Add your signature and download the second file."],
		useCases: ["JEE (Main) Session 1 and Session 2 forms", "A face at the side of a wide picture", "iPhone HEIC pictures"],
		commonProblems: ["A black and white photo does not meet the 2027 rule, which asks for color.", "Certificates have to be PDF, not JPG.", "JEE (Advanced) is a separate form with its own rules."],
		faqs: [
			{ question: "Which bulletin do the numbers come from?", answer: "JEE (Main)-2027, pages 8 and 9, dated 24 October 2026." },
			{ question: "Is a live photo taken too?", answer: "Yes, during the application. You can repeat it if it is not good." },
		],
		relatedSlugs: ["neet-photo-resizer", "cuet-photo-resizer", "jpg-to-pdf-exam-forms", "form-image-size-checker"],
		recommendedCTA: "Batch prepare exam photos with Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "exam-image", examName: "JEE", width: 413, height: 531, minKb: 10, maxKb: 200, showSignatureOption: true },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch prepare JEE photos with Pro.", affiliateSlot: "design" },
	},
	{
		slug: "resize-image-in-cm",
		route: "/resize-image-in-cm",
		parentToolSlug: "image-resizer",
		parentToolRoute: "/image-resizer",
		title: "Resize Image in CM at Any DPI (JPG, PNG)",
		h1: "Resize Image in CM",
		keyword: "resize image in cm",
		difficulty: "low",
		intent: "Users have a photo size in centimetres and need a file that prints at that size.",
		searchIntent: "Resize a photo by centimeter dimensions.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Resize a photo to an exact size in cm, mm or inches at 72 to 1200 DPI. The DPI is saved inside the JPG or PNG, and you can set a limit in KB.",
		intro: "Type the width and height in centimetres, choose a DPI, and the photo is saved with the matching number of pixels and that DPI inside the file. A size of 3.5 x 4.5 cm at 300 DPI becomes 413 x 531 pixels.",
		steps: ["Choose the photo or signature.", "Type Width and Height in centimetres, or press a common size such as 3.5 x 4.5 cm.", "Leave Resolution (DPI) at 300 for print, or pick the value your form names.", "Check File size and Prints at in the Result panel, then download."],
		useCases: ["A form that gives the photo size in centimetres", "A print that has to come out at an exact size", "A centimetre size together with a limit in KB"],
		commonProblems: ["The same size in cm has different pixels at different DPI values, so follow the DPI in the instructions if there is one.", "A photo with another shape is cropped, padded or stretched; choose which under If the photo has another shape.", "A print dialog set to Fit to page changes the size again."],
		faqs: [
			{ question: "How many pixels is 3.5 x 4.5 cm?", answer: "413 x 531 at 300 DPI and 276 x 354 at 200 DPI." },
			{ question: "Is there a KB limit?", answer: "Only if you type one. The box is empty at the start, and the JPG is then saved at high quality." },
		],
		relatedSlugs: ["image-resizer", "image-dpi-converter", "passport-photo-maker", "form-image-size-checker", "compress-image-to-20kb"],
		recommendedCTA: "Batch resize form photos with Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch resize images with SopKit Pro.", affiliateSlot: "design" },
	},
	{
		slug: "signature-resizer-under-20kb",
		route: "/signature-resizer-under-20kb",
		parentToolSlug: "signature-resizer-under-20kb",
		parentToolRoute: "/signature-resizer-under-20kb",
		title: "Signature Resizer Under 20 KB for Forms",
		h1: "Signature Resizer Under 20 KB",
		keyword: "signature resizer under 20kb",
		difficulty: "low",
		intent: "Users have a photographed signature that an upload form refuses for being larger than 20 KB.",
		searchIntent: "Bring a signature picture under a KB limit and whiten the paper.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Bring a photographed signature under 20 KB as a JPG. Whiten the paper with Contrast and Brightness, set width and height in pixels and see the new size.",
		intro: "The page starts at 350 × 150 pixels and a limit of 20 KB. The whole signature is kept, and white space fills the rest of the frame. For SSC, UPSC, NEET or JEE, open the page of that exam instead, because each has its own size.",
		steps: ["Click Upload Scanned Signature and choose the picture.", "Raise Contrast and Brightness until the paper is white and the ink still dark.", "Enter the Width, Height and Max KB Limit from your form.", "Read File Size under Signature Output and download the JPG."],
		useCases: ["A job or college form that says the signature must be below 20 KB", "A signature photographed on paper that came out gray", "A form with its own pixel size for the signature"],
		commonProblems: ["Some forms also set a lower limit, often 10 KB. This page only looks at the upper one, so check File Size against both.", "Force Pure Black & White makes thin strokes break. Lower the paper's gray with Brightness first.", "A signature photographed from far away leaves a small scrawl in a white box. Crop the picture close to the ink before you add it."],
		faqs: [
			{ question: "Which forms ask for a signature of at most 20 KB?", answer: "SSC and the IBPS bank exams are two: their 2026 notices ask for a JPG of 10 to 20 KB. Other exams allow more, so read the current notice before you resize." },
			{ question: "Can I use a signature typed in a handwriting font?", answer: "Exam notices ask for your own signature on white paper. A typed one can lead to rejection." },
		],
		relatedSlugs: ["ssc-signature-resizer", "upsc-signature-resizer", "resize-image-in-cm", "form-image-size-checker", "compress-image-to-20kb"],
		recommendedCTA: "Batch resize signatures with SopKit Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: false, proUpsell: "Batch resize signatures with Pro.", affiliateSlot: "design" },
	},
	{
		slug: "image-dpi-converter",
		route: "/image-dpi-converter",
		parentToolSlug: "image-dpi-converter",
		parentToolRoute: "/image-dpi-converter",
		title: "DPI Converter: Change an Image to 300 DPI",
		h1: "Image DPI Converter",
		keyword: "image dpi converter",
		difficulty: "low",
		intent: "Users need a photo whose DPI and physical size match a print or form requirement.",
		searchIntent: "Convert or inspect image DPI.",
		category: "Exam Image Tools",
		categoryHub: "/exam-image-tools",
		priority: 1,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Change an image to 300 DPI two ways: rewrite only the DPI in a JPG or PNG with no pixel changed, or resize it to a print size in inches or cm.",
		intro: "The first tab rewrites the DPI number of a JPG or PNG and leaves every pixel alone. The second makes a new picture with the right number of pixels for a print size.",
		steps: ["Stay on Change only the DPI, or switch to Resize to a print size.", "Add one or more images.", "Set New DPI, which starts at 300.", "Download each file, or all of them as a ZIP."],
		useCases: ["A printer or journal that rejects a file marked 72 DPI", "Finding out which DPI a file carries", "Preparing a photo for a 4 x 6 inch print at 300 DPI"],
		commonProblems: ["A higher DPI number does not sharpen a small photo; only more pixels do.", "Most upload forms look at pixels and KB and ignore the DPI.", "WebP and HEIC files come back as PNG, because the DPI is written only into JPG and PNG."],
		faqs: [
			{ question: "Does converting to 300 DPI improve quality?", answer: "No. The number tells a printer how large to print the pixels you already have." },
			{ question: "How do pixels, DPI and print size relate?", answer: "Pixels = inches x DPI. A 4 x 6 inch print at 300 DPI needs 1200 x 1800 pixels." },
		],
		relatedSlugs: ["resize-image-in-cm", "image-resizer", "passport-photo-maker", "photo-enhancer", "form-image-size-checker"],
		recommendedCTA: "Use Pro for batch DPI and size conversion.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: true, proUpsell: "Batch convert image DPI with Pro.", affiliateSlot: "design" },
	},
	{
		slug: "75-attendance-calculator",
		route: "/75-attendance-calculator",
		parentToolSlug: "75-attendance-calculator",
		parentToolRoute: "/75-attendance-calculator",
		title: "75% Attendance Calculator: Classes You Can Miss",
		h1: "75 Attendance Calculator",
		keyword: "75 attendance calculator",
		difficulty: "low",
		intent: "Students need to know attendance shortage or safe bunk count.",
		searchIntent: "Attendance percentage and classes-to-attend calculator.",
		category: "Student Calculators",
		categoryHub: "/student-calculators",
		priority: 2,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Calculate your 75% attendance, how many classes you can miss, or how many classes you must attend to recover. Free student calculator.",
		intro: "Enter attended and total classes to see whether you are above 75%, how many upcoming classes you can skip while staying above it, or how many consecutive classes you must attend to climb back.",
		steps: ["Enter Classes Attended and Total Classes Conducted.", "Keep the target at 75%, or type your institution's rule.", "Read Safe Bunks Left if you are above the target, or Classes Needed if you are below it.", "Move the slider to see your percentage after attending more classes, or open the Semester Multi-Course Tracker for one row per subject."],
		useCases: ["Checking a shortage before an attendance cutoff", "Deciding whether one more absence is safe", "Planning how many classes to attend to recover from a shortfall"],
		commonProblems: ["Lectures and practicals are sometimes counted separately, so run the calculation per subject if your college does.", "Rounding rules differ: 74.6% may or may not count as 75% depending on the department.", "The recovery count assumes classes keep being held; holidays or cancelled sessions change it."],
		faqs: [
			{ question: "How is the attendance percentage worked out?", answer: "Attended classes divided by total classes conducted, multiplied by 100." },
			{ question: "How does it compute classes I can still miss?", answer: "It finds the largest number of additional absences for which (attended) / (total + absences) stays at or above the target." },
			{ question: "How does it compute classes I must attend?", answer: "It finds the smallest number of consecutive attended classes for which (attended + n) / (total + n) reaches the target." },
		],
		relatedSlugs: ["sgpa-calculator", "cgpa-calculator", "required-marks-calculator", "cgpa-to-percentage-calculator"],
		recommendedCTA: "Save ad-free calculator presets with SopKit Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "attendance" },
		monetization: { adsAllowed: true, affiliateAllowed: false, serviceCTA: false, proUpsell: "Save calculator presets with SopKit Pro." },
	},
	{
		slug: "sgpa-calculator",
		route: "/sgpa-calculator",
		parentToolSlug: "sgpa-calculator",
		parentToolRoute: "/sgpa-calculator",
		title: "SGPA Calculator - Semester Grade Point Average Online",
		h1: "SGPA Calculator",
		keyword: "sgpa calculator",
		difficulty: "medium",
		intent: "Students calculate a semester grade average from credits and grade points.",
		searchIntent: "Academic grade calculation.",
		category: "Student Calculators",
		categoryHub: "/student-calculators",
		priority: 2,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Enter credits and grade points for each course to get your semester SGPA, with the credit points shown. Takes half credits and half grade points.",
		intro: "Type the credits and the grade point of every course in the semester. The page adds credits x grade point, divides by the total credits and shows both totals next to the SGPA.",
		steps: ["Press Clear all to remove the sample rows.", "Enter Credits and Grade pt for each course.", "Use Add course for more rows.", "Compare the credit points and credits with your marksheet."],
		useCases: ["Checking a semester result before the official grade card arrives", "Seeing how a single low grade moves the semester average", "Feeding semester values into the CGPA tab afterwards"],
		commonProblems: ["Use the grade points your own university assigns; the letter table under the boxes is the UGC one.", "Leave out audit and non-credit courses, but keep a failed course with 0 points.", "Marks out of 100 are not grade points."],
		faqs: [
			{ question: "What is the formula?", answer: "SGPA = sum of (credits x grade point) divided by the sum of credits." },
			{ question: "Does it turn SGPA into CGPA?", answer: "The CGPA tab does. Enter each semester's SGPA with its total credits there." },
		],
		relatedSlugs: ["cgpa-calculator", "cgpa-to-percentage-calculator", "required-marks-calculator", "75-attendance-calculator"],
		recommendedCTA: "Save grade calculator presets with Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "grades", defaultTab: "sgpa" },
		monetization: { adsAllowed: true, affiliateAllowed: false, serviceCTA: false, proUpsell: "Save semester grade presets with Pro." },
	},
	{
		slug: "cgpa-calculator",
		route: "/cgpa-calculator",
		parentToolSlug: "cgpa-calculator",
		parentToolRoute: "/cgpa-calculator",
		title: "CGPA Calculator - Calculate CGPA from Semester SGPA",
		h1: "CGPA Calculator",
		keyword: "cgpa calculator",
		difficulty: "medium",
		intent: "Students calculate a credit-weighted CGPA from semester SGPA values.",
		searchIntent: "Academic cumulative grade calculation.",
		category: "Student Calculators",
		categoryHub: "/student-calculators",
		priority: 2,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Work out your CGPA from semester SGPAs and credits with the UGC formula. Leave credits blank for a plain average, or add a semester to plan ahead.",
		intro: "Enter the SGPA and the total credits of each semester. The page weights every semester by its credits, as the UGC guidelines do, and also shows the plain average when the two differ.",
		steps: ["Press Clear all to empty the sample rows.", "Enter the SGPA of each finished semester.", "Enter that semester's total credits, or leave the whole column empty for a plain average.", "Use Add semester for more rows, including one you are planning."],
		useCases: ["Checking placement or scholarship eligibility that is stated as a minimum CGPA", "Estimating the CGPA after a projected semester result", "Combining SGPA values computed on the SGPA tab"],
		commonProblems: ["Credits have to be filled in for every semester or for none.", "Use the SGPA from your latest marksheet for a semester with a repeat exam.", "SGPAs that are already rounded can shift the last digit."],
		faqs: [
			{ question: "How is the result calculated?", answer: "Each SGPA is multiplied by that semester's credits, and the sum is divided by the total credits. Without credits it is a plain average." },
			{ question: "My university weights by credits. Will this match?", answer: "Yes, if you enter the credits printed on your marksheets." },
		],
		relatedSlugs: ["sgpa-calculator", "cgpa-to-percentage-calculator", "required-marks-calculator", "75-attendance-calculator"],
		recommendedCTA: "Save academic calculator presets with Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "grades", defaultTab: "cgpa" },
		monetization: { adsAllowed: true, affiliateAllowed: false, serviceCTA: false, proUpsell: "Save academic presets with Pro." },
	},
	{
		slug: "cgpa-to-percentage-calculator",
		route: "/cgpa-to-percentage-calculator",
		parentToolSlug: "cgpa-to-percentage-calculator",
		parentToolRoute: "/cgpa-to-percentage-calculator",
		title: "CGPA to Percentage Calculator: 9.5, 10 or 9",
		h1: "CGPA to Percentage Calculator",
		keyword: "cgpa to percentage calculator",
		difficulty: "medium",
		intent: "Students need a percentage estimate from a CGPA for forms and eligibility criteria.",
		searchIntent: "Convert CGPA to percentage.",
		category: "Student Calculators",
		categoryHub: "/student-calculators",
		priority: 2,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Multiply a CGPA by 9.5, 10 or 9 to get a percentage, with the formula shown under the result. Check which factor your university publishes first.",
		intro: "Enter your CGPA and pick a factor: 9.5 (the CBSE rule), 10 or 9. The page multiplies the two and prints the formula under the result, so you can quote it on a form.",
		steps: ["Enter your CGPA.", "Pick the factor your university publishes: 9.5, 10 or 9.", "Read the percentage, shown to one decimal place.", "If your university subtracts a constant or uses a table, work it out by that rule instead."],
		useCases: ["Forms that ask for a percentage when your transcript only shows CGPA", "Checking a percentage-based eligibility cutoff", "Comparing results from the 9.5x and 10x conventions"],
		commonProblems: ["There is no box for another factor or for a formula with an offset, such as (CGPA - 0.75) x 10.", "A cutoff of 60% can be met under one factor and missed under another.", "Rounding the CGPA before converting shifts the percentage."],
		faqs: [
			{ question: "Which factor should I use?", answer: "The one your university publishes. The 9.5 rule was made by CBSE for its own Class 10 results." },
			{ question: "Is the percentage official?", answer: "No. Only your university can certify the conversion of its own grades." },
			{ question: "Can it convert a percentage to CGPA?", answer: "Not directly. Divide the percentage by the same factor." },
		],
		relatedSlugs: ["cgpa-calculator", "sgpa-calculator", "required-marks-calculator", "75-attendance-calculator"],
		recommendedCTA: "Save common university formulas with Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "grades", defaultTab: "cgpa-pct" },
		monetization: { adsAllowed: true, affiliateAllowed: false, serviceCTA: false, proUpsell: "Save conversion presets with Pro." },
	},
	{
		slug: "required-marks-calculator",
		route: "/required-marks-calculator",
		parentToolSlug: "required-marks-calculator",
		parentToolRoute: "/required-marks-calculator",
		title: "Required Marks Calculator - Final Exam Marks Needed",
		h1: "Required Marks Calculator",
		keyword: "required marks calculator",
		difficulty: "low",
		intent: "Students need the marks required in a final paper to reach a target percentage in a subject.",
		searchIntent: "Calculate marks needed in final exam.",
		category: "Student Calculators",
		categoryHub: "/student-calculators",
		priority: 2,
		standalone: false,
		monetizationSafety: "safe",
		metaDescription: "Find the marks you need in the final exam from your internals, the paper's maximum and a target percentage, with a table from 33% to 90%.",
		intro: "Enter your internal marks, their maximum, the size of the final paper and a target percentage. The page gives the marks to aim for, rounded up to a whole mark, and repeats the sum for eight common targets from 33% to 90%.",
		steps: ["Fill in Internal marks scored and Internal marks out of.", "Enter Final exam out of.", "Type the Target for the subject (%).", "Compare the answer with any separate pass mark for the written paper."],
		useCases: ["Working out the pass mark needed after weak internals", "Setting a study target for a specific grade boundary", "Checking whether a grade is still mathematically possible"],
		commonProblems: ["Enter internals as they count in the total, for example out of 20 after scaling.", "Many boards set a separate minimum for the written paper, which this sum does not know.", "Grace marks and moderation are decided after the exam."],
		faqs: [
			{ question: "How is the answer worked out?", answer: "Target % x (internal maximum + paper maximum), minus the marks you already have, rounded up." },
			{ question: "What if the target is out of reach?", answer: "The page says so and shows the highest percentage you can still get." },
		],
		relatedSlugs: ["sgpa-calculator", "cgpa-calculator", "75-attendance-calculator"],
		recommendedCTA: "Save grade targets with Pro.",
		canonicalStrategy: "Registry tool page; this entry only supplies the on-page guidance.",
		toolPreset: { type: "grades", defaultTab: "req-marks" },
		monetization: { adsAllowed: true, affiliateAllowed: false, serviceCTA: false, proUpsell: "Save target marks presets with Pro." },
	},
	{
		slug: "qr-code-for-wifi",
		route: "/qr-code-for-wifi",
		parentToolSlug: "qr-code-generator",
		parentToolRoute: "/qr-code-generator",
		title: "QR Code for WiFi Password - Free WiFi QR Generator",
		h1: "QR Code for WiFi Password",
		keyword: "qr code for wifi",
		difficulty: "low",
		intent: "People want guests to join a WiFi network by scanning instead of typing the password.",
		searchIntent: "Generate WiFi QR details.",
		category: "Small Business QR Tools",
		categoryHub: "/qr-tools",
		priority: 4,
		standalone: true,
		monetizationSafety: "safe",
		metaDescription: "Create a WiFi QR code for guests to scan and join your network. Useful for cafes, offices, rentals, and homes. Free and no signup.",
		intro: "A WiFi QR code is not a link. It holds a WIFI: text with the security type, network name and password, which phone cameras recognise and offer to join. The box here starts with that text filled in, so you only replace the name and the password; the general QR generator starts with a web address.",
		steps: ["Replace Guest-WiFi in the text with your exact network name (SSID), keeping the capital letters.", "Replace guest-password with the password, and change T:WPA if the network uses another security type.", "The code redraws as you type. Download it as PNG or SVG.", "Scan it with an iPhone and an Android phone before printing."],
		useCases: ["A guest WiFi card at a cafe counter or hotel room", "An office visitor network sign", "A rental or homestay welcome sheet"],
		commonProblems: ["The SSID is case-sensitive, and a typo produces a code that scans but never connects.", "A semicolon in the password must be escaped with a backslash or the payload breaks.", "Printing the main network's password on a public card exposes it; use a guest network."],
		faqs: [
			{ question: "What text does a WiFi QR code contain?", answer: "The format is WIFI:T:<security>;S:<network name>;P:<password>;; where T is WPA, WEP, or nopass. The page pre-fills this so you can edit the values in place." },
			{ question: "Will the code work on iPhone and Android?", answer: "Both platforms recognise the WIFI: payload from the built-in camera app and prompt to join the network." },
			{ question: "How is this different from the regular QR generator?", answer: "Only the starting payload. The regular generator starts with a URL; this page starts with the WIFI: format so you do not have to type it from memory." },
			{ question: "Does SopKit see my WiFi password?", answer: "No. The QR image is rendered in your browser and the text is never sent to SopKit." },
		],
		relatedSlugs: ["qr-code-for-upi-payment", "qr-code-generator", "qr-code-reader", "password-generator"],
		recommendedCTA: "Need branded guest WiFi cards? Hire us.",
		canonicalStrategy: "Standalone WiFi payload page canonicalized to itself.",
		toolPreset: { type: "qr", sample: "WIFI:T:WPA;S:Guest-WiFi;P:guest-password;;" },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: true, proUpsell: "Create branded QR packs with Pro.", affiliateSlot: "design" },
	},
	{
		slug: "qr-code-for-upi-payment",
		route: "/qr-code-for-upi-payment",
		parentToolSlug: "qr-code-generator",
		parentToolRoute: "/qr-code-generator",
		title: "QR Code for UPI Payment - Free UPI QR Generator",
		h1: "QR Code for UPI Payment",
		keyword: "qr code for upi payment",
		difficulty: "low",
		intent: "Small businesses and individuals need a scannable UPI payment QR without a payment provider's app.",
		searchIntent: "Generate QR code for UPI payment link.",
		category: "Small Business QR Tools",
		categoryHub: "/qr-tools",
		priority: 4,
		standalone: true,
		monetizationSafety: "safe",
		metaDescription: "Create a QR code for a UPI payment link for shops, stalls, invoices, and small business payments. Free and no signup.",
		intro: "A UPI QR code holds a upi://pay link with your UPI ID (VPA) and payee name. The box here starts with that link, so you replace name@upi and Business with your own; the general QR generator starts with a web address.",
		steps: ["Replace name@upi in the link with your UPI ID and Business with your payee name. Write a space in the name as %20.", "Add &am=<amount> for a fixed amount, or leave it out so the payer enters one.", "The code redraws as you type. Download it as PNG or SVG.", "Scan it with a UPI app and check the name and ID it shows before printing."],
		useCases: ["A counter-top payment card for a shop or stall", "A fixed-amount QR on an invoice", "A payment QR at an event table without a provider's hardware"],
		commonProblems: ["A typo in the UPI ID sends money to the wrong account or fails; verify by scanning first.", "A missing pn= (payee name) parameter makes some apps show a blank payee.", "A QR printed too small is hard to scan at a counter; test the printed size, not only the screen."],
		faqs: [
			{ question: "What does the UPI payload look like?", answer: "upi://pay?pa=<UPI ID>&pn=<payee name>, with optional &am=<amount> and &cu=INR. The page pre-fills the required part." },
			{ question: "Does SopKit handle the payment?", answer: "No. The QR code only carries the link; the transaction happens in the payer's UPI app with your bank." },
			{ question: "Can I fix the amount?", answer: "Yes. Append &am=<amount> to the link before generating. Leave it out for an open amount." },
			{ question: "How is this different from the regular QR generator?", answer: "Only the pre-filled upi://pay payload. The regular generator starts from a web URL." },
		],
		relatedSlugs: ["qr-code-for-wifi", "qr-code-generator", "qr-code-reader", "receipt-generator"],
		recommendedCTA: "Need a payment-ready landing page? Hire us.",
		canonicalStrategy: "Standalone UPI payload page canonicalized to itself.",
		toolPreset: { type: "qr", sample: "upi://pay?pa=name@upi&pn=Business" },
		monetization: { adsAllowed: true, affiliateAllowed: true, serviceCTA: true, proUpsell: "Create branded payment QR packs with Pro.", affiliateSlot: "design" },
	},
];

export const seoOpportunityMap = new Map(
	seoOpportunities.filter((item): item is SeoOpportunity => item != null).map((item) => [item.slug, item]),
);
export const seoOpportunityRouteMap = new Map(
	seoOpportunities.filter((item): item is SeoOpportunity => item != null).map((item) => [item.route, item]),
);

export function getSeoOpportunityBySlug(slug: string) {
	return seoOpportunityMap.get(slug);
}

export function getSeoOpportunityByRoute(route: string) {
	return seoOpportunityRouteMap.get(route);
}

export function getStandaloneSeoOpportunities() {
	return seoOpportunities.filter((item) => item.standalone);
}

export function getSeoOpportunitiesByCategory(category: string) {
	return seoOpportunities.filter((item) => item.category === category);
}

export function getRelatedSeoOpportunities(item: SeoOpportunity, limit = 8) {
	const related = item.relatedSlugs
		.map((slug) => seoOpportunityMap.get(slug))
		.filter((relatedItem): relatedItem is SeoOpportunity => Boolean(relatedItem));

	const sameCategory = seoOpportunities.filter(
		(candidate) =>
			candidate.category === item.category &&
			candidate.slug !== item.slug &&
			!related.some((existing) => existing.slug === candidate.slug),
	);

	return [...related, ...sameCategory].slice(0, limit);
}
