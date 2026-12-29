export interface BlogArticle {
	slug: string;
	title: string;
	description: string;
	// First publication date, taken from the commit that added the post.
	date: string;
	// Last substantive edit, taken from git history; defaults to `date`.
	dateModified?: string;
	featuredToolRoutes?: string[];
	readTimeMinutes?: number;
	intro?: string;
	sections?: {
		heading: string;
		paragraphs: string[];
		toolRoutes?: string[];
	}[];
	faqs?: {
		question: string;
		answer: string;
	}[];
}

export const blogs: BlogArticle[] = [
	{
		slug: "how-to-master-ai-image-generation-2026-guide",
		title: "How to Write Prompts for AI Image Generators",
		description: "How to describe a picture so that an AI model draws what you mean: subject, place and light, the right shape, a seed to repeat it, and what the free limit is.",
		date: "2026-06-04",
		dateModified: "2026-12-30",
		readTimeMinutes: 12,
		featuredToolRoutes: ["/ai-image-generator"],
		intro: "An image model draws what you describe, and fills every gap with a guess. This guide shows how to describe a picture so that fewer gaps remain, which shape to ask for, how to repeat a result, and what happens to your words when the drawing is done by an outside service.",
		sections: [
			{
				heading: "Structuring Prompts That Produce Consistent Results",
				paragraphs: [
					"Effective image prompts describe five concrete elements in order: subject, action or pose, lighting, composition/framing, and surface texture. Instead of stacking vague adjectives like 'ultra realistic 8k masterpiece', specify concrete camera and lighting cues such as 'soft overcast window light, shallow depth of field, 50mm lens framing'.",
					"Change one thing at a time. Keep the subject and swap the light or the style, and you can see what each word does. In the AI Image Generator, Use these settings again brings back the words, shape and seed of an earlier picture on the page. Nothing is stored after you close the page, so save the pictures you want to keep."
				],
				toolRoutes: ["/ai-image-generator"]
			},
			{
				heading: "Shape, seed and the outside service",
				paragraphs: [
					"Choose the shape before you generate, because cropping later throws pixels away: 16:9 for a wide header, 1:1 for an avatar, 9:16 for a phone story. The free service delivers small pictures. The square is 768 by 768 pixels and the wide shape 1,024 by 576, which is enough for a web page and too little for a poster. The same words, shape and seed number gave us the same picture twice.",
					"Most tools on SopKit work on your own device. This one does not: your description goes to Pollinations, an outside service, which draws the picture and allows one free picture every 45 seconds. Leave out client names, unreleased products and personal details."
				]
			}
		],
		faqs: [
			{
				question: "Does AI image generation run locally or on a remote server?",
				answer: "On a remote server. The AI Image Generator sends your description to Pollinations and shows the picture that comes back. SopKit does not store the description or the picture."
			},
			{
				question: "How can I keep a consistent visual style across multiple images?",
				answer: "Reuse the same words for light and medium, such as \"flat vector illustration\", and the same style setting. A fixed seed keeps the composition close when you change a single word."
			},
			{
				question: "Can I use generated images commercially?",
				answer: "Licensing depends on the upstream model provider and your local copyright rules. Avoid generating trademarked logos, real likenesses, or copyrighted characters for commercial campaigns."
			}
		]
	},
	{
		slug: "2026-seo-audit-checklist-dominate-search",
		title: "SEO Audit Checklist: Crawling, Sitemaps and Content",
		description: "A short SEO audit checklist: what belongs in a sitemap, how to test robots.txt, canonicals and meta tags, and how to spot pages that say too little.",
		date: "2026-06-04",
		dateModified: "2026-12-30",
		readTimeMinutes: 18,
		featuredToolRoutes: ["/meta-tag-checker"],
		intro: "Technical SEO performance depends on clean crawlability, accurate structured metadata, fast interactive rendering, and genuinely helpful content on every indexed URL. Rather than stuffing keywords or duplicating landing templates, modern search engines reward sites whose pages answer concrete user questions cleanly. This practical checklist helps you spot structural errors before requesting a search or ad review.",
		sections: [
			{
				heading: "Crawlability, Sitemaps & Index Hygiene",
				paragraphs: [
					"Every URL in an XML sitemap should return HTTP 200 directly, name itself as canonical and be open to indexing. Redirected URLs, soft 404s and noindex pages send search engines contradictory signals, and crawling them takes time that your real pages could have had.",
					"Test your rules with the robots.txt Tester, then read a page's title, description, canonical, robots and social tags with the Meta Tag Checker. It does not show response headers, so look for a noindex sent as X-Robots-Tag in your browser's Network panel. Do this before you submit an updated sitemap in Search Console."
				],
				toolRoutes: ["/meta-tag-checker", "/robots-txt-tester"]
			},
			{
				heading: "Eliminating Thin Content & Aligning Search Intent",
				paragraphs: [
					"Audit every indexed page against real user value: interactive tools should also explain how calculations work, document supported file formats or limitations, show worked examples, and provide accurate FAQs. Thin doorway permutations or outdated claims hurt user trust.",
					"Verify heading hierarchy (one descriptive H1 per page followed by ordered H2/H3 subsections), descriptive 50–60 character title tags, and natural 140–160 character meta descriptions tailored to each page's actual utility."
				],
				toolRoutes: ["/heading-hierarchy", "/serp-snippet-preview"]
			}
		],
		faqs: [
			{
				question: "What causes low-value or thin-content flags during site reviews?",
				answer: "Indexing large sets of repetitive programmatic pages with minimal unique explanation, outdated numbers, placeholder copy, or poor mobile usability frequently triggers thin-content flags."
			},
			{
				question: "Should utility pages without long documentation still sit in the sitemap?",
				answer: "Only pages offering complete, unique explanatory context and verified utility belong in an indexable XML sitemap; raw utility variants or external embeds should carry noindex."
			},
			{
				question: "How often should I run a technical SEO check?",
				answer: "Check automated metadata, canonical links, sitemap indexability, and Core Web Vitals on every major route or template change, and review Search Console coverage reports monthly."
			}
		]
	},
	{
		slug: "maximizing-pdf-productivity-top-workflows-2026",
		title: "Maximizing PDF Productivity: Top Workflows for Professionals",
		description: "Unlock the full potential of your PDF documents with these professional workflows. Learn how to merge, split, and convert PDFs without expensive software.",
		date: "2026-06-04",
		dateModified: "2026-12-30",
		readTimeMinutes: 11,
		featuredToolRoutes: ["/pdf-editor"],
		intro: "PDF remains the standard format for contracts, receipts, research papers, and application forms—yet everyday tasks like combining scans, extracting pages, redacting private numbers, or unlocking your own protected copy often push people toward desktop subscriptions or risky file uploads. Modern WebAssembly PDF engines run those operations locally inside browser memory.",
		sections: [
			{
				heading: "Organizing, Merging & Extracting Pages Without Uploads",
				paragraphs: [
					"When assembling receipts, bank statements, or multi-chapter reports, combine files in order with the PDF Merger. In Organize PDF Pages you can drag thumbnails into a new order, turn landscape scans upright and delete blank pages. To save a page range as its own file, use the PDF Splitter.",
					"Because operations run on client-side pdf-lib and pdf.js workers, confidential HR records, medical invoices, and tax slips stay on your hardware."
				],
				toolRoutes: ["/pdf-merger", "/pdf-organizer", "/pdf-splitter"]
			},
			{
				heading: "Password Protection, Redaction & Format Conversion",
				paragraphs: [
					"Before emailing ID proofs or contracts, lock documents locally with AES encryption using PDF Password Protect—or remove an existing password you know with PDF Unlocker so batch processors can read them. When hiding sensitive account numbers, use true raster redaction via Redact PDF so hidden characters cannot be copied underneath black rectangles.",
					"For editable exports or form uploads with strict size caps, convert pages into PNG/JPEG images or shrink oversized scans safely."
				],
				toolRoutes: ["/pdf-protect", "/pdf-unlocker", "/pdf-redact"]
			}
		],
		faqs: [
			{
				question: "Do browser PDF editors upload confidential documents to remote servers?",
				answer: "No. Merging, splitting, rotating, page extraction, raster redaction, and qpdf password locking run strictly inside local browser RAM and WebAssembly workers without network file transfers."
			},
			{
				question: "Can I merge or split a password-protected PDF?",
				answer: "Encrypted PDFs must be unlocked first with the known password using PDF Unlocker before structural tools can reorder or combine their pages."
			},
			{
				question: "Why doesn't drawing a black box in a viewer safely redact a PDF?",
				answer: "Cosmetic overlays leave underlying text selectable and extractable in the PDF content stream; Redact PDF flattens redacted areas cleanly."
			}
		]
	},
	{
		slug: "how-to-use-ai-voice-generators-professional-voiceovers",
		title: "How to Make a Voiceover With Text to Speech",
		description: "Write a script that sounds natural when a computer reads it, choose between a local voice model and your system voices, and trim the finished clip.",
		date: "2026-06-04",
		dateModified: "2026-12-30",
		readTimeMinutes: 3,
		featuredToolRoutes: ["/text-to-speech", "/remove-silence", "/audio-to-mp3"],
		intro: "A synthetic voice is good enough for a tutorial draft, a scratch track or an audio version of an article. How it sounds depends more on the script than on the voice: short sentences, written-out numbers and commas where a person would breathe. This guide covers the script, the choice of voice and the finishing steps.",
		sections: [
			{
				heading: "Write for the ear",
				paragraphs: [
					"Keep one idea in a sentence, and stay under about 20 words. A clause in brackets works on a page and gets lost in a recording.",
					"Write numbers and symbols the way they should be spoken: \"three point five percent\", \"twenty twenty-six\", \"and\" for &. Voices guess at abbreviations, so write \"for example\" instead of \"e.g.\".",
					"If a name comes out wrong, spell it by sound, for example \"Sop Kit\" for SopKit. For initials that should be read letter by letter, put a space between them: \"P D F\".",
					"Punctuation sets the rhythm. A comma gives a short pause and a full stop a longer one. A new paragraph is the place for a change of subject.",
				],
			},
			{
				heading: "Choose the voice",
				paragraphs: [
					"Our Text to Speech page has two tabs. Make an audio file runs Kokoro, a voice model with 28 American and British English voices. It downloads once, about 90 MB, then works on your device, and you can save the result as MP3 or WAV.",
					"Read aloud now uses the voices your phone or computer already has, which may include Hindi and other languages. It starts at once, but a browser cannot save that sound as a file.",
					"Your script stays on your device in the first tab. In the second, a voice with \"online\" in its name is spoken by a server of the browser maker, so choose another one for anything confidential.",
					"Try the same three sentences with several voices before you decide. A voice that is pleasant for ten seconds can tire a listener after ten minutes.",
				],
				toolRoutes: ["/text-to-speech"],
			},
			{
				heading: "Make the recording",
				paragraphs: [
					"Paste two or three sentences first and listen for names, numbers and pauses. Correct the script, not the audio. When the sample is right, do the whole text, up to 4,096 characters at a time.",
					"Speaking pace is worth a small change. Instructions are easier to follow a little slower than normal, around 0.9.",
					"Make long scripts in parts, one per section. If a sentence is wrong later, you replace one part and not the whole recording. Plan some time as well: on a computer without a graphics card, 91 seconds of speech took us about five and a half minutes.",
				],
				toolRoutes: ["/text-to-speech"],
			},
			{
				heading: "Finish the clip",
				paragraphs: [
					"Join the parts with the Audio Joiner, shorten long pauses with Remove Silence from Audio, or cut a section with the Audio Trimmer. All three work on your device and save MP3 or WAV.",
					"Keep WAV while you are still editing, and save MP3 at the end. If you already have a finished WAV, MP4 to MP3 Converter accepts it too.",
					"Never use a synthetic voice to make a real person appear to say something they did not say. YouTube requires creators to disclose that kind of content, and in most other places it is a bad idea with or without a label.",
				],
				toolRoutes: ["/audio-joiner", "/remove-silence", "/audio-trimmer", "/audio-to-mp3"],
			},
		],
		faqs: [
			{
				question: "Does the voice work without an internet connection?",
				answer: "The system voices usually do. The Kokoro model needs a connection for its first download, and the speech itself is then made on your device.",
			},
			{
				question: "Can I make a Hindi voiceover?",
				answer: "Only with a system voice that speaks Hindi, and without a file to download. The local Kokoro voices on the page are English.",
			},
			{
				question: "Why does the voice stress the wrong word?",
				answer: "It reads each sentence without knowing what matters to you. Move the important word to the end of the sentence, or split the sentence in two.",
			},
		],
	},
	{
		slug: "standardizing-engineering-workflows-precision-unit-converters",
		title: "Engineering Unit Converters Guide",
		description: "Ensure accuracy in your engineering and scientific projects with precision unit conversion. A guide on standardizing units across global teams in 2026.",
		date: "2026-06-04",
		dateModified: "2026-12-30",
		readTimeMinutes: 16,
		featuredToolRoutes: ["/length-converter"],
		intro: "Quiet rounding mistakes and US-vs-SI factor mismatches (such as international inches vs survey feet, pounds-mass vs pounds-force, or statutory vs nautical miles) remain one of the easiest bugs to introduce in CAD specs, physics homework, and logistics tables. Understanding exact base conversion definitions avoids costly downstream rework.",
		sections: [
			{
				heading: "Exact SI Anchors vs Rounded Thumb Rules",
				paragraphs: [
					"Modern non-SI units are defined explicitly in exact SI equivalents: 1 international inch equals 25.4 millimetres by definition (not ~25.4001), 1 foot equals 0.3048 metres exactly, and 1 avoirdupois pound equals 0.45359237 kilograms.",
					"Always keep intermediate calculations in exact base units—metres, kilograms, pascals, and kelvin—and round only once at display time. To check a single value, use the Length Converter, or the Unit Converter for 17 other quantities."
				],
				toolRoutes: ["/length-converter", "/unit-converter"]
			},
			{
				heading: "Avoiding Ambiguous Labels in Engineering Documentation",
				paragraphs: [
					"Specify whether ounces refer to mass (avoirdupois oz) or fluid volume (US vs UK fl oz), distinguish metric tonnes (1,000 kg) from US short tons (907.185 kg), and separate gauge pressure from absolute pressure in fluid specs.",
					"If a spreadsheet mixes units, convert the values first and put the unit in the column name, for example length_mm. The CSV Viewer and Editor does not convert units, but its Columns view shows what each column holds, so a column where text such as \"12 in\" sits among the numbers stands out."
				],
				toolRoutes: ["/csv-studio"]
			}
		],
		faqs: [
			{
				question: "How accurate are client-side engineering unit conversions?",
				answer: "The converter keeps the defined factors as exact fractions and rounds only what it shows. By default you see about 7 significant digits, a rounded result carries the ≈ sign, and the Rounding menu goes up to 15 digits. The survey foot is not among the units."
			},
			{
				question: "Why should intermediate calculations stay unrounded?",
				answer: "Rounding early—for instance using 3.28 feet per metre instead of 1 / 0.3048—compounds errors across area and volume dimensions (squared and cubed factors)."
			},
			{
				question: "What temperature formulas differ between Kelvin, Celsius, and Fahrenheit?",
				answer: "Because Kelvin and Celsius have an offset (+273.15) while Fahrenheit shifts zero by 32 and scales by 9/5, temperature differences convert differently from absolute temperature points."
			}
		]
	},
	{
		slug: "youtube-channel-growth-tag-title-generators-rank-1",
		title: "YouTube SEO: Tags & Title Generators",
		description: "How long a YouTube title should be, what to put in the first lines of a description, how to write chapters, and why tags matter less than most guides say.",
		date: "2026-06-04",
		dateModified: "2026-12-30",
		readTimeMinutes: 13,
		featuredToolRoutes: ["/youtube-title-generator"],
		intro: "Clear titles, accurate descriptions, and readable timestamps help viewers decide whether your tutorial or walkthrough answers their question within seconds. Rather than chasing tag tricks, consistent packaging aligns your title promise with what the opening 30 seconds deliver.",
		sections: [
			{
				heading: "Titles that still make sense when they are cut",
				paragraphs: [
					"YouTube accepts up to 100 characters, but a phone or a sidebar shows only part of a long title, and where it is cut depends on the screen. Put the subject or the result first, so that the part which is always visible makes sense.",
					"The YouTube Title Length Checker counts your characters and estimates which words are cut off in the phone feed and three other places. The YouTube Title Generator puts your topic into up to twenty fixed sentence patterns, which can help when you are stuck."
				],
				toolRoutes: ["/youtube-title-generator", "/youtube-title-length-checker"]
			},
			{
				heading: "Structuring Descriptions, Timestamps & Chapter Markers",
				paragraphs: [
					"Put a short summary in the first two lines, because the rest of the description is folded away. Chapters come from a list of times in the description: start the first line with 0:00, give at least three times in ascending order, and make each chapter 10 seconds or longer.",
					"Use YouTube Timestamp Link Generator to share exact troubleshooting moments directly without forcing recipients to scrub long recordings."
				],
				toolRoutes: ["/youtube-timestamp-link-generator"]
			}
		],
		faqs: [
			{
				question: "Do keyword tags in YouTube Studio drive major search rankings anymore?",
				answer: "No. YouTube says tags play a minimal role in helping viewers find your video, and that they are useful mainly when the topic is often misspelled. Title, thumbnail and description matter more."
			},
			{
				question: "What character budget avoids truncation on phones?",
				answer: "No single number is right, because the cut depends on the screen. Keeping the main words in the first 50 to 60 characters is a safe habit."
			},
			{
				question: "Why do timestamps improve search engagement?",
				answer: "Viewers can jump to the part they need, and Google can show chapters of a video as key moments in its results."
			}
		]
	},
	{
		slug: "ssc-mts-photo-size-requirements",
		title: "SSC MTS Photo and Signature Size: What to Upload",
		description: "SSC MTS takes your photo live in the form. The only image you upload is a signature of 10 to 20 KB, about 6 x 2 cm. The rule, with notice and paragraph.",
		date: "2026-07-12",
		dateModified: "2026-12-30",
		readTimeMinutes: 4,
		featuredToolRoutes: ["/ssc-photo-resizer"],
		intro: "There is no photo size for the SSC MTS form, because the form does not take a photo file. It opens your camera and captures a live picture while you apply. The one image you prepare yourself is your signature: JPEG or JPG, 10 KB to 20 KB, about 6.0 cm wide and 2.0 cm high. An earlier version of this article told you to upload a 3.5 x 4.5 cm photo of 20 KB to 50 KB. That was the old process, and following it now only costs you time.",
		sections: [
			{
				heading: "Where this rule is written",
				paragraphs: [
					"The rules below come from the Notice of the Multi-Tasking (Non-Technical) Staff and Havaldar (CBIC & CBN) Examination, 2025, which SSC put on ssc.gov.in on 26 June 2025. Paragraph 10.4 says a candidate \"is not required to have a pre-existing photograph\". Paragraph 10.6 sets the signature. We read the notice on 30 December 2026 and could not find a newer MTS notice on that day.",
					"SSC notices from 2026 say the same about the photo and the KB range, among them Combined Graduate Level (21 May 2026), Junior Engineer (2 September 2026) and Combined Higher Secondary Level (7 September 2026). So the next MTS notice will probably keep the rule, but open it and search for the word \"signature\" before you apply.",
				],
				toolRoutes: ["/ssc-photo-resizer"],
			},
			{
				heading: "The live photo: what the notice asks",
				paragraphs: [
					"Good light and a plain background. Camera at eye level. You sit straight in front of it and look into it. Your whole face stays inside the frame that the form draws, neither too close nor too far away. Cap, mask, glasses, earphones and headphones come off.",
					"Do not hold a printed photo or another phone in front of the camera. Paragraph 10.5 says forms with a picture of a \"pre-existing photograph\" will be rejected. It also says that you should look the same in the examination as in this photo, so do not take it on the day before you shave off a beard.",
					"If the computer has no working camera, the annexure on filling in the form points to a QR code in the section for uploading documents. It leads to an Android app that takes the picture with your phone.",
				],
			},
			{
				heading: "The signature file",
				paragraphs: [
					"Sign on white paper with a dark pen, photograph the page from straight above, and open the picture in the SSC page of this site. It starts on the signature with 6.0 x 2.0 cm, which is 709 x 236 pixels at 300 DPI. Blank paper is cut away, gray paper is turned white, and the JPG is saved between 10 KB and 20 KB.",
					"The notice rejects signatures that are blurred or \"miniature\". Miniature is what happens when somebody photographs a full sheet and shrinks it: the file has the right KB, but the writing is a small mark in the middle of a white box. Trimming the paper first solves that. Blur can only be solved by taking the picture again.",
				],
				toolRoutes: ["/ssc-photo-resizer"],
			},
			{
				heading: "Aadhaar authentication changes the risk",
				paragraphs: [
					"Paragraph 10.3 says that applications made with Aadhaar based authentication will not be rejected because the photo or signature misses the standard. These candidates also do not have to bring photographs to the examination. SSC recommends it for the One Time Registration, and for this reason alone it is worth doing.",
					"Without it, you must carry at least two recent passport size color photographs and an original photo ID to the exam center. These are prints, not uploads, and a passport photo sheet of 35 x 45 mm pictures covers them.",
				],
				toolRoutes: ["/passport-photo-maker"],
			},
			{
				heading: "If you already submitted a bad signature",
				paragraphs: [
					"The 2025 notice had a correction window of three days shortly after the closing date. In that window a form could be corrected and sent again twice, for 200 rupees the first time and 500 rupees the second time. After it closed, no change was possible. Look for \"Window for Application Form Correction\" on the first page of your own notice and put the dates in your calendar.",
				],
			},
		],
		faqs: [
			{
				question: "What is the SSC MTS photo size in KB?",
				answer: "None is given. The form takes a live photo through your webcam or phone, so there is no file to resize. Pages that say 20 KB to 50 KB describe the process before the live photo.",
			},
			{
				question: "What is the SSC MTS signature size?",
				answer: "JPEG or JPG from 10 KB to 20 KB, about 6.0 cm wide and 2.0 cm high. The notice does not name pixels; 709 x 236 is the same size at 300 DPI.",
			},
			{
				question: "Can I sign on my phone screen instead of paper?",
				answer: "The notice asks for a scanned signature. Sign on paper with a pen, so that it looks like the signature you will give at the exam and at document verification.",
			},
			{
				question: "Do I need passport photos for the MTS exam at all?",
				answer: "Yes, if you did not use Aadhaar authentication. The 2025 notice asks for at least two recent passport size color photographs together with the admission certificate and an original photo ID.",
			},
		],
	},
	{
		slug: "rrb-group-d-photo-size-guide",
		title: "RRB Group D Photo and Signature Rules",
		description: "The RRB Group D form takes a live photo and accepts a signature of 30 to 49 KB. Rules from CEN 09/2025, reasons for rejection, and how to reach 30 KB.",
		date: "2026-07-12",
		dateModified: "2026-12-30",
		readTimeMinutes: 4,
		featuredToolRoutes: ["/rrb-group-d-photo-resizer"],
		intro: "For RRB Group D you upload one image, and it is not a photo. The current notification, CEN 09/2025 for Level 1 posts, dated 30 January 2026, takes your picture live through the webcam or the front camera of a phone (paragraph 16.4). What you upload is a signature in JPG or JPEG, between 30 KB and 49 KB, at least 140 x 60 pixels (paragraph 16.5.1). This article used to describe a photo upload with its own KB range. No such upload exists in this notification.",
		sections: [
			{
				heading: "How to pass the live photo",
				paragraphs: [
					"Clothes matter here more than in other forms. The notification asks for clothing that is not white, preferably dark, so that you stand out from the background. A white shirt in front of a white wall is the classic mistake.",
					"Take off cap, mask and glasses. Keep the camera at eye level, look straight ahead with a neutral expression, and keep the whole head inside the frame. You can look at the picture and take it again as often as you like until the application is submitted.",
					"A photo of a printed picture or of a screen leads to rejection. Your appearance has to match this photo during the whole recruitment, which can take many months.",
				],
			},
			{
				heading: "Signature: the numbers",
				paragraphs: [
					"File type: JPG or JPEG. File size: between 30 KB and 49 KB. Dimensions: at least 140 pixels wide and 60 pixels high. Scan resolution: 100 DPI or more. The box on the form is 35 mm wide and 20 mm high, and the signature should sit in the middle of it.",
					"Our RRB page opens with 413 x 236 pixels, which is that box at 300 DPI, and with the 30 KB to 49 KB range already filled in.",
				],
				toolRoutes: ["/rrb-group-d-photo-resizer"],
			},
			{
				heading: "Why 30 KB is harder than 49 KB",
				paragraphs: [
					"Most forms only complain about files that are too heavy. This one refuses light files too, and a neat signature on white paper is light by nature. One of our test signatures, saved at 413 x 236 pixels, needed no more than 13.6 KB.",
					"Making the picture larger is one way to add weight. The other is to put unused data into the file, which picture viewers skip. The RRB page does the second and tells you how much it added, so the signature looks exactly as before and the file passes the lower limit.",
				],
				toolRoutes: ["/rrb-group-d-photo-resizer", "/form-image-size-checker"],
			},
			{
				heading: "Mistakes the notification lists as grounds for rejection",
				paragraphs: [
					"Block letters, capitals or separate letters. The railways want running, joined handwriting. If your usual signature is in capitals, practice a joined one and keep it for the examination, document verification, the medical and the appointment, because all of them are compared.",
					"Ink that is not black, or paper that is not white. A signature that is cut off at the edge, unclear or blank. A thumb impression instead of a signature. A signature written by someone else.",
					"Candidates who cannot sign because of a disability may upload one fingerprint. The order given is left thumb, right thumb, any other finger, then a toe.",
				],
			},
			{
				heading: "Travel pass certificate and other railway posts",
				paragraphs: [
					"SC and ST candidates who want the free travel pass also upload their certificate, as a PDF of less than 400 KB. A color scan from a phone app is often several megabytes, so shrink it and then read it once at full size before you upload it.",
					"NTPC, ALP, Technician and Junior Engineer have their own notifications. Look for the heading \"Mandatory scanned documents\" in yours. If the numbers differ, type them into the size boxes on the same page.",
				],
				toolRoutes: ["/pdf-compressor-under-200kb"],
			},
		],
		faqs: [
			{
				question: "What is the photo size for RRB Group D in KB?",
				answer: "There is none in CEN 09/2025. The photo is captured live while you fill in the form, and the notification says that a pre-existing photograph is not required.",
			},
			{
				question: "What is the signature size for RRB Group D?",
				answer: "30 KB to 49 KB in JPG or JPEG, at least 140 x 60 pixels, for a box of 35 x 20 mm.",
			},
			{
				question: "Can I use a blue pen?",
				answer: "No. The notification lists ink that is not black as a ground for rejection.",
			},
			{
				question: "My signature is 12 KB. What can I do?",
				answer: "Open it on the RRB page of this site. It keeps the picture and fills the file up to 30 KB with data that viewers ignore.",
			},
		],
	},
	{
		slug: "how-to-resize-photo-for-ssc-exam",
		title: "SSC Exam Form: Live Photo and Signature Guide",
		description: "SSC forms no longer take a resized photo. What to do for the live photo, how to make the 10 to 20 KB signature, and which width your notice asks for.",
		date: "2026-09-09",
		dateModified: "2026-12-30",
		readTimeMinutes: 4,
		featuredToolRoutes: ["/ssc-photo-resizer", "/form-image-size-checker"],
		intro: "If you came here to resize a photo for an SSC form, you can stop: SSC does not take the file. CGL, CHSL, Junior Engineer, Stenographer, Constable (GD) and MTS notices of the past two years all capture the photo live, through the camera of your computer or phone. The signature is still uploaded, and the notices reject forms where it is blurred or tiny. This guide covers both.",
		sections: [
			{
				heading: "Which notices we read",
				paragraphs: [
					"Combined Graduate Level Examination 2026, dated 21 May 2026. Junior Engineer Examination 2026, dated 2 September 2026. Combined Higher Secondary Level Examination 2026, dated 7 September 2026. Multi-Tasking Staff and Havaldar Examination 2025, dated 26 June 2025. All are on ssc.gov.in under notices, and all four say that a pre-existing photograph is not required.",
					"The numbers are the same in each: a scanned signature in JPEG, 10 KB to 20 KB. The paragraph has a different number in every notice, so search the PDF for \"scanned signature\" rather than for a paragraph.",
				],
			},
			{
				heading: "Before you press the camera button",
				paragraphs: [
					"Fill in the form on a device with a decent camera. A phone usually beats an old laptop. If your computer has none, the form offers a QR code for an Android app that takes the picture on the phone.",
					"Sit facing a window during the day, with a plain wall behind you. Put the phone against some books at eye level, so that it does not look up at your chin. Take off cap, mask and glasses. Keep the whole face inside the frame on the screen.",
					"Look at the result before you go on. If one half of the face is in shadow or the eyes are closed, capture it again. The person at the exam center compares you with this picture.",
				],
			},
			{
				heading: "Making the signature file in four steps",
				paragraphs: [
					"1. Sign once on unlined white paper with a black or dark blue pen, at your normal size.",
					"2. Photograph it from above in daylight. Hold the phone parallel to the paper, tap on the ink to focus, and keep your shadow out of the picture.",
					"3. Open the SSC page on this site and choose the picture. Trimming and whitening are already on. You see the finished file beside the original.",
					"4. Check that \"File size\" shows OK, press the download button, and upload that file without editing it again. Apps that send pictures often recompress them, so do not pass the finished file through a chat.",
				],
				toolRoutes: ["/ssc-photo-resizer"],
			},
			{
				heading: "6 cm or 4 cm wide?",
				paragraphs: [
					"SSC is not consistent here. The CHSL 2026 notice says about 6.0 x 2.0 cm in paragraph 9.6, and about 4.0 x 2.0 cm in the annexure on filling in the form. CGL 2026 has the same contradiction. The Junior Engineer and MTS notices say 6.0 x 2.0 cm everywhere.",
					"We start with 6.0 x 2.0 cm, because the rule on rejection stands next to that figure. The other size is one button away. The word \"about\" is in every version, so the shape does not have to match to the millimetre. A signature that is sharp and fills the box is worth more than the exact width.",
				],
				toolRoutes: ["/ssc-photo-resizer"],
			},
			{
				heading: "When you still need a photo as a file or a print",
				paragraphs: [
					"State commissions, universities and employers have their own forms, and many still ask for a photo file with a KB limit. For those, use the second tab on the SSC page or the compressor for the limit your form names, and check the file against the numbers in that notice.",
					"For the SSC examination itself, candidates who did not use Aadhaar authentication must bring at least two recent passport size color prints.",
				],
				toolRoutes: ["/photo-compressor-under-50kb", "/passport-photo-maker"],
			},
		],
		faqs: [
			{
				question: "What photo size does SSC require?",
				answer: "No size at all. The application takes a live photo, and a picture of an older photo leads to rejection.",
			},
			{
				question: "What is the SSC signature size in pixels?",
				answer: "The notices give centimeters, not pixels. At 300 DPI, 6.0 x 2.0 cm is 709 x 236 pixels and 4.0 x 2.0 cm is 472 x 236 pixels.",
			},
			{
				question: "Which pen should I use for the SSC signature?",
				answer: "The notices we read do not name an ink. Black or dark blue on white paper photographs well; pencil and gel pens in light colors do not.",
			},
			{
				question: "Is the signature sent to SopKit?",
				answer: "No. The page changes the picture inside your browser, and the only place you upload the result is the SSC form.",
			},
		],
	},
	{
		slug: "upsc-photo-signature-size-guide",
		title: "UPSC Photo and Signature Size Guide",
		description: "UPSC wants photo.jpg of 20 to 200 KB with the face filling 75%, and three signatures in one JPG of 20 to 100 KB. The current rules and how to meet them.",
		date: "2026-09-09",
		dateModified: "2026-12-30",
		readTimeMinutes: 4,
		featuredToolRoutes: ["/upsc-photo-resizer", "/form-image-size-checker"],
		intro: "UPSC changed its photo and signature rules with the new application portal, and most guides, including the earlier version of this one, still repeat the old numbers. The current sheet is called \"Instructions for Uploading the Photo & Signature\", dated 4 February 2026, on upsconline.nic.in. It asks for a photo of 20 KB to 200 KB, not 300 KB, and for a signature file that shows your signature three times.",
		sections: [
			{
				heading: "The photo: close, bright and unsigned",
				paragraphs: [
					"Format JPG, 20 KB to 200 KB, saved with the file name photo. The face must cover at least 75% of the picture. The background is plain white, both ear lobes are visible, the eyes are open and look into the camera.",
					"The 75% rule catches people who use a studio portrait. The sheet shows sample pictures, and those with collar, tie and shoulders in view are marked as rejected because the face covers less than three quarters. Crop until hair and chin almost reach the edge, and stop before the ears are cut.",
					"Also refused: a face turned aside, a tilted or blurred picture, shadows, uniforms, dark or colored glasses, and anything signed on the photo.",
				],
				toolRoutes: ["/upsc-photo-resizer"],
			},
			{
				heading: "The signature: three times, one below the other",
				paragraphs: [
					"Take plain white paper without lines and a black pen. Sign three times, one below the other, with a clear space between them. Photograph or scan all three together as one picture.",
					"The file is a JPG of 20 KB to 100 KB, 350 to 500 pixels a side, saved with the file name signature. Our UPSC page makes it 450 x 500 pixels, a shape that suits three lines.",
				],
				toolRoutes: ["/upsc-photo-resizer"],
			},
			{
				heading: "File names decide whether the upload works",
				paragraphs: [
					"The portal takes photo.jpg and signature.jpg. A file called IMG_2043.jpg or photo (1).jpg is turned down, even if everything inside is right. Browsers add the number in brackets when an older download has the same name, so look at the name before you upload.",
					"Certificates follow the same idea. The instructions for documents list names such as board_certificate for Class 10, caste_certificate and disability_certificate, each as a PDF of 50 KB to 300 KB, and id_card as a JPG of 20 KB to 200 KB.",
				],
				toolRoutes: ["/jpg-to-pdf-exam-forms", "/form-image-size-checker"],
			},
			{
				heading: "What about 350 x 350 pixels and 300 KB?",
				paragraphs: [
					"Both figures come from older pages of the portal. One UPSC question and answer list allowed 350 to 1,000 pixels a side, another one 550 to 1,000. The current sheet names no pixel size for the photo. A picture of 600 x 600 pixels fits both old lists, and that is why our page starts with it.",
					"The Engineering Services 2027 notice still prints 20 KB to 300 KB. A photo below 200 KB meets that as well, so there is no reason to go higher.",
				],
			},
			{
				heading: "The live photo comes afterwards",
				paragraphs: [
					"After the upload, the form takes a picture of you with the webcam or through a QR code on your phone and compares it with the file. If they do not match, the form does not let you continue.",
					"So use a photo from the last few weeks, with the same hair, beard and glasses you have today. A better looking picture from two years ago can stop the application at this point.",
				],
			},
			{
				heading: "Other forms in the same season",
				paragraphs: [
					"Do not send your UPSC files to another portal. The NTA exams want the signature once, not three times, and accept 10 KB to 100 KB for NEET (UG) and JEE (Main) but only up to 50 KB for CUET (UG). A tight 75% crop may also look odd in forms that show the shoulders.",
				],
				toolRoutes: ["/neet-photo-resizer", "/jee-photo-resizer", "/cuet-photo-resizer"],
			},
		],
		faqs: [
			{
				question: "What is the UPSC photo size in KB?",
				answer: "20 KB to 200 KB in JPG, according to the portal instructions of 4 February 2026.",
			},
			{
				question: "How many signatures does UPSC want?",
				answer: "Three, one below the other, in one JPG of 20 KB to 100 KB that measures 350 to 500 pixels a side.",
			},
			{
				question: "Can I reuse last year's photo?",
				answer: "It is risky. The form compares the uploaded photo with a live one, and a mismatch stops the application.",
			},
			{
				question: "Should name and date be printed on the UPSC photo?",
				answer: "The current instructions do not ask for them. They do say that the photo must not carry a signature.",
			},
			{
				question: "My signature looks gray after resizing. Why?",
				answer: "The paper was photographed in weak light. Keep \"Make the paper white\" switched on, and if the ink is still pale, sign again with a thicker black pen in daylight.",
			},
		],
	},
	{
		slug: "passport-photo-size-guide-countries",
		title: "Passport Photo Size Guide: India, US and UK",
		description: "Photo sizes for Indian, US and UK passports, OCI cards and US visas: print size, pixels, KB limit, face height and background, each from the official page.",
		date: "2026-09-09",
		dateModified: "2026-12-30",
		readTimeMinutes: 6,
		featuredToolRoutes: ["/passport-photo-maker", "/image-resizer", "/image-compressor"],
		intro: "The size depends on the country and on whether the office wants a print or a file. India uses 35 x 45 mm on paper and 630 x 810 pixels for applications through its missions abroad. The US uses 2 x 2 inches. The UK uses 35 x 45 mm on paper, but for an online application it wants your photo uncropped. The figures below come from the official pages named in each section, checked on 30 December 2026.",
		sections: [
			{
				heading: "Indian passport, applying in India",
				paragraphs: [
					"Most adults need no photo at all. The instruction booklet for the passport application form says a photograph is not required at a Passport Seva Kendra or Post Office Passport Seva Kendra, because your picture is taken at the counter.",
					"Children below 4 years are the exception. The Passport Seva guidelines for minors ask for a color photo of 45 mm x 35 mm on a white background, with the face filling 80 to 85 percent of the picture. Take a print with you.",
					"Forms handed in at a District Passport Cell, Speed Post Centre or Citizen Service Centre need one color photo, 4.5 cm high and 3.5 cm wide, with a plain white background and dark clothes. The booklet also says a photograph in computer print is not accepted, so have it printed on photo paper by a studio or lab.",
				],
				toolRoutes: ["/passport-photo-maker"],
			},
			{
				heading: "Indian passport through an embassy or consulate",
				paragraphs: [
					"Since 1 December 2025 Indian missions ask for a file that follows the ICAO rules. The notice of the High Commission in Gaborone gives 630 x 810 pixels, color, a white background and a face that fills 80 to 85 percent of the picture. Keep your eyes open and your mouth closed, take glasses off to avoid reflections, and avoid shadows and red eye.",
					"The photo must not be altered with software. Cropping to the asked size is what the form needs, but smoothing skin or swapping the background is a change to the picture itself. If the wall behind you is not white, take the photo again in front of one that is.",
				],
				toolRoutes: ["/passport-photo-maker"],
			},
			{
				heading: "OCI card: square, and not on white",
				paragraphs: [
					"An OCI photo follows different rules from an Indian passport photo, and mixing them up is easy. The FAQ of the OCI portal asks for a square picture of at least 51 x 51 mm, a face that covers about 80 percent of it, and a plain light background that is not white. The upload is a JPEG between 200 x 200 and 900 x 900 pixels and at most 200 KB.",
				],
			},
			{
				heading: "United States: passport and visa",
				paragraphs: [
					"Passport: the State Department asks for a print of 2 x 2 inches (51 x 51 mm). The head measures 1 to 1 3/8 inches (25 to 35 mm) from the chin to the top. The background is white or off-white, the photo is less than 6 months old, and glasses come off unless you have a signed medical statement.",
					"Visa: the online form takes a square JPEG of 600 x 600 to 1200 x 1200 pixels and no more than 240 KB. The head fills 50 to 69 percent of the height. The Diversity Visa entry asks for 600 x 600 pixels and the same 240 KB.",
					"Both pages say not to change the photo digitally. Start from a new photo with space around the head, because a 35 x 45 mm portrait is too narrow to become a square without cutting something off. We could read the State Department pages only through the copy in a search engine, so open travel.state.gov before you pay for prints.",
				],
				toolRoutes: ["/passport-photo-maker"],
			},
			{
				heading: "United Kingdom: do not crop the online photo",
				paragraphs: [
					"For an online application, GOV.UK asks for a photo taken in the last month, at least 600 pixels wide and 750 pixels tall, between 50 KB and 10 MB, on a plain light-colored background. It tells you not to crop it: include your head, shoulders and upper body, and the service cuts the picture itself. So leave our crop tool out of this one and upload the photo as it is.",
					"A paper form needs two identical prints of 35 x 45 mm. The head measures 29 to 34 mm from the crown to the chin, and the background is plain cream or light grey, not white.",
				],
			},
			{
				heading: "Taking the photo at home",
				paragraphs: [
					"Stand a little way in front of a plain wall, so that your shadow does not fall on it, and face a window. Hold the camera at eye level. Ask somebody else to take the picture from about 1.5 meters away, because a selfie at arm's length makes the nose larger and the ears smaller.",
					"Look straight into the lens with a neutral face, eyes open and hair away from them. Take several, and leave space on every side of the head. You can always crop later, but you cannot add what is missing.",
				],
			},
			{
				heading: "Making the file or a sheet to print",
				paragraphs: [
					"Open Passport Size Photo Maker and choose your document under Photo for: Indian passport, OCI card, US visa or 35 x 45 mm print. Place your face inside the guide. File to upload gives a JPG with the right pixels and KB limit and lists what it checked, such as sharpness and background. The tool does not replace the background or retouch the face.",
					"Sheet to print arranges copies on 4 x 6 inch paper, 5 x 7 inch paper or A4. Eight photos of 35 x 45 mm fit on a 4 x 6 inch sheet and 30 on A4. Print at 100 percent size. An option such as Fit to page shrinks every photo, so measure one with a ruler before you cut.",
				],
				toolRoutes: ["/passport-photo-maker"],
			},
		],
		faqs: [
			{
				question: "Is the Indian passport photo the same size as the UK one?",
				answer: "The print is: both are 35 x 45 mm. The background is not. India asks for white, and the UK asks for cream or light grey, so one photo rarely suits both.",
			},
			{
				question: "What is 35 x 45 mm in pixels?",
				answer: "413 x 531 pixels at 300 DPI, the usual resolution for photo prints. That is a figure for printing. An upload has the pixel size its form states, such as 630 x 810 for Indian missions abroad.",
			},
			{
				question: "Can I take the photo with a phone?",
				answer: "Yes, if the result meets the rules. Use the rear camera, ask someone to press the button, and do not use a beauty or portrait mode, because these change the picture.",
			},
			{
				question: "Can I remove the background with an app?",
				answer: "Better not. India's missions, the UK and the US all ask for a photo that has not been altered by software. A new photo in front of a plain wall is safer than an edited one.",
			},
		],
	},
{
  "slug": "compress-pdf-under-1mb",
  "title": "How to Compress a PDF Below 1MB Without Losing Readability",
  "description": "Learn how to compress a PDF under 1MB for email, forms, portals, and uploads while keeping text and important images readable.",
  "date": "2026-09-20",
  "dateModified": "2026-12-30",
  "readTimeMinutes": 7,
  "featuredToolRoutes": ["/pdf-compressor"],
  "intro": "Many scholarship forms, university portals, HR onboarding systems, and email clients block attachments larger than 1 MB. Simply running aggressive compression can turn small stamped signatures or scanned spreadsheets illegible, so knowing what makes a PDF heavy lets you cut file weight while preserving sharp text and readable pages.",
  "sections": [
    {
      "heading": "Diagnosing Why a PDF Exceeds 1 MB",
      "paragraphs": [
        "Vector PDFs exported cleanly from word processors rarely exceed 200–400 KB unless they bundle unsubsetted fonts or uncompressed high-resolution photos. By contrast, scanner apps that store full-page 300–600 DPI RGB bitmaps routinely balloon past 5–15 MB for just five pages.",
        "Open the document in the PDF Inspector first. It shows how many of the bytes are pictures, fonts, text or attached files, and the resolution of each picture. If pictures take most of the space, Extract Images from PDF shows you which ones they are."
      ],
      "toolRoutes": ["/pdf-structure", "/pdf-images"]
    },
    {
      "heading": "How to Compress Under 1 MB Cleanly",
      "paragraphs": [
        "Start from the original PDF. Open the PDF Compressor, choose the tab Under a size and type 900 under Largest size (KB). It makes the pictures inside smaller until the file fits and says what it did; typed text stays selectable. If it cannot reach the limit, delete pages nobody asked for, or turn on Turn pages into pictures if nothing else helps. That last step suits scans, because typed text can no longer be selected afterwards. Convert PDF to Grayscale can also help with color scans, but only in its Pages as pictures mode, where you choose the DPI. The mode that keeps the text hardly changes the size.",
        "Always aim for roughly 850–900 KB rather than 999 KB because portals count binary MiB (`1,024 × 1,024` bytes) vs decimal MB (`1,000,000` bytes) inconsistently."
      ],
      "toolRoutes": ["/pdf-compressor", "/pdf-grayscale"]
    }
  ],
  "faqs": [
    {"question":"Why do portals reject my 980 KB PDF when the limit says 1 MB?","answer":"Some upload validators measure 1,000,000 bytes rather than 1,048,576 bytes, or reject files with long filenames or multipart encoding overhead. Leave 10% headroom under 900 KB."},
    {"question":"How can I reduce a scanned PDF without blurring small text?","answer":"Scan again in gray at 150 to 200 DPI if you can, because a clean small scan beats a heavily compressed large one. If you cannot, compress once from the original and zoom in on the smallest print before you send it."},
    {"question":"Does local PDF compression upload tax forms or contracts?","answer":"No. SopKit runs PDF optimization locally inside browser memory without transmitting document bytes to servers."}
  ]
},
{
  "slug": "format-json-online-developer-guide",
  "title": "How to Format and Clean JSON Online: A Developer Guide",
  "description": "Fix unreadable JSON, find structural errors, and format API responses for debugging, documentation, and development workflows.",
  "date": "2026-09-20",
  "dateModified": "2026-12-30",
  "readTimeMinutes": 8,
  "featuredToolRoutes": ["/json-formatter"],
  "intro": "APIs and webhook logs regularly return single-line minified JSON strings stretching tens of thousands of characters, making nested objects, missing arrays, or malformed syntax hard to spot. Formatting payloads cleanly into indented JSON—or repairing JSON5/trailing-comma variants—turns opaque logs into readable structures inside seconds.",
  "sections": [
    {
      "heading": "Strict RFC 8259 JSON Rules vs Config Variants",
      "paragraphs": [
        "Standard JSON (`application/json`) permits only double-quoted property names, double-quoted strings, booleans, numbers, arrays, objects, and `null`. Trailing commas after the last item, `//` inline comments, single-quoted keys, or `undefined` values cause strict parsers to reject the entire payload cleanly.",
        "For developer configs or slightly broken LLM output, JSON Repair fixes common syntax errors, and JSON5 to JSON and JSONC to JSON remove comments and trailing commas. Open the result in the JSON Formatter, which shows where a syntax error remains."
      ],
      "toolRoutes": ["/json-formatter", "/json-repair", "/json5-to-json"]
    },
    {
      "heading": "Practical Debugging & Schema Workflows",
      "paragraphs": [
        "After formatting an API response, you can compare two versions in the JSON Diff Checker, pull out a nested list with the JSONPath Tester, or turn a sample into TypeScript interfaces. All of this happens on your device, but remove live tokens before you paste a payload into a ticket or a chat.",
        "Use an indented copy for reading and a minified copy for sending. The data is the same, and only the spaces differ."
      ],
      "toolRoutes": ["/json-diff-checker", "/json-path-extractor", "/json-to-typescript"]
    }
  ],
  "faqs": [
    {"question":"Does formatting JSON alter key order or numeric precision?","answer":"Not if the tool only changes spaces. Many formatters read the text with JSON.parse and print it again, though. That rounds whole numbers above 9,007,199,254,740,991 and keeps only the last value when a key appears twice in one object. If your data has long IDs, compare one of them before and after."},
    {"question":"Why did a config file fail in JSON.parse when my code editor accepted it?","answer":"Many editors support JSONC or JSON5 (comments and trailing commas), which standard JSON parsers reject until comments and trailing commas are stripped."},
    {"question":"Can I format sensitive webhook payloads or API tokens safely?","answer":"The JSON Formatter works inside your browser and does not send what you paste to a server. A token is still best replaced with a dummy value, because it can stay in your clipboard or in a file you share later."}
  ]
},
	{
	  "slug": "compress-pdf-under-100kb-for-online-forms",
	  "title": "How to Compress a PDF Under 100KB for Online Forms",
	  "description": "A practical guide to reducing a PDF below 100KB for application portals without destroying small text, signatures, or scanned details.",
	  "date": "2026-09-20",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/pdf-compressor",
	    "/pdf-compressor-under-200kb"
	  ],
	  "intro": "A PDF upload limit can be much smaller than the document you started with. Government portals, school systems, recruitment forms, and legacy upload screens sometimes place tight limits on attachments, so a normal-looking scan suddenly becomes too large to submit. Getting below 100KB is a different problem from ordinary PDF compression because every kilobyte matters. The right workflow is to start with a clean source, remove unnecessary pages and image data, compress once, and then verify that the important information is still readable.",
	  "sections": [
	    {
	      "heading": "Why a Small PDF Limit Is Difficult",
	      "paragraphs": [
	        "Text-only PDFs are often compact, but scanned pages are essentially collections of images inside a PDF container. A few photographs, a high-resolution scan, or a screenshot-heavy page can push a document far beyond a small upload threshold. A file that is perfectly reasonable for email can still fail a portal that expects a document closer to a form attachment.",
	        "That is why compression should start with structure rather than a random quality slider. Remove pages you do not need, crop large empty scan areas, and work from the original document before trying to hit the final size."
	      ],
	      "toolRoutes": [
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "How to Get Closer to 100KB",
	      "paragraphs": [
	        "Open Compress PDF to 200 KB and press 100 KB, or type the limit from the form under Maximum (KB). The tool compresses the pictures first and keeps typed text selectable where it can. If that is not enough, the switch Turn pages into pictures if needed allows it to redraw whole pages, and it tells you which way it used.",
	        "In our test a one-page color scan of 1.76 MB came down to 95.9 KB. Expect about 45 KB for each scanned page at the smallest setting that is still readable, so three scanned pages will not fit well under 100 KB. In that case send fewer pages, scan again in gray, or export the text from the program it was written in."
	      ],
	      "toolRoutes": ["/pdf-compressor-under-200kb"]
	    },
	    {
	      "heading": "When a Portal Wants a Very Specific Range",
	      "paragraphs": [
	        "Some portals state a minimum as well as a maximum. Enter both, under Minimum (KB) and Maximum (KB). An extremely small file is not automatically better, so aim for the upper part of the range.",
	        "Always read the current form instructions before choosing settings. Upload requirements can change between application cycles, and an old blog post or screenshot is not a substitute for the live instructions shown by the organization."
	      ],
	      "toolRoutes": [
	        "/pdf-compressor-under-200kb"
	      ]
	    },
	    {
	      "heading": "Final Checks Before Submission",
	      "paragraphs": [
	        "Open the final PDF in a normal viewer, verify the page count, make sure the document is not blank, and confirm that any handwritten signature remains visible. If the portal is sensitive to exact file formats, check that the output is still a PDF and that the filename uses a simple extension.",
	        "Keep the original document separately. The compressed file is a submission copy, not the ideal archival copy for future editing, printing, or reprocessing."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Can a PDF really be compressed below 100KB?",
	      "answer": "Sometimes. Simple text documents may already be close to that size, while image-heavy scans may need lower resolution, fewer pages, or a cleaner source. Start from the original and inspect the result after compression."
	    },
	    {
	      "question": "Why is my one-page scanned PDF still large?",
	      "answer": "A single scanned page can contain a large raster image. High scan resolution, colour noise, shadows, and phone-camera backgrounds can make one page surprisingly heavy."
	    },
	    {
	      "question": "Will aggressive PDF compression make text unreadable?",
	      "answer": "It can. The important check is the actual output, especially for small fonts, signatures, tables, and fine lines. Stop compressing when those elements remain readable for the intended use."
	    },
	    {
	      "question": "Should I compress before or after merging PDFs?",
	      "answer": "For a final submission, merge the required pages first and then compress the combined document. That gives you one finished file to measure against the upload limit."
	    }
	  ]
	},
	{
	  "slug": "merge-scanned-documents-into-one-pdf",
	  "title": "How to Merge Scanned Documents Into One PDF",
	  "description": "Turn separate scanned pages and attachments into one organized PDF with the correct order, orientation, and file size.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/pdf-merger",
	    "/pdf-rotation",
	    "/pdf-compressor"
	  ],
	  "intro": "Scanned documents often arrive as a pile of separate files: one PDF for a form, another for an ID, another for certificates, and a collection of image scans. A single merged PDF is easier to upload, archive, and share, but only if the pages appear in a logical sequence. This guide explains a reliable workflow for combining scans without accidentally mixing page order, orientation, or quality.",
	  "sections": [
	    {
	      "heading": "Organize the Scans Before You Merge",
	      "paragraphs": [
	        "Start by grouping pages that belong to the same document. Rename files with numbers or descriptive prefixes so the intended order is obvious. For example, 01-cover, 02-form, 03-id, and 04-certificate makes the final sequence easier to verify than camera-generated filenames.",
	        "Open each source file once and look for rotated pages, duplicate scans, missing pages, and blank sheets. Fixing these issues before the merge is faster than discovering them after creating the final submission."
	      ],
	      "toolRoutes": [
	        "/pdf-merger"
	      ]
	    },
	    {
	      "heading": "Keep Portrait and Landscape Pages Readable",
	      "paragraphs": [
	        "Mixed orientation is common in scanned documents. A landscape certificate or horizontally captured receipt can feel broken when it is inserted into an otherwise portrait document. Correct orientation before you finalize the merged PDF so the recipient does not have to rotate pages manually.",
	        "If only a few pages need adjustment, use a PDF rotation tool rather than resaving the entire document from a desktop editor. Keeping the transformation simple also makes it easier to repeat the workflow for the next submission."
	      ],
	      "toolRoutes": [
	        "/pdf-rotation"
	      ]
	    },
	    {
	      "heading": "Merge First, Compress Second",
	      "paragraphs": [
	        "When the final PDF will be uploaded to a portal, combine the complete document before measuring its size. The merged result is the file that matters. Compressing each fragment separately can make the workflow harder to audit and can create inconsistent quality across pages.",
	        "After merging, compress the finished PDF only as much as needed. Compare the first, middle, and final pages after export, because an image-heavy certificate may behave differently from a text-only form."
	      ],
	      "toolRoutes": [
	        "/pdf-merger",
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "Create a Repeatable Submission Workflow",
	      "paragraphs": [
	        "Keep a small checklist beside your upload process: order, orientation, page count, file type, file size, and final visual inspection. That checklist prevents a common failure mode where the file is technically valid but one important page was never included.",
	        "If you submit similar document packages often, keep the original scans untouched and create a new merged copy for every submission. That preserves your source material and makes changes easier when the next organization requests a different order."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "How many PDFs can I merge into one?",
	      "answer": "There is no universal page-count limit; the practical limit depends on browser memory, document size, and the complexity of the source files. For very large jobs, merging in logical batches can be easier to manage."
	    },
	    {
	      "question": "Why are some pages rotated after merging?",
	      "answer": "Scanned pages often contain different orientation metadata or were captured sideways. Rotate those pages before creating the final combined document and verify the result afterward."
	    },
	    {
	      "question": "Should I merge images or convert them to PDF first?",
	      "answer": "For a document submission, converting the scans to PDF first gives you clearer control over page order and page dimensions. You can then merge the PDF sources into one file."
	    },
	    {
	      "question": "What if the merged PDF is too large?",
	      "answer": "Compress the final combined PDF after merging. This lets you optimize the actual file you will upload instead of compressing many separate source files independently."
	    }
	  ]
	},
	{
	  "slug": "convert-images-to-pdf-for-forms-and-submissions",
	  "title": "How to Convert Images to PDF for Forms and Submissions",
	  "description": "Convert JPG, PNG, and WebP images into a clean PDF for applications, assignments, receipts, portfolios, and document uploads.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/image-to-pdf",
	    "/pdf-compressor"
	  ],
	  "intro": "Many upload portals accept one PDF even when your source material starts as photos. That creates a simple problem: how do you turn several phone images into one document that looks organized, stays readable, and does not become unnecessarily large? Converting images to PDF is useful for application forms, handwritten assignments, receipts, certificates, and image-based notes. The quality of the final PDF depends on how you prepare the images before conversion.",
	  "sections": [
	    {
	      "heading": "Choose the Right Images First",
	      "paragraphs": [
	        "Use the sharpest original images you have rather than copies downloaded from messaging apps. Screenshots and re-saved photos often contain extra compression that becomes more obvious once placed into a PDF.",
	        "Check every image for cropping, glare, shadows, and accidental background content. A PDF container cannot fix a poor photograph of a document. Correct the source image before packaging it into the final file."
	      ],
	      "toolRoutes": [
	        "/image-to-pdf"
	      ]
	    },
	    {
	      "heading": "Control Page Order and Dimensions",
	      "paragraphs": [
	        "If the images tell a story or represent a multi-page form, place them in the exact order a reviewer expects. A simple numeric filename scheme can help when handling many images.",
	        "Be consistent with orientation and page sizing. A set of scans that alternates between portrait and oversized landscape pages looks less professional and can be harder to read on a phone."
	      ],
	      "toolRoutes": [
	        "/image-to-pdf"
	      ]
	    },
	    {
	      "heading": "Keep the PDF Small Enough to Upload",
	      "paragraphs": [
	        "Camera photos can be several megabytes each, so a multi-page image PDF can become huge. If the destination has a file-size limit, create the PDF first and then compress the finished result instead of compressing random source copies until they are hard to identify.",
	        "Do not chase the smallest possible file blindly. The correct target is the smallest PDF that preserves the text, handwriting, signatures, and visual details the recipient needs."
	      ],
	      "toolRoutes": [
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "A Good Workflow for Students and Applicants",
	      "paragraphs": [
	        "Photograph each page under even lighting, check the crop, convert the selected images into one PDF, review the page order, and then compress only if necessary. This gives you a repeatable process for assignments, government forms, and document-heavy applications.",
	        "Keep the original image set in a separate folder. The PDF is a convenient submission format, while the source images remain useful when you need to create a different document later."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Can I turn multiple images into one PDF?",
	      "answer": "Yes. An image-to-PDF workflow can place several JPG, PNG, or WebP images into one ordered PDF document. Review the image sequence before exporting."
	    },
	    {
	      "question": "Why is my image PDF so large?",
	      "answer": "Phone cameras create large originals. Multiple full-resolution photos can quickly become a large PDF. Resize or compress the final PDF when the destination has a strict upload limit."
	    },
	    {
	      "question": "Can I use screenshots to create a PDF?",
	      "answer": "You can, but screenshots may reduce quality and add extra compression. When possible, use the original photo or source document rather than a screenshot of an already compressed image."
	    },
	    {
	      "question": "Should I crop document photos before converting them?",
	      "answer": "Yes. Cropping empty background, desk edges, and unrelated objects can make the final PDF cleaner and can also reduce the amount of image data that must be stored."
	    }
	  ]
	},
	{
	  "slug": "convert-pdf-pages-to-jpg-and-png",
	  "title": "How to Convert PDF Pages to JPG or PNG Images",
	  "description": "Learn when to convert PDF pages into JPG or PNG files, how resolution affects readability, and how to prepare pages for web or social sharing.",
	  "date": "2026-09-20",
	  "dateModified": "2026-11-12",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/pdf-to-jpg-converter",
	    "/image-compressor"
	  ],
	  "intro": "PDF is ideal for documents, but it is not always the most convenient format for a web preview, image post, slide deck, or messaging app. Converting PDF pages into JPG or PNG images gives you files that are easy to preview and share. The challenge is choosing an appropriate output resolution and format without producing huge images or unreadable text.",
	  "sections": [
	    {
	      "heading": "When PDF-to-Image Conversion Makes Sense",
	      "paragraphs": [
	        "Use page images when you need to place a document inside a design, share a visual preview, upload it to a platform that expects image files, or extract a particular page for quick reference.",
	        "If the document needs selectable text, links, signatures, or reliable printing, keep the original PDF as the primary source. An image export is a derivative, not a full replacement."
	      ],
	      "toolRoutes": [
	        "/pdf-to-jpg-converter"
	      ]
	    },
	    {
	      "heading": "JPG or PNG: Which Should You Choose?",
	      "paragraphs": [
	        "JPG is usually practical for photographic pages because it can keep file sizes manageable. PNG is useful for pages with sharp text, diagrams, transparency, or flat graphic elements where you want lossless image data.",
	        "The right format depends on the source. A scanned photograph and a clean black-and-white diagram can have very different compression behaviour, so compare a small sample before converting an entire multi-page document."
	      ],
	      "toolRoutes": [
	        "/pdf-to-jpg-converter"
	      ]
	    },
	    {
	      "heading": "Resolution Controls Readability",
	      "paragraphs": [
	        "A PDF page converted at too low a resolution can make small text and fine lines difficult to read. On the other hand, exporting every page at very high resolution creates large files that are inconvenient to store or send.",
	        "Start from the final use case. A web preview may need far less resolution than a printed handout. Keeping a high-quality original PDF means you can create a new derivative later without losing the source."
	      ]
	    },
	    {
	      "heading": "Compress the Images After Export",
	      "paragraphs": [
	        "If your JPG or PNG files will be displayed on a website or sent through a service with upload limits, compress the exported images after conversion. Optimize copies, not the original PDF.",
	        "Review text, charts, and signatures after compression. A good web-ready derivative should load quickly while keeping the details that matter visible at the size people will actually see."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Can I convert every page of a PDF to images?",
	      "answer": "Yes. A PDF-to-image workflow can render individual pages as image files. The exact output quality and file size depend on the selected resolution and format."
	    },
	    {
	      "question": "Is JPG or PNG better for PDF pages?",
	      "answer": "JPG is often smaller for photographic pages, while PNG can work better for text-heavy or graphic pages where sharp edges and lossless data matter."
	    },
	    {
	      "question": "Why does converted text look blurry?",
	      "answer": "The page was likely rendered at too low a resolution or compressed too aggressively afterward. Increase the render size or use a more suitable image format for the page."
	    },
	    {
	      "question": "Should I keep the original PDF?",
	      "answer": "Yes. Keep the PDF as the authoritative source and treat JPG or PNG exports as derivatives for a particular sharing or design task."
	    }
	  ]
	},
	{
	  "slug": "split-pdf-by-pages-and-page-ranges",
	  "title": "How to Split a PDF by Pages and Page Ranges",
	  "description": "Learn how to extract selected pages, separate chapters, and create smaller PDF files from a larger document.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/pdf-splitter",
	    "/pdf-compressor"
	  ],
	  "intro": "Large PDFs are often collections of smaller documents hiding inside one file. A course handbook may contain multiple chapters, a scanned archive may include unrelated forms, and a company report may contain sections meant for different recipients. Splitting the document into smaller PDFs makes those individual pieces easier to send, store, and organize.",
	  "sections": [
	    {
	      "heading": "Why Split a PDF?",
	      "paragraphs": [
	        "Splitting is useful when only a few pages are relevant to a particular task, when different sections need to be sent to different people, or when an upload system has a size limit.",
	        "It can also simplify document management. A folder containing clearly named files such as cover-letter.pdf, marksheet.pdf, and certificate.pdf is often easier to navigate than one giant archive."
	      ],
	      "toolRoutes": [
	        "/pdf-splitter"
	      ]
	    },
	    {
	      "heading": "Choose Your Page Ranges Carefully",
	      "paragraphs": [
	        "Before splitting, write down the ranges you actually need. A simple note like pages 1-4 and 12-16 can prevent accidental omission when working with a long file.",
	        "After creating an extracted file, verify its first and last pages. This small check catches off-by-one mistakes that can otherwise remain hidden until someone opens the final submission."
	      ],
	      "toolRoutes": [
	        "/pdf-splitter"
	      ]
	    },
	    {
	      "heading": "Use Clear Filenames for Extracted PDFs",
	      "paragraphs": [
	        "Avoid leaving every extracted file as document-1.pdf. Give each output a meaningful name that describes its purpose. This matters even more when you create multiple versions from the same source.",
	        "If the source is likely to change later, retain the original and document which page ranges were extracted so you can repeat the process consistently."
	      ]
	    },
	    {
	      "heading": "Compress Only the Outputs You Need",
	      "paragraphs": [
	        "Splitting often makes each individual file smaller simply because it contains fewer pages. If an extracted document is still too large, compress that output instead of compressing the full archive.",
	        "This keeps your original high-quality source intact and avoids unnecessary quality reduction in pages you never intended to share."
	      ],
	      "toolRoutes": [
	        "/pdf-splitter",
	        "/pdf-compressor"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Can I extract only a few pages from a PDF?",
	      "answer": "Yes. A PDF splitter can create a new document from a selected page range or individual pages, depending on the tool."
	    },
	    {
	      "question": "Does splitting a PDF change the original?",
	      "answer": "A normal split workflow creates new output files and leaves the original document unchanged. Keeping the source is useful for future extraction."
	    },
	    {
	      "question": "How should I name split PDF files?",
	      "answer": "Use descriptive names based on the document's purpose or section. Clear filenames make uploads, archives, and future searches much easier."
	    },
	    {
	      "question": "Will splitting fix a file-size problem?",
	      "answer": "It can when the portal limit is caused by unnecessary pages. If the remaining pages are still large, compress the extracted file separately."
	    }
	  ]
	},
	{
	  "slug": "compress-image-to-50kb-or-100kb",
	  "title": "How to Compress an Image to 50KB or 100KB",
	  "description": "A step-by-step workflow for getting JPG, PNG, or WebP images into tight 50KB and 100KB file-size limits for online forms.",
	  "date": "2026-09-20",
	  "dateModified": "2026-11-12",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/compress-image-to-100kb",
	    "/image-compressor"
	  ],
	  "intro": "Exact image-size limits are common in online applications. A form may accept a photograph only when it is under 100KB, while another may specify a much tighter threshold. The mistake is to keep lowering image quality until the file becomes tiny. A better workflow is to choose sensible dimensions first, then compress until the file enters the required range while keeping the subject clear.",
	  "sections": [
	    {
	      "heading": "Start With the Original Image",
	      "paragraphs": [
	        "Use the highest-quality original that you can access. Repeatedly resizing and recompressing an old copy can introduce artifacts that make it harder to create a clean final image.",
	        "If the original photo is far larger than the form actually needs, dimensions are the first thing to fix. Reducing a 4000-pixel photo to a realistic upload size can save more data than simply pushing compression harder."
	      ],
	      "toolRoutes": [
	        "/compress-image-to-100kb"
	      ]
	    },
	    {
	      "heading": "Why Exact KB Compression Takes Iteration",
	      "paragraphs": [
	        "Image compression is not a perfect one-step calculation. The final byte size depends on dimensions, format, image content, and compression settings. A photograph full of detail behaves differently from a simple logo.",
	        "That is why exact-size tools usually try multiple settings until the output approaches the requested target. The final output still needs a visual inspection because a technically acceptable file can look poor."
	      ],
	      "toolRoutes": [
	        "/compress-image-to-100kb"
	      ]
	    },
	    {
	      "heading": "50KB Versus 100KB: Choose the Minimum You Actually Need",
	      "paragraphs": [
	        "If a portal says the maximum is 100KB, you do not need to force the image down to 50KB. Extra room can help preserve detail. Target the lowest size that comfortably meets the rule instead of treating the smallest possible file as the goal.",
	        "For signatures and simple line art, very small targets may remain perfectly usable. For portraits and scanned documents, a higher target can make the difference between readable and muddy detail."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    },
	    {
	      "heading": "Check the Final Upload File",
	      "paragraphs": [
	        "Open the saved image and inspect the face, text, signature, and important edges. Then check the exact file size again after download. Some editing applications can add metadata or perform another save that slightly changes the size.",
	        "Keep the original image and the form-ready copy separately. That way you can produce a different size for another application without starting from an already compressed version."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "How can I make a photo exactly 50KB?",
	      "answer": "Start from the original, reduce the dimensions to a sensible size, then use exact-KB compression until the output reaches the required range. Verify both the bytes and the visual quality afterward."
	    },
	    {
	      "question": "Is 100KB better than 50KB for a passport photo?",
	      "answer": "Only when the form allows it. If the maximum is 100KB, using more of that allowance can preserve additional detail. Follow the exact requirement for your application."
	    },
	    {
	      "question": "Why does my image size change after editing?",
	      "answer": "Opening and resaving an image can add metadata, change compression settings, or alter the format. That is why the final downloaded file should always be checked before upload."
	    },
	    {
	      "question": "Should I compress PNG files too?",
	      "answer": "Yes, when the workflow supports it, but the best format depends on the image. A photograph may become much smaller as a JPEG or WebP than as a PNG."
	    }
	  ]
	},
	{
	  "slug": "resize-image-in-cm-mm-inches-for-printing",
	  "title": "How to Resize an Image in CM, MM, and Inches",
	  "description": "Understand pixels, DPI, centimetres, millimetres, and inches when resizing images for printing, forms, and document applications.",
	  "date": "2026-09-20",
	  "dateModified": "2026-11-11",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/resize-image-in-cm"
	  ],
	  "intro": "Image dimensions become confusing when an application asks for centimetres but your editor shows pixels. The key is understanding the difference between physical dimensions, pixel dimensions, and print resolution. Once those concepts are separated, resizing an image for a printed form or a digital upload becomes much easier.",
	  "sections": [
	    {
	      "heading": "Pixels and Physical Size Are Different",
	      "paragraphs": [
	        "Pixels describe how much image data exists. Centimetres, millimetres, and inches describe physical size. DPI or PPI provides the relationship between those two concepts when an image is printed.",
	        "For example, two images can contain the same number of pixels but be configured for different print dimensions. The visible result on a screen can look identical even though the intended physical size is different."
	      ],
	      "toolRoutes": [
	        "/resize-image-in-cm"
	      ]
	    },
	    {
	      "heading": "Why DPI Matters for Printing",
	      "paragraphs": [
	        "A print workflow uses a physical measurement together with a resolution value to determine how many pixels are placed across the printed area. More pixels can support more detail, but only when the original source contains enough information.",
	        "Increasing the DPI field without adding real image detail does not magically turn a low-resolution image into a sharper photograph. The best starting point is always the largest clean original you have."
	      ]
	    },
	    {
	      "heading": "Resizing for Government and Application Forms",
	      "paragraphs": [
	        "Online forms sometimes specify both pixel dimensions and an approximate physical size. In that case, follow the exact pixel requirement first, then confirm the physical dimensions if the form provides them.",
	        "Use the original image and generate a dedicated copy for each application. Keeping separate form-ready files avoids accidentally resizing the same photo back and forth between different standards."
	      ],
	      "toolRoutes": [
	        "/resize-image-in-cm"
	      ]
	    },
	    {
	      "heading": "A Safe Workflow for Print and Digital Output",
	      "paragraphs": [
	        "Decide whether the final output is for screen, upload, or print. Enter the desired measurement, choose an appropriate resolution, preview the result, and then export a new copy.",
	        "Always test a small print or review the final file in the target context. A technically correct dimension can still look poor if the source photo is too soft, too dark, or heavily cropped."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "How do pixels relate to centimetres?",
	      "answer": "Pixels are image data while centimetres describe physical size. A resolution value such as DPI or PPI connects the two for print workflows. The exact pixel count depends on the chosen physical size and resolution."
	    },
	    {
	      "question": "Does increasing DPI improve photo quality?",
	      "answer": "Not by itself. DPI changes the intended print density. If the source does not contain enough pixels, increasing the DPI setting cannot create missing detail."
	    },
	    {
	      "question": "Should I resize before or after cropping?",
	      "answer": "Usually crop first so the final composition is correct, then resize the image to the target dimensions. This avoids wasting pixels on areas you will remove."
	    },
	    {
	      "question": "Can the same image be used for both print and online upload?",
	      "answer": "You can use the same original source, but it is better to create separate derivatives for print and digital requirements because their dimensions and compression needs are often different."
	    }
	  ]
	},
	{
	  "slug": "webp-to-jpg-when-and-why-to-convert",
	  "title": "WEBP to JPG: When and Why Should You Convert?",
	  "description": "Learn when converting WebP images to JPG makes sense, what changes during conversion, and how to avoid unnecessary quality loss.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/webp-to-jpg",
	    "/image-compressor"
	  ],
	  "intro": "WebP is widely used on the web because it can provide efficient image compression, but there are still situations where JPG is the more convenient format. A legacy uploader, desktop workflow, print service, or third-party editor may expect a traditional JPEG file. Converting is straightforward, but it helps to understand what you gain and what you give up.",
	  "sections": [
	    {
	      "heading": "Why WebP Files Appear Everywhere",
	      "paragraphs": [
	        "Modern websites often serve WebP because it can deliver a good balance between image quality and file size. Browsers can display it directly, so a user may download a WebP image even when the original design asset was something else.",
	        "The problem appears when a downstream system only understands older or more widely supported image formats. In those cases, conversion is less about improving quality and more about compatibility."
	      ],
	      "toolRoutes": [
	        "/webp-to-jpg"
	      ]
	    },
	    {
	      "heading": "What Happens During WEBP-to-JPG Conversion",
	      "paragraphs": [
	        "If the WebP source is lossy, converting it to JPG and then recompressing it can introduce another generation of artifacts. That means it is better to start from the original source when you have access to it.",
	        "If WebP is the only source you have, use a sensible JPG quality setting rather than repeatedly converting the same output. One controlled conversion is usually better than a chain of resaves."
	      ],
	      "toolRoutes": [
	        "/webp-to-jpg"
	      ]
	    },
	    {
	      "heading": "When JPG Is Still the Practical Choice",
	      "paragraphs": [
	        "JPG remains convenient for compatibility-heavy workflows such as older upload systems, many print services, and software that expects a standard raster image. It is also easy for users to recognize and open on almost any platform.",
	        "However, conversion should have a reason. Keeping WebP is often preferable when the file is staying inside a modern web workflow and the receiving system already supports it."
	      ]
	    },
	    {
	      "heading": "Compress the Final JPG Carefully",
	      "paragraphs": [
	        "If your converted file will be uploaded to a size-limited portal, compress the JPG once after conversion. Compare the result at its final display size rather than judging it only at 500% zoom.",
	        "Keep the original WebP or source image separately. The converted JPG is a compatibility copy, not necessarily the best archival format."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Does converting WebP to JPG reduce quality?",
	      "answer": "It can, particularly when a lossy WebP is converted into another lossy format. Start from the original source when possible and make one controlled conversion rather than repeated resaves."
	    },
	    {
	      "question": "Why would I convert WebP to JPG?",
	      "answer": "Compatibility is the most common reason. Some older tools, upload systems, or print workflows may expect JPG even though modern browsers can display WebP."
	    },
	    {
	      "question": "Can JPG be smaller than WebP?",
	      "answer": "Sometimes, depending on the image, settings, and encoder, but WebP is generally designed for efficient web delivery. Compare both formats for your particular file rather than assuming one is always smaller."
	    },
	    {
	      "question": "Should I keep the WebP after converting it?",
	      "answer": "Yes. Keep the original source and treat the JPG as a derivative created for a specific compatibility requirement."
	    }
	  ]
	},
	{
	  "slug": "jpg-to-png-for-transparent-graphics",
	  "title": "JPG to PNG: When You Need Transparent or Lossless Graphics",
	  "description": "Understand when converting JPG to PNG helps, what transparency actually requires, and why conversion cannot recover lost image detail.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/jpg-to-png"
	  ],
	  "intro": "PNG and JPG solve different image problems. JPG is designed around compact photographic compression, while PNG is useful for graphics, transparency, and lossless storage. Converting a JPG to PNG can be useful when a workflow expects a PNG, but one important detail is often misunderstood: conversion does not restore information that was already discarded when the JPG was created.",
	  "sections": [
	    {
	      "heading": "JPG and PNG Solve Different Problems",
	      "paragraphs": [
	        "JPG is effective for photographs because its compression can remove visual information that is less noticeable to people. PNG preserves image data without that same type of lossy compression, which makes it useful for screenshots, diagrams, logos, and graphics with sharp edges.",
	        "A PNG can also store transparency, which is important for logos and interface assets placed over different backgrounds. That capability is one of the main reasons designers still use PNG despite the larger file sizes that can result."
	      ],
	      "toolRoutes": [
	        "/jpg-to-png"
	      ]
	    },
	    {
	      "heading": "Why a Converted JPG Cannot Become a Perfect Original",
	      "paragraphs": [
	        "When a JPG was saved, some source information may already have been discarded. Saving that JPG as PNG preserves the current pixels more faithfully, but it cannot reconstruct details that were removed earlier.",
	        "The conversion is therefore best viewed as a format change, not a quality recovery process. For critical design assets, go back to the original PNG, SVG, or design file when possible."
	      ]
	    },
	    {
	      "heading": "When PNG Is the Better Delivery Format",
	      "paragraphs": [
	        "Choose PNG when you need transparency, crisp interface graphics, or a lossless copy for further editing. Screenshots containing text and fine UI elements can also benefit from PNG when compression artifacts would be distracting.",
	        "For large photographic galleries, however, PNG can be unnecessarily heavy. In those cases, keeping the original JPEG or using another web-focused image format is usually more efficient."
	      ]
	    },
	    {
	      "heading": "Keep Conversion Purposeful",
	      "paragraphs": [
	        "Convert only when the receiving workflow actually requires PNG or when its technical characteristics solve a problem you have. After conversion, inspect fine text, edges, and transparency-related areas.",
	        "Keep the original source file separate and label the converted image clearly. This prevents a derivative from accidentally becoming the only source used in future editing."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Does JPG to PNG improve quality?",
	      "answer": "No. PNG can preserve the current pixels without additional lossy compression, but it cannot restore detail that was already lost when the JPG was created."
	    },
	    {
	      "question": "Can a JPG become transparent after conversion?",
	      "answer": "Converting the format alone does not make existing pixels transparent. Transparency has to be created by editing or removing the background."
	    },
	    {
	      "question": "Why is my PNG much larger than the JPG?",
	      "answer": "PNG uses lossless compression and is not optimized in the same way for photographic content. Photos can therefore become significantly larger when stored as PNG."
	    },
	    {
	      "question": "When should I use PNG instead of JPG?",
	      "answer": "PNG is useful for transparency, sharp text, diagrams, screenshots, and lossless graphics. JPG is usually more practical for photographs where file size matters."
	    }
	  ]
	},
	{
	  "slug": "create-favicon-files-for-a-modern-website",
	  "title": "How to Create Favicon Files for a Modern Website",
	  "description": "A practical favicon guide covering source artwork, common sizes, browser tabs, manifests, and how to prepare a complete icon set.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/favicon-generator"
	  ],
	  "intro": "A favicon looks small, but it appears in browser tabs, bookmarks, shortcuts, and other parts of the web platform. A common mistake is to export one tiny square and assume the job is done. Modern sites can use several icon sizes and formats depending on the destination. This guide explains how to prepare a clean favicon system from one source image.",
	  "sections": [
	    {
	      "heading": "Start With a Strong Source Image",
	      "paragraphs": [
	        "Use a simple mark that remains recognizable at very small sizes. Thin outlines, complex text, and tiny decorative details disappear quickly when the icon is rendered at favicon dimensions.",
	        "A square source with enough resolution gives you room to create several smaller derivatives. Keep the master source separate from the generated files so you can update the icon later without starting over."
	      ],
	      "toolRoutes": [
	        "/favicon-generator"
	      ]
	    },
	    {
	      "heading": "Why One Icon Is Not Always Enough",
	      "paragraphs": [
	        "Different browser and platform contexts can request different icon sizes. A website may also use a web app manifest or touch icon configuration in addition to the classic favicon link.",
	        "Generating a complete set from one source reduces the chance that a platform receives an undersized image and has to scale it poorly. It also keeps the visual mark consistent across contexts."
	      ],
	      "toolRoutes": [
	        "/favicon-generator"
	      ]
	    },
	    {
	      "heading": "Test the Icon at the Size People Actually See",
	      "paragraphs": [
	        "Preview the icon in a browser tab or bookmark-sized context. An icon that looks perfect in an image editor may be unreadable once it is reduced to a tiny square.",
	        "Check both light and dark browser environments if your site supports them. Strong contrast and a simple silhouette usually survive small-scale rendering better than fine decorative detail."
	      ]
	    },
	    {
	      "heading": "Keep the Generated Set Organized",
	      "paragraphs": [
	        "Use clear filenames and keep icons in a predictable public directory. The HTML head and web manifest should point to the correct assets, and outdated icons should be removed when you replace the brand mark.",
	        "After publishing, inspect the page source or developer tools to verify that the expected files are actually loading. A perfect icon file is useless if the browser is still referencing an old path."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What image should I use to make a favicon?",
	      "answer": "Use a simple, square source with enough resolution to generate smaller derivatives. Marks with strong contrast and minimal detail tend to work best at tiny sizes."
	    },
	    {
	      "question": "Do I need multiple favicon sizes?",
	      "answer": "A modern site can benefit from multiple icon sizes because browsers and platforms use different contexts. Generating a coordinated set from one source is the safest workflow."
	    },
	    {
	      "question": "Can I use text as a favicon?",
	      "answer": "Short, bold characters can work, but long words usually become unreadable at favicon sizes. A simple symbol or monogram is often more effective."
	    },
	    {
	      "question": "Why does my favicon look blurry?",
	      "answer": "The source may be too small, the icon may be missing an appropriate size, or the browser may be scaling a low-resolution asset. Generate a proper multi-size set from a larger master image."
	    }
	  ]
	},
	{
	  "slug": "remove-exif-metadata-from-images-privacy-guide",
	  "title": "EXIF Metadata Explained: What Photos Can Reveal",
	  "description": "Understand photo EXIF data, location metadata, camera information, and practical steps for cleaning images before public sharing.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/remove-image-metadata"
	  ],
	  "intro": "The visible picture is only one layer of an image file. EXIF metadata can contain technical information about how a photo was captured, and some devices may record location data as well. Metadata is useful for personal photo management, but it can be worth removing from copies that leave your private archive.",
	  "sections": [
	    {
	      "heading": "What EXIF Can Contain",
	      "paragraphs": [
	        "Depending on the camera or phone, EXIF fields can include the device model, capture date, orientation, exposure settings, lens information, editing software, and other technical details. GPS information may also be present when location tagging is enabled.",
	        "Not every image contains every field. Metadata varies by device, application, file format, and the actions performed after capture, so treat the data you see as a property of the specific file rather than a universal rule."
	      ]
	    },
	    {
	      "heading": "Why Location Metadata Gets Attention",
	      "paragraphs": [
	        "A location recorded by a phone can reveal where a photo was taken even when the location is not visible in the pixels. That may be useful in a personal archive but undesirable in a public post.",
	        "The same principle applies to other hidden fields. Metadata can reveal context that is not obvious from the image preview, which is why a clean sharing copy is a sensible precaution for some workflows."
	      ]
	    },
	    {
	      "heading": "A Practical Metadata-Cleanup Workflow",
	      "paragraphs": [
	        "Make a copy of the original image, clean the copy, and use the cleaned file for sharing. This preserves the original metadata for your private archive while reducing the amount of information attached to the distributed version.",
	        "After cleanup, inspect the output file and the visible image separately. Removing EXIF does not blur faces, hide documents, or erase information that appears directly in the picture."
	      ],
	      "toolRoutes": [
	        "/remove-image-metadata"
	      ]
	    },
	    {
	      "heading": "Metadata Privacy Is Only One Layer",
	      "paragraphs": [
	        "A street sign, house number, computer screen, reflection, or document can reveal far more than hidden EXIF fields. Before posting sensitive imagery, check both the file metadata and the actual scene.",
	        "The safest workflow is therefore contextual: keep rich metadata when it benefits your own archive, create a cleaned copy for external sharing when appropriate, and review the image itself for information you do not want to disclose."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Does every photo contain GPS information?",
	      "answer": "No. GPS metadata depends on the device, location settings, application, and how the image was processed. A metadata viewer or cleanup workflow can help you determine what is actually present."
	    },
	    {
	      "question": "Can social networks remove EXIF data automatically?",
	      "answer": "Some services may strip or transform metadata during processing, but you should not assume every platform will remove every field. Cleaning a sharing copy gives you more control before upload."
	    },
	    {
	      "question": "Does EXIF removal change the picture?",
	      "answer": "Removing metadata is intended to change the file's hidden descriptive information, not the visible image. Keep the original file if its metadata matters for your archive."
	    },
	    {
	      "question": "Should I remove metadata from every photo?",
	      "answer": "Not necessarily. Metadata can be valuable for organizing and searching your own photo collection. Consider cleaning copies when privacy or data minimization matters."
	    }
	  ]
	},
	{
	  "slug": "json-formatter-vs-json-minifier",
	  "title": "JSON Formatter vs JSON Minifier: What Is the Difference?",
	  "description": "Learn when to pretty-print JSON for debugging and when to minify it for compact storage or network transfer.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/json-formatter"
	  ],
	  "intro": "A JSON formatter and a JSON minifier solve opposite presentation problems. Formatting makes a JSON document easier for humans to inspect, while minification removes unnecessary whitespace so the representation is compact. Choosing between them is simple once you separate development readability from machine transport.",
	  "sections": [
	    {
	      "heading": "Formatting Is for Human Readability",
	      "paragraphs": [
	        "Pretty-printed JSON uses indentation and line breaks to expose nesting. Objects, arrays, and relationships between fields become easier to scan, which is useful when debugging API responses or reviewing configuration files.",
	        "Readable JSON is often the better choice in documentation, pull requests, tutorials, and test fixtures because another developer can understand the structure quickly."
	      ],
	      "toolRoutes": [
	        "/json-formatter"
	      ]
	    },
	    {
	      "heading": "Minification Is for Compact Output",
	      "paragraphs": [
	        "Minified JSON removes spaces and line breaks that are not part of the data. The underlying values remain the same, but the serialized representation becomes smaller and easier to move through a network.",
	        "This is useful when a system already receives and parses JSON automatically. Humans do not need to inspect the minified form during normal application use."
	      ]
	    },
	    {
	      "heading": "Do Not Confuse Minification With Compression",
	      "paragraphs": [
	        "Minification and transport compression are different. Minification removes formatting characters from the JSON text itself, while algorithms such as gzip or Brotli operate on the resulting bytes during transport or storage.",
	        "An application can use compact JSON and then apply transport compression on top of it. The two techniques address different layers of the delivery process."
	      ]
	    },
	    {
	      "heading": "A Practical Development Workflow",
	      "paragraphs": [
	        "Keep JSON readable while developing and debugging. Once the payload is correct, allow the application or build process to serialize it compactly when that benefits production delivery.",
	        "If you need to understand a minified response from a service, format a copy for inspection rather than editing the raw transport payload manually."
	      ],
	      "toolRoutes": [
	        "/json-formatter"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Does formatting JSON change the data?",
	      "answer": "For valid JSON, formatting changes whitespace and line breaks, not the represented values. The parsed object remains the same."
	    },
	    {
	      "question": "Is minified JSON always better for APIs?",
	      "answer": "Not always. Minified JSON can reduce the text size, but the overall transport cost also depends on network compression, response structure, and caching."
	    },
	    {
	      "question": "Can I format minified JSON?",
	      "answer": "Yes. A formatter parses the compact JSON and produces a readable representation with indentation and line breaks."
	    },
	    {
	      "question": "Should configuration files be minified?",
	      "answer": "Usually not when humans edit them frequently. Readability and maintainability are often more valuable than saving a few whitespace bytes in source configuration."
	    }
	  ]
	},
	{
	  "slug": "debug-invalid-json-api-response",
	  "title": "How to Debug an Invalid JSON API Response",
	  "description": "A practical debugging workflow for missing commas, broken brackets, invalid strings, unexpected HTML, and malformed API payloads.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/json-formatter"
	  ],
	  "intro": "When an application says it cannot parse JSON, the bug is not always inside the data you expected. The server may have returned malformed JSON, a proxy may have inserted an error page, or a request may have produced a different content type entirely. The fastest debugging process separates transport problems from JSON syntax problems.",
	  "sections": [
	    {
	      "heading": "First Confirm That the Response Is Actually JSON",
	      "paragraphs": [
	        "Before staring at commas and brackets, inspect the response body and content type. A server error page written in HTML can easily be mistaken for a JSON parsing problem when the real issue is an upstream failure.",
	        "Log a safe sample of the response, status code, and relevant headers. Avoid dumping credentials, tokens, or other sensitive production data into public logs while diagnosing the payload."
	      ]
	    },
	    {
	      "heading": "Look for the Common Syntax Failures",
	      "paragraphs": [
	        "Once you know the response is supposed to be JSON, check for unmatched braces and brackets, missing commas, unescaped quote characters inside strings, single quotes, and accidental trailing commas.",
	        "Long one-line responses are hard to inspect manually. Format a copy so nesting becomes visible and the location of an unexpected structure is easier to reason about."
	      ],
	      "toolRoutes": [
	        "/json-formatter"
	      ]
	    },
	    {
	      "heading": "Reduce the Problem Until the Bug Is Obvious",
	      "paragraphs": [
	        "If a large payload is failing, remove unrelated fields from a local copy until the smallest failing object remains. This is much faster than editing hundreds of lines without a hypothesis.",
	        "Then trace the problem back to the producer. A parser error is often only the final symptom of a template bug, string concatenation issue, or invalid value being inserted upstream."
	      ]
	    },
	    {
	      "heading": "Validate Against the API Contract Too",
	      "paragraphs": [
	        "A syntactically valid JSON response can still be wrong. A field may contain the wrong data type, a required property may be missing, or an identifier may be formatted differently from what your client expects.",
	        "After syntax validation, compare the parsed structure with the documented schema or application types. Keeping syntax and contract checks separate makes debugging much faster."
	      ],
	      "toolRoutes": [
	        "/json-formatter"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Why does JSON.parse say Unexpected token '<'?",
	      "answer": "A common reason is that the server returned HTML, often an error page, login page, or proxy response, instead of JSON. Inspect the actual response body before changing the JSON parser."
	    },
	    {
	      "question": "How do I find a missing comma in a large JSON file?",
	      "answer": "Format or parse the payload, then reduce the failing section until the invalid object is isolated. A readable representation makes bracket and comma errors much easier to spot."
	    },
	    {
	      "question": "Can valid JSON still break my application?",
	      "answer": "Yes. Syntax validity does not guarantee that the values match your application's schema, types, or business rules."
	    },
	    {
	      "question": "Should I log full API responses in production?",
	      "answer": "Usually not when responses may contain sensitive information. Log a carefully redacted sample, status code, and diagnostic context instead."
	    }
	  ]
	},
	{
	  "slug": "xml-formatter-beautifier-developer-guide",
	  "title": "XML Formatter and Beautifier: A Developer Workflow",
	  "description": "Learn how to format, inspect, and troubleshoot XML documents, feeds, configurations, and API payloads.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/xml-formatter"
	  ],
	  "intro": "XML is still common in enterprise systems, configuration files, feeds, document formats, and legacy APIs. The underlying structure is powerful, but deeply nested XML becomes difficult to inspect when it is minified or returned as one long string. A formatter turns that structure into a readable tree so you can see parent-child relationships and spot malformed sections faster.",
	  "sections": [
	    {
	      "heading": "Why Formatting XML Helps",
	      "paragraphs": [
	        "Indentation exposes nesting, repeated elements, attributes, and sibling relationships. That makes it easier to determine whether a value belongs to the correct parent and whether a document is structurally different from the one you expected.",
	        "Readable XML is especially useful when reviewing feed output, SOAP payloads, configuration files, or generated documents whose structure is machine-oriented but still needs human inspection."
	      ],
	      "toolRoutes": [
	        "/xml-formatter"
	      ]
	    },
	    {
	      "heading": "Common XML Problems to Look For",
	      "paragraphs": [
	        "Typical problems include missing closing tags, mismatched element names, broken attribute quotes, invalid nesting, and characters that should have been escaped inside text or attributes.",
	        "Namespaces can add another layer of complexity. Two elements may look similar while belonging to different namespaces, so a readable document helps you inspect the prefixes and declarations before changing code."
	      ],
	      "toolRoutes": [
	        "/xml-formatter"
	      ]
	    },
	    {
	      "heading": "Separate Formatting From Validation",
	      "paragraphs": [
	        "Beautification changes presentation. Validation answers whether the document satisfies the rules expected by a parser, schema, or consuming application. A file can be nicely indented and still fail because it does not match the required structure.",
	        "After formatting, validate the actual document against the relevant schema or application rules. This is especially important for business integrations where a structurally valid document can still contain unacceptable data."
	      ]
	    },
	    {
	      "heading": "Keep Production Payloads Compact When Appropriate",
	      "paragraphs": [
	        "Human-readable XML is excellent for development and debugging, but applications can often transport compact XML in production. The right representation depends on the system, bandwidth, logging needs, and operational conventions.",
	        "Keep source examples and fixtures readable in repositories where developers need to review them. Generate or compact production payloads as a separate step rather than sacrificing maintainability everywhere."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What does an XML formatter do?",
	      "answer": "It adds indentation and line breaks so nested elements, attributes, and document structure are easier to inspect without changing the intended XML content."
	    },
	    {
	      "question": "Can formatting fix invalid XML?",
	      "answer": "Formatting can make the structural problem easier to see, but it does not automatically correct every malformed document. The invalid syntax still needs to be fixed."
	    },
	    {
	      "question": "What causes XML parsing errors?",
	      "answer": "Common causes include mismatched tags, missing closing elements, broken quotes, invalid nesting, and incorrectly escaped characters."
	    },
	    {
	      "question": "Should XML be minified in production?",
	      "answer": "It can be, depending on the system. Transport size and machine processing often benefit from compact output, while source files and fixtures benefit from readability."
	    }
	  ]
	},
	{
	  "slug": "url-encoding-decoding-explained",
	  "title": "URL Encoding and Decoding Explained With Real Examples",
	  "description": "Understand percent-encoding, query strings, spaces, reserved characters, and when developers should encode URL parameters.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/url-encoder-decoder"
	  ],
	  "intro": "URLs look simple until a query parameter contains spaces, symbols, JSON, or user-generated text. URL encoding solves that problem by representing characters in a form that can safely travel through a URL. Once you understand which parts of a URL are structured and which values are data, encoding and decoding becomes much less mysterious.",
	  "sections": [
	    {
	      "heading": "What URL Encoding Actually Solves",
	      "paragraphs": [
	        "A URL has syntax of its own. Characters such as question marks, ampersands, hashes, and spaces can have structural meaning, so arbitrary user text cannot always be inserted into a URL unchanged.",
	        "Percent-encoding represents a character using its byte value in a standardized hexadecimal form. The result can be decoded back into the original text when the receiving system applies the same rules."
	      ],
	      "toolRoutes": [
	        "/url-encoder-decoder"
	      ]
	    },
	    {
	      "heading": "Query Parameters Are the Common Use Case",
	      "paragraphs": [
	        "Search filters, tracking parameters, API options, and application state often appear in the query string. If a value contains spaces or reserved characters, encode the value before placing it into the URL.",
	        "Treat each parameter value as data. Do not encode the entire URL blindly if the URL contains structure you still need the browser or server to interpret."
	      ],
	      "toolRoutes": [
	        "/url-encoder-decoder"
	      ]
	    },
	    {
	      "heading": "Why Spaces and Special Characters Cause Bugs",
	      "paragraphs": [
	        "Copying an unencoded string into a URL can produce ambiguous parsing, broken links, or unexpected parameter boundaries. Ampersands are particularly easy to misuse because they separate parameters while also appearing naturally in human text.",
	        "Debugging is easier when you inspect the raw URL and then decode individual parameter values. That lets you distinguish a bug in your data from a bug in the surrounding URL structure."
	      ]
	    },
	    {
	      "heading": "Encode at the Correct Layer",
	      "paragraphs": [
	        "A common source of trouble is encoding the same data more than once. Once a value is safely encoded, sending it through another encoding step can produce sequences that decode incorrectly for the receiver.",
	        "Keep the responsibility clear in your application: encode user data when constructing the URL, decode it when consuming the value, and document which layer owns the transformation."
	      ],
	      "toolRoutes": [
	        "/url-encoder-decoder"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What does URL encoding do?",
	      "answer": "URL encoding represents characters in a safe form for use inside URL components, especially query parameters. It prevents characters with structural meaning from being interpreted as part of the URL syntax."
	    },
	    {
	      "question": "Should I encode the entire URL?",
	      "answer": "Usually no. Encode the individual data values that will be inserted into a URL component, not the URL structure itself."
	    },
	    {
	      "question": "Why does a space become %20?",
	      "answer": "%20 is the percent-encoded representation of the space character in a URL component. Other encoding contexts can have different conventions, so always use the encoding method expected by the API or framework."
	    },
	    {
	      "question": "What is double encoding?",
	      "answer": "Double encoding happens when already encoded data is encoded again. The receiver may then see the encoded representation itself instead of the intended original value."
	    }
	  ]
	},
	{
	  "slug": "base64-encoding-decoding-developer-guide",
	  "title": "Base64 Encoding and Decoding: A Developer Guide",
	  "description": "Learn what Base64 is, where it is useful, why it increases data size, and how to handle text and binary data safely.",
	  "date": "2026-09-20",
	  "dateModified": "2026-10-25",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/base64-tool"
	  ],
	  "intro": "Base64 is often described as encryption, but it is not encryption. It is an encoding scheme that represents binary data using a restricted set of characters so the result can be transported through systems designed for text. Understanding that distinction helps developers use Base64 correctly for payloads, tokens, embedded assets, and simple data transformations.",
	  "sections": [
	    {
	      "heading": "What Base64 Actually Does",
	      "paragraphs": [
	        "Base64 converts groups of bytes into a textual representation using a fixed alphabet. The encoded string can then move through text-oriented systems while preserving the original bytes when decoded correctly.",
	        "Because Base64 is reversible without a secret key, it provides no confidentiality by itself. Anyone who can read the encoded text can decode it."
	      ],
	      "toolRoutes": [
	        "/base64-tool"
	      ]
	    },
	    {
	      "heading": "Why Base64 Makes Data Larger",
	      "paragraphs": [
	        "Base64 represents binary data with more characters than the original byte stream. That means an encoded payload is larger than the source, which is one reason it should not be used automatically for every network transfer.",
	        "The trade-off is convenience. A text-safe representation can be useful when a transport or configuration format cannot safely carry arbitrary binary bytes."
	      ]
	    },
	    {
	      "heading": "Common Places Developers Use Base64",
	      "paragraphs": [
	        "Base64 appears in data URLs, email-related formats, token-like structures, simple API payloads, and situations where a binary blob needs to live inside a text field.",
	        "It can also be useful for debugging when you need to inspect whether a payload contains a particular binary or textual value. Always keep the data's sensitivity in mind before putting it into external tooling."
	      ],
	      "toolRoutes": [
	        "/base64-tool"
	      ]
	    },
	    {
	      "heading": "Base64 Is Not a Security Boundary",
	      "paragraphs": [
	        "Do not store passwords, API keys, or sensitive secrets in Base64 and assume they are protected. Encoding is a representation step, not a cryptographic operation.",
	        "When confidentiality or integrity matters, use an appropriate cryptographic mechanism and treat Base64 only as the transport representation layered around the encrypted or signed data."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Is Base64 encryption?",
	      "answer": "No. Base64 is an encoding format. It can be decoded by anyone who has the encoded data and does not provide secrecy or a cryptographic key."
	    },
	    {
	      "question": "Why is Base64 longer than the original?",
	      "answer": "Binary bytes are represented using a text alphabet with fewer bits per character, so the textual representation takes more characters than the original byte stream."
	    },
	    {
	      "question": "Can I Base64-encode images?",
	      "answer": "Yes. Binary image bytes can be represented as Base64, which is sometimes useful for data URLs or text-based payloads, although it is often larger than keeping the binary file directly."
	    },
	    {
	      "question": "Should I Base64-encode API keys?",
	      "answer": "Not for security. Base64 can make text look transformed, but anyone can decode it. Use proper secret management and cryptographic protections where needed."
	    }
	  ]
	},
	{
	  "slug": "sha256-hash-checksum-file-integrity-guide",
	  "title": "SHA-256 Hashes Explained: File Integrity and Checksums",
	  "description": "Understand SHA-256 hashes, checksums, integrity verification, and how developers compare files without storing the original data.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/hash-generator"
	  ],
	  "intro": "A SHA-256 hash is a fixed-length digest generated from input data. Developers use hashes to compare files, verify downloads, create fingerprints, and detect unexpected changes. A hash is not a reversible copy of the original file, but it is still useful for integrity checks because even a small change in the input produces a different digest.",
	  "sections": [
	    {
	      "heading": "What a SHA-256 Hash Represents",
	      "paragraphs": [
	        "A hash function takes an input of arbitrary length and produces a fixed-size output. SHA-256 produces a 256-bit digest, commonly written as a hexadecimal string.",
	        "The important property for everyday workflows is consistency: the same input produces the same digest, while a changed input should normally produce a different one."
	      ],
	      "toolRoutes": [
	        "/hash-generator"
	      ]
	    },
	    {
	      "heading": "How Checksums Help Verify Downloads",
	      "paragraphs": [
	        "A software publisher can provide a checksum alongside a downloadable file. After downloading, you calculate the checksum of your local copy and compare it with the published value.",
	        "A matching hash is evidence that the file contents correspond to the expected bytes. It is not a substitute for trusting the source of the published checksum, because an attacker who controls both the file and checksum could replace both."
	      ]
	    },
	    {
	      "heading": "Hashing Is Different From Encryption",
	      "paragraphs": [
	        "Encryption is designed to be reversed by an authorized party with the appropriate key. A cryptographic hash is designed as a one-way transformation for a different class of problems.",
	        "This difference matters when choosing a tool. Do not use a SHA-256 digest as though it were a recoverable encrypted document, and do not treat a hash as a password-protection system on its own."
	      ]
	    },
	    {
	      "heading": "Use Hashes as Part of a Larger Integrity Workflow",
	      "paragraphs": [
	        "For simple local checks, generating a digest from the same file at different points in time can quickly reveal whether bytes changed. For stronger software distribution workflows, signatures and trusted release channels add identity and authenticity on top of integrity.",
	        "Keep a record of which algorithm was used. Comparing a SHA-256 value to an MD5 value is not meaningful just because both are hexadecimal strings."
	      ],
	      "toolRoutes": [
	        "/hash-generator"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What is SHA-256 used for?",
	      "answer": "Common uses include file integrity checks, content fingerprints, and verification workflows where you need to compare data without storing a full copy for the comparison itself."
	    },
	    {
	      "question": "Can a SHA-256 hash be reversed?",
	      "answer": "A cryptographic hash is designed to be one-way. In practice, people may guess possible inputs and hash them, but there is no general reverse operation that recovers arbitrary original data from the digest."
	    },
	    {
	      "question": "Does the same file always have the same hash?",
	      "answer": "Yes, provided the file bytes are exactly the same and the same hash algorithm is used."
	    },
	    {
	      "question": "Is SHA-256 enough to prove a download is authentic?",
	      "answer": "A matching checksum helps verify integrity, but authenticity also depends on where the expected checksum came from. Signed releases and trusted distribution channels provide stronger assurance."
	    }
	  ]
	},
	{
	  "slug": "write-seo-title-and-meta-description-that-match-intent",
	  "title": "SEO Titles and Meta Descriptions That Match Intent",
	  "description": "A practical guide to clearer page titles, useful meta descriptions, keyword intent, and consistent snippets for websites and landing pages.",
	  "date": "2026-09-20",
	  "dateModified": "2026-11-12",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/seo-title-meta-description-generator"
	  ],
	  "intro": "A page can contain excellent information and still perform poorly when its title and description do not clearly explain the search intent it satisfies. Good metadata is not a trick that guarantees rankings. It is a concise representation of the page that helps searchers understand what they will get after clicking.",
	  "sections": [
	    {
	      "heading": "Start With the Search Intent",
	      "paragraphs": [
	        "Before writing a title, identify what the searcher wants: an explanation, a tutorial, a comparison, a tool, a product, or a direct answer. The title should make that intent obvious instead of forcing the reader to infer the purpose from vague branding copy.",
	        "Keyword placement still matters because it helps describe relevance, but exact keyword repetition is not a substitute for matching the topic. A useful title usually reads like a natural answer to the query."
	      ],
	      "toolRoutes": [
	        "/seo-title-meta-description-generator"
	      ]
	    },
	    {
	      "heading": "Make the Title Specific",
	      "paragraphs": [
	        "Specificity helps both users and content systems understand a page. A title like \"How to Compress a PDF Under 1MB\" communicates the task, while \"Easy Document Tips\" does not tell the searcher enough.",
	        "Use qualifiers when they add information: audience, file type, year, device, or intended workflow. Avoid padding the title with repeated phrases that add no new meaning."
	      ]
	    },
	    {
	      "heading": "Write Descriptions for Real Readers",
	      "paragraphs": [
	        "A meta description should explain what the page covers and why the result is relevant. Use the space to reinforce the user's task, mention important constraints, and make the result understandable even without seeing the rest of the page.",
	        "Do not rely on exaggerated claims or guarantees. Clear, accurate copy builds better expectations and makes it less likely that a user clicks a result and immediately leaves because the page does not match the promise."
	      ],
	      "toolRoutes": [
	        "/seo-title-meta-description-generator"
	      ]
	    },
	    {
	      "heading": "Keep Metadata Consistent With the Page",
	      "paragraphs": [
	        "The biggest metadata mistake is promising one thing and delivering another. If a page title says it teaches a tutorial, the page should contain a real tutorial. If it targets a particular file format, the content should cover that format in a useful level of detail.",
	        "Treat metadata as the front label of the page, not a separate SEO project. Review the title and description whenever the underlying content changes so they continue to describe the current resource."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Should the target keyword be in the SEO title?",
	      "answer": "When it naturally describes the page's topic, including the primary phrase can help make the result clearer to searchers. Avoid forcing awkward repetitions just to match a keyword exactly."
	    },
	    {
	      "question": "How long should a meta description be?",
	      "answer": "There is no guaranteed pixel or character length because search snippets vary by device and query. Aim for a concise, useful description that communicates the page value without padding it."
	    },
	    {
	      "question": "Can meta descriptions improve rankings directly?",
	      "answer": "They are better treated as search-result copy than a guaranteed ranking lever. Their main value is helping searchers understand the page and decide whether it matches their intent."
	    },
	    {
	      "question": "Should every page have unique metadata?",
	      "answer": "Yes. Unique titles and descriptions make large sites easier to understand and reduce repetitive search-result copy, especially when pages target different tasks or topics."
	    }
	  ]
	},
	{
	  "slug": "open-graph-images-and-social-preview-guide",
	  "title": "Open Graph Images: How Social Link Previews Work",
	  "description": "Learn how Open Graph metadata controls social previews, why image dimensions matter, and how to create clearer shared links.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/open-graph-generator"
	  ],
	  "intro": "When a page is shared in a chat or social network, the preview card often comes from Open Graph metadata. The title, description, URL, and preview image give the receiving platform enough context to build a visual link preview. A strong preview makes a page easier to recognize, especially when the destination is shared without additional explanation.",
	  "sections": [
	    {
	      "heading": "What Open Graph Metadata Does",
	      "paragraphs": [
	        "Open Graph metadata communicates the preferred title, description, canonical URL, and image for a shared page. The receiving platform can use those fields to construct a preview card instead of guessing from arbitrary page content.",
	        "This does not replace ordinary HTML metadata. It adds a social-sharing layer that can be especially important for articles, product pages, tool pages, and landing pages."
	      ],
	      "toolRoutes": [
	        "/open-graph-generator"
	      ]
	    },
	    {
	      "heading": "Why the Preview Image Matters",
	      "paragraphs": [
	        "A small or poorly composed image can make an otherwise useful page look unfinished in a link preview. Strong contrast, clear text, and a simple focal point are often more effective than trying to fit an entire article into a tiny card.",
	        "Use one design system across related pages so shared links are recognizable as part of the same site. The image should support the page title rather than repeat every word in it."
	      ]
	    },
	    {
	      "heading": "Use the Canonical URL Consistently",
	      "paragraphs": [
	        "The shared URL should represent the actual page you want people to visit. Avoid allowing tracking parameters or temporary variants to become the preferred canonical value when they are not necessary.",
	        "Consistent URL handling helps both humans and crawlers understand which version is the main page. It also makes social previews easier to reason about when a page is shared from different locations."
	      ]
	    },
	    {
	      "heading": "Test the Preview After Publishing",
	      "paragraphs": [
	        "Do not assume the metadata is correct because the HTML file looks correct in your editor. Share the page through the platforms and preview tools that matter to your audience, then verify that the title, description, and image are actually being read as intended.",
	        "When changing an image, remember that external platforms may cache previews. A correct deployment may not immediately replace an older preview that was already fetched."
	      ],
	      "toolRoutes": [
	        "/open-graph-generator"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What is an Open Graph image?",
	      "answer": "It is the image specified in Open Graph metadata for a page. Social platforms can use it when building a preview card for a shared URL."
	    },
	    {
	      "question": "Does Open Graph metadata affect Google rankings?",
	      "answer": "Open Graph is primarily for social sharing rather than a direct Google ranking mechanism. It still improves how a page is presented when people share it across platforms."
	    },
	    {
	      "question": "Why is the wrong image showing in a social preview?",
	      "answer": "The platform may be reading a different metadata tag, falling back to another image, or serving a cached preview. Check the page source and the platform's preview cache behaviour."
	    },
	    {
	      "question": "Should every article have a unique social image?",
	      "answer": "Unique images can improve recognition and sharing, but a consistent visual system is more important than producing complicated artwork for every URL."
	    }
	  ]
	},
	{
	  "slug": "robots-txt-and-xml-sitemap-basics",
	  "title": "Robots.txt and XML Sitemaps: A Practical SEO Guide",
	  "description": "Understand how robots.txt and XML sitemaps differ, what each file is for, and how to avoid common crawling mistakes.",
	  "date": "2026-09-20",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": ["/robots-txt-generator", "/robots-txt-tester", "/sitemap-generator", "/xml-sitemap-validator"],
	  "intro": "Robots.txt and XML sitemaps are often discussed together, but they solve different problems. A sitemap helps crawlers discover URLs you want to expose, while robots.txt communicates crawl rules. Neither file is a magic indexing switch. A healthy technical SEO setup uses both files consistently with the site's actual architecture.",
	  "sections": [
	    {
	      "heading": "Robots.txt Controls Crawl Instructions",
	      "paragraphs": [
	        "A robots.txt file contains directives for crawlers about which paths they should or should not request. It can be useful for reducing unnecessary crawl activity on sections that are not valuable to search engines.",
	        "Do not assume that a robots.txt rule is the same as a secure access-control mechanism. Sensitive information should be protected by authentication or server-side access controls, not merely by asking crawlers not to visit it."
	      ],
	      "toolRoutes": ["/robots-txt-generator", "/robots-txt-tester"]
	    },
	    {
	      "heading": "A Sitemap Lists URLs You Want Discovered",
	      "paragraphs": [
	        "An XML sitemap provides a structured list of URLs that a search engine may use for discovery and scheduling. It is particularly useful on larger sites where important pages may not be easy to discover through the site's internal navigation alone.",
	        "Only include URLs that are canonical, useful, and meant to be publicly accessible. Filling a sitemap with duplicate, redirected, or low-value variants makes the file less useful."
	      ]
	    },
	    {
	      "heading": "Keep the Two Files Consistent",
	      "paragraphs": [
	        "A common architecture mistake is generating a sitemap full of URLs that are blocked, redirected, or canonicalized elsewhere. Another is blocking an entire directory that contains pages the site is actively trying to surface.",
	        "Treat robots.txt and the sitemap as outputs of the same URL strategy. The site's canonical rules, internal links, and crawl directives should tell one coherent story."
	      ]
	    },
	    {
	      "heading": "Review the Files After Site Changes",
	      "paragraphs": [
	        "Whenever your route structure changes, review both files. Pagination, migration work, archive routes, and generated landing pages can all introduce new URLs that need deliberate inclusion or exclusion. The robots.txt Tester shows whether a rule blocks one address, and the XML Sitemap Validator checks the structure, scope and size of the sitemap.",
	        "Use a search console or crawl-testing workflow to catch unexpected indexing and discovery problems. A generated file is only useful when it matches the site's real architecture."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Does robots.txt prevent indexing?",
	      "answer": "Not reliably. Robots.txt primarily controls crawling. A URL can sometimes be known through other signals, so sensitive pages should use proper access controls and appropriate indexing directives."
	    },
	    {
	      "question": "Should every website have an XML sitemap?",
	      "answer": "Many sites benefit from one, especially as the number of public URLs grows. The value depends on the site's structure, internal linking, and crawlability."
	    },
	    {
	      "question": "Should blocked pages appear in a sitemap?",
	      "answer": "Generally no. A sitemap should focus on canonical URLs that are intended to be discovered and crawled."
	    },
	    {
	      "question": "Can a sitemap contain thousands of URLs?",
	      "answer": "Large sites commonly generate sitemaps programmatically and may split them into multiple sitemap files when necessary. The key is to keep the generated URLs accurate and useful."
	    }
	  ]
	},
	{
	  "slug": "optimize-images-for-website-speed",
	  "title": "How to Optimize Images for Website Speed",
	  "description": "A practical image-performance workflow covering dimensions, compression, formats, responsive images, and sensible delivery choices.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/image-compressor",
	    "/webp-to-jpg"
	  ],
	  "intro": "Images often account for a large share of the bytes a page downloads. The solution is not simply to compress every image until it looks bad. Good image optimization combines the right dimensions, the right format, sensible quality settings, and a delivery strategy that avoids downloading a huge asset when a smaller one would work.",
	  "sections": [
	    {
	      "heading": "Resize to the Largest Displayed Size",
	      "paragraphs": [
	        "Start with the page layout. If an image will never appear wider than 1200 pixels, there is little reason to deliver a 5000-pixel original to every visitor. Unnecessary pixels increase transfer size and decoding cost.",
	        "Generate derivatives for different layout contexts when needed. A hero image, card thumbnail, and profile avatar rarely need the same dimensions."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    },
	    {
	      "heading": "Compress Without Chasing a Magic Number",
	      "paragraphs": [
	        "Compression quality should be judged at the size people actually see. A file can look terrible at extreme zoom while looking perfectly acceptable in its final 640-pixel card, or the opposite can happen with text-heavy graphics.",
	        "Compare source and output side by side and inspect fine detail, gradients, and text. Keeping the original source separate makes future optimization easier."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    },
	    {
	      "heading": "Choose a Format Based on the Content",
	      "paragraphs": [
	        "Photographs often suit lossy formats, while graphics with transparency and sharp flat shapes may benefit from lossless or different image formats. WebP can be efficient for many web use cases, while JPG remains widely compatible.",
	        "Do not convert every asset automatically. The goal is the best balance for that particular image and delivery context."
	      ],
	      "toolRoutes": [
	        "/webp-to-jpg"
	      ]
	    },
	    {
	      "heading": "Think About the Page, Not Just the File",
	      "paragraphs": [
	        "Ten 150KB images can still be heavy if a page loads all ten above the fold. Image dimensions, loading behaviour, and the total number of assets all affect the final page experience.",
	        "Review real pages on mobile as well as desktop. Optimization is successful when the page feels fast while the visuals remain useful, not simply when every individual image wins a compression contest."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What is the best image size for a website?",
	      "answer": "There is no universal number. Match the image dimensions to the largest context in which it will be displayed, then compress the resulting file appropriately."
	    },
	    {
	      "question": "Is WebP always better than JPG?",
	      "answer": "Not in every workflow. WebP can be efficient, but compatibility, image content, existing tooling, and delivery requirements still matter."
	    },
	    {
	      "question": "Should I compress images before uploading them to a CMS?",
	      "answer": "Usually yes when you control the source. Uploading already optimized derivatives can reduce unnecessary processing and storage, while keeping the original archive separately."
	    },
	    {
	      "question": "Can image optimization improve SEO?",
	      "answer": "Faster pages can improve user experience and performance metrics that matter to modern sites. Image optimization should be treated as one part of broader technical and content quality work."
	    }
	  ]
	},
	{
	  "slug": "markdown-to-pdf-for-notes-and-documentation",
	  "title": "How to Convert Markdown to PDF for Notes and Documentation",
	  "description": "Create clean PDFs from Markdown for technical notes, project documentation, study guides, and printable reference sheets.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/markdown-to-pdf",
	    "/markdown-to-html"
	  ],
	  "intro": "Markdown is popular because it keeps writing and structure simple, but sometimes the final audience needs a printable or shareable PDF. Converting Markdown to PDF gives you a bridge between developer-friendly source files and polished documents. The quality of the result depends on how well you structure the Markdown before export.",
	  "sections": [
	    {
	      "heading": "Why Markdown Works Well for Structured Notes",
	      "paragraphs": [
	        "Headings, lists, links, code blocks, tables, and emphasis can all be represented in plain text without requiring a heavy editor. That makes Markdown convenient for study notes, documentation, meeting records, and project guides.",
	        "A good Markdown source also gives you a reusable master document. You can create HTML, PDF, or other derivatives later without rewriting the content."
	      ],
	      "toolRoutes": [
	        "/markdown-to-pdf"
	      ]
	    },
	    {
	      "heading": "Structure the Source Before Export",
	      "paragraphs": [
	        "Use one clear H1, logical H2 sections, short paragraphs, and consistent list formatting. Code blocks should be clearly marked, and long tables should be used only when they remain readable in the final page layout.",
	        "Think about the PDF while writing. A paragraph that looks fine on a web page may become awkward when printed across multiple pages, so long sections should have useful subheadings and sensible breaks."
	      ]
	    },
	    {
	      "heading": "Use HTML Output for Web Publishing",
	      "paragraphs": [
	        "Markdown is also a convenient source for HTML because the same semantic structure can be reused on a website. This keeps the content consistent while allowing the web and PDF versions to have different presentation styles.",
	        "If you publish both, treat the Markdown source as the canonical content and generate the derivatives as needed. This reduces drift between a PDF guide and its web page."
	      ],
	      "toolRoutes": [
	        "/markdown-to-html"
	      ]
	    },
	    {
	      "heading": "Review the PDF Like a Real Document",
	      "paragraphs": [
	        "After conversion, check page breaks, code blocks, tables, links, headings, and whitespace. A technically successful export can still need small content changes to look good when printed.",
	        "If the resulting PDF is large because of embedded assets, compress the final file only after you have confirmed the document layout is correct."
	      ],
	      "toolRoutes": [
	        "/markdown-to-pdf",
	        "/pdf-compressor"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Can Markdown be turned into a PDF?",
	      "answer": "Yes. Markdown can be rendered into a styled document and exported as PDF. The quality of the result depends on the Markdown structure and the renderer's page layout."
	    },
	    {
	      "question": "Is Markdown good for technical documentation?",
	      "answer": "Yes. Its simple syntax works well for headings, lists, code blocks, tables, links, and version-controlled documents."
	    },
	    {
	      "question": "Why does my table look bad in the PDF?",
	      "answer": "Wide tables often exceed the printable content area. Simplifying the table, splitting it into sections, or using shorter column text can improve the final layout."
	    },
	    {
	      "question": "Should I compress a generated documentation PDF?",
	      "answer": "Only when the file is larger than necessary for its use. If you do compress it, inspect code snippets, diagrams, and screenshots afterward."
	    }
	  ]
	},
	{
	  "slug": "clean-duplicate-lines-from-text-data",
	  "title": "How to Remove Duplicate Lines From Text and Data",
	  "description": "Clean lists, exports, tags, email addresses, and copied datasets by removing duplicate lines while preserving useful ordering.",
	  "date": "2026-09-20",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/remove-duplicate-lines"
	  ],
	  "intro": "Duplicate rows are easy to create when you combine exports, copy lists from multiple sources, or repeatedly append data. Manually deleting repeated lines is slow and error-prone. A line-based deduplication workflow can clean the list quickly, provided you decide what counts as the same value before removing anything.",
	  "sections": [
	    {
	      "heading": "Where Duplicate Lines Come From",
	      "paragraphs": [
	        "Duplicates often appear after merging CSV exports, collecting URLs, combining keyword lists, or copying data from several documents. The same line may occur many times even though the underlying dataset has only one meaningful record.",
	        "Before deduplicating, decide whether ordering matters. In some workflows the first occurrence should remain in its original position; in others you may want to sort the cleaned list afterward."
	      ],
	      "toolRoutes": [
	        "/remove-duplicate-lines"
	      ]
	    },
	    {
	      "heading": "Exact Duplicate Versus Meaningfully Duplicate",
	      "paragraphs": [
	        "Line-based tools compare the actual text. In Remove Duplicate Lines the Case sensitive switch is on at first, so `Example.com` and `example.com` count as two different lines. Turn it off if your list should treat them as one.",
	        "Whitespace creates a similar issue. A line with an accidental trailing space can look identical to a human while remaining technically different. The tool therefore trims spaces at both ends unless you switch that off. Spaces inside a line still count."
	      ]
	    },
	    {
	      "heading": "Preserve the Original Before Cleaning",
	      "paragraphs": [
	        "Always keep the source data until you have verified the cleaned output. A deduplication step is destructive when you no longer have the duplicate rows available for reference.",
	        "For important datasets, record the rule you used. Another person should be able to understand whether duplicates were removed case-sensitively, after trimming whitespace, or using another normalization strategy."
	      ]
	    },
	    {
	      "heading": "Use Deduplication as a Preprocessing Step",
	      "paragraphs": [
	        "Clean text is easier to analyze, compare, import, and review. Removing repeated lines before a later processing stage can reduce noise in keyword lists, content inventories, and manually collected records.",
	        "The important part is not the button click itself but the definition of a valid unique value. If your application needs semantic deduplication, you may need a richer normalization process than exact line matching."
	      ],
	      "toolRoutes": [
	        "/remove-duplicate-lines"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Does removing duplicate lines keep the first copy?",
	      "answer": "Remove Duplicate Lines does: the first copy stays where it is and later copies go. You can also list only the lines that repeat, or only those that appear once. Other tools may behave differently, so check the result when order matters."
	    },
	    {
	      "question": "Why are two visually identical lines not considered duplicates?",
	      "answer": "Hidden whitespace, capitalization, Unicode characters, or other formatting differences may make the strings different even when they look similar in a basic text editor."
	    },
	    {
	      "question": "Can I deduplicate a list of URLs?",
	      "answer": "Yes for exact string duplicates. If you need to treat tracking parameters, host casing, or trailing slashes as equivalent, normalize the URLs before deduplication."
	    },
	    {
	      "question": "Should I sort the data after removing duplicates?",
	      "answer": "Only if sorting helps the next workflow. If original order carries meaning, preserve it and document that choice."
	    }
	  ]
	},
	{
	  "slug": "resume-ats-score-and-keyword-matching-guide",
	  "title": "How ATS Resume Scoring and Keyword Matching Works",
	  "description": "Understand ATS parsing, keywords, headings, formatting, and practical resume checks before submitting an application.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/resume-ats-score-checker"
	  ],
	  "intro": "Applicant tracking systems can make resumes easier for recruiters to organize, but they also create formatting and keyword constraints that candidates need to understand. An ATS-friendly resume is not about stuffing a job description into a document. It is about making your experience easy to parse, clearly structured, and relevant to the role.",
	  "sections": [
	    {
	      "heading": "What an ATS Usually Needs to Parse",
	      "paragraphs": [
	        "Resume systems typically extract text, headings, contact information, skills, dates, education, and employment history. Complicated layouts can make that extraction less predictable, especially when important text is embedded inside unusual graphics or multiple reading columns.",
	        "A clean hierarchy helps both software and people. Standard section names such as Experience, Education, Skills, and Projects make your information easier to locate."
	      ],
	      "toolRoutes": [
	        "/resume-ats-score-checker"
	      ]
	    },
	    {
	      "heading": "Keywords Should Describe Real Experience",
	      "paragraphs": [
	        "If a role asks for Python, SQL, or React and you have genuinely used those technologies, naming them clearly helps recruiters and matching systems understand your background. The keyword should live near the evidence that supports it.",
	        "Avoid copying a long block of unrelated keywords into a resume. A list without context can make the document less credible and does not replace demonstrated experience."
	      ],
	      "toolRoutes": [
	        "/resume-ats-score-checker"
	      ]
	    },
	    {
	      "heading": "Formatting Problems Can Hide Good Experience",
	      "paragraphs": [
	        "Decorative columns, icons that replace plain text, unusual section names, and heavy graphics can make the document harder to parse. The same content can become more machine-readable simply by returning to a straightforward text-first structure.",
	        "Before submitting, convert the resume to a format accepted by the employer and open the exported copy. If the text is selectable and the headings remain clear, you have a better chance of preserving the structure you intended."
	      ]
	    },
	    {
	      "heading": "Treat an ATS Check as a Review, Not a Score to Game",
	      "paragraphs": [
	        "A score or keyword match is only one signal. Your actual experience, clarity, role fit, and writing still matter. Use automated feedback to identify obvious gaps, then edit the resume for a human reader.",
	        "Keep a clean master resume and make targeted copies for different job descriptions. That lets you improve relevance without turning the document into a generic keyword list."
	      ],
	      "toolRoutes": [
	        "/resume-ats-score-checker"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What makes a resume ATS-friendly?",
	      "answer": "Clear headings, readable text, conventional structure, relevant keywords, and straightforward formatting generally make resumes easier for automated parsing systems to interpret."
	    },
	    {
	      "question": "Should I include every keyword from the job description?",
	      "answer": "No. Use terms that accurately describe your real experience. The strongest resume connects relevant skills to projects, responsibilities, and outcomes."
	    },
	    {
	      "question": "Are tables bad for ATS resumes?",
	      "answer": "Complex tables and multi-column layouts can create parsing problems in some systems. A simpler text structure is generally easier to extract and review."
	    },
	    {
	      "question": "Can an ATS score guarantee an interview?",
	      "answer": "No. Automated scores are only one review signal. Recruiters still evaluate experience, relevance, communication, and other factors."
	    }
	  ]
	},
	{
	  "slug": "pdf-workflow-for-student-assignments",
	  "title": "A Better PDF Workflow for Student Assignments and Projects",
	  "description": "Turn notes, screenshots, scans, and project files into organized PDFs without losing readability or missing required pages.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/image-to-pdf",
	    "/pdf-merger",
	    "/pdf-compressor"
	  ],
	  "intro": "Student submissions often start with mixed material: handwritten notes, screenshots, lab pages, diagrams, reports, and scanned signatures. The easiest way to avoid last-minute problems is to treat the PDF as the final packaging step rather than something you create at the very end. A repeatable workflow helps you assemble the document, verify the page order, and keep the final file within the required size.",
	  "sections": [
	    {
	      "heading": "Start With a Clean Source Folder",
	      "paragraphs": [
	        "Keep the report, screenshots, scans, and supporting files in one project folder. Use clear filenames and separate the source material from the submission copy so you do not accidentally overwrite something you still need to edit.",
	        "Before creating the final document, delete obvious duplicates and check that every required section is present. A clean source set makes later PDF work much faster."
	      ]
	    },
	    {
	      "heading": "Turn Images and Scans Into Pages",
	      "paragraphs": [
	        "Photographs of handwritten work or physical diagrams can be converted into a PDF when the submission requires one document. Crop obvious background clutter and make sure the important content is centered and readable.",
	        "If the assignment contains both typed pages and image pages, keep the structure consistent. Mixed page styles are fine when they are intentional, but random orientations and oversized images make the document harder to review."
	      ],
	      "toolRoutes": [
	        "/image-to-pdf"
	      ]
	    },
	    {
	      "heading": "Merge the Final Sections in Order",
	      "paragraphs": [
	        "Create the report sections as separate documents if that makes editing easier, then merge them in the final sequence: cover page, instructions, report, figures, references, and appendices, for example.",
	        "Do a page-by-page pass after merging. Check headings, page numbers, image orientation, and the first and last page of every major section."
	      ],
	      "toolRoutes": [
	        "/pdf-merger"
	      ]
	    },
	    {
	      "heading": "Check the Upload Limit at the End",
	      "paragraphs": [
	        "Once the final package is complete, compare the file size with the submission portal. Compress only after merging because the combined PDF is the actual upload file.",
	        "Keep the larger original project archive separately. The compressed PDF is a delivery copy and may not be ideal for future edits or high-quality printing."
	      ],
	      "toolRoutes": [
	        "/pdf-compressor"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Should I merge my assignment before compressing it?",
	      "answer": "Yes. Finish the document structure first, merge the required sections, and then compress the final PDF if the portal has a file-size limit."
	    },
	    {
	      "question": "How do I include handwritten pages?",
	      "answer": "Capture them clearly with even lighting, crop out unrelated background, convert the images to PDF, and place them in the appropriate section of the final document."
	    },
	    {
	      "question": "Why is my assignment PDF so large?",
	      "answer": "Screenshots and phone photos are usually the main cause. Resize oversized images and compress the finished PDF after the final merge."
	    },
	    {
	      "question": "Should I keep the source images after submission?",
	      "answer": "Yes. Keeping the source files makes it much easier to create revised versions, respond to feedback, or reuse figures in a later project."
	    }
	  ]
	},
	{
	  "slug": "clean-and-convert-documents-for-online-applications",
	  "title": "How to Prepare Documents for Online Applications",
	  "description": "A practical checklist for photos, signatures, PDFs, filenames, file sizes, and final verification before submitting digital forms.",
	  "date": "2026-09-20",
	  "dateModified": "2026-11-12",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/image-compressor",
	    "/pdf-compressor",
	    "/image-to-pdf"
	  ],
	  "intro": "Online applications often fail for reasons that have nothing to do with the applicant's eligibility: the photograph is the wrong size, a PDF exceeds the maximum limit, a signature has the wrong format, or a filename contains an unexpected extension. A structured preparation workflow reduces those errors and gives you time to inspect the final files before the submission deadline.",
	  "sections": [
	    {
	      "heading": "Create Master Files First",
	      "paragraphs": [
	        "Keep the original photograph, signature scan, identity documents, and source PDFs in a dedicated folder. These are your master files. Do not repeatedly overwrite them with form-specific versions.",
	        "When a portal needs a special size or format, create a new derivative with a clear name that tells you exactly what it is for. This is much safer than saving everything as final.jpg and replacing it several times."
	      ]
	    },
	    {
	      "heading": "Match Each Upload Requirement Exactly",
	      "paragraphs": [
	        "Read the current application instructions for every file: dimensions, file format, maximum size, and whether the portal expects a photograph, signature, or document. Requirements that look similar can still differ between organizations and application cycles.",
	        "Do not rely on a generic preset just because another form accepted it. The current portal or notification is the authority for its own upload rules."
	      ],
	      "toolRoutes": [
	        "/image-compressor",
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "Convert Images and Documents Only When Needed",
	      "paragraphs": [
	        "If a portal accepts only PDF, turn image scans into a clean PDF and then inspect the result. If it accepts JPG, keep a dedicated image copy rather than converting back and forth between formats without a reason.",
	        "Format conversion should solve a requirement, not become an automatic step in every workflow. Every extra conversion is another opportunity to change dimensions or quality."
	      ],
	      "toolRoutes": [
	        "/image-to-pdf"
	      ]
	    },
	    {
	      "heading": "Perform a Submission-Day Checklist",
	      "paragraphs": [
	        "Before clicking submit, verify the filename, extension, dimensions, file size, visual quality, and the file you actually selected in the browser. If possible, open the saved output one final time.",
	        "Prepare these files before the final day. Leaving image resizing and PDF compression until the last few minutes is when avoidable technical mistakes become expensive."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Should I use the same photo file for every application?",
	      "answer": "Use the same original master photo when appropriate, but create separate application-specific derivatives if the required dimensions, format, or file-size limits differ."
	    },
	    {
	      "question": "Why does a portal reject a file that opens normally?",
	      "answer": "Upload systems validate more than whether the file opens. They may enforce dimensions, extension, file-size thresholds, or other format rules."
	    },
	    {
	      "question": "How can I avoid confusing multiple versions of a file?",
	      "answer": "Use descriptive filenames such as application-photo-100kb.jpg or application-documents.pdf and keep master files in a separate folder from submission copies."
	    },
	    {
	      "question": "Should I compress everything before uploading?",
	      "answer": "Only when needed. Compressing documents and photos that already meet the portal requirements can reduce quality without providing a benefit."
	    }
	  ]
	},
	{
	  "slug": "privacy-first-online-file-workflows",
	  "title": "Privacy-First Online File Workflows: What to Check",
	  "description": "Learn how to evaluate browser tools for sensitive files, what local processing means, and which privacy questions to ask before uploading data.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/remove-image-metadata",
	    "/image-compressor",
	    "/pdf-compressor"
	  ],
	  "intro": "Not every online file task should be treated the same way. Compressing a public image is low risk for many people, while resizing an identity document or cleaning a private photo deserves more attention. The important question is not simply whether a tool is called online. It is where the data is processed, what is transmitted, and whether the workflow leaves a copy behind.",
	  "sections": [
	    {
	      "heading": "Ask Where the File Is Processed",
	      "paragraphs": [
	        "A browser-based tool can process data locally in the browser, or it can upload the file to a server for processing. Those models have different privacy implications. Read the product's privacy and processing explanation instead of assuming one model from the interface alone.",
	        "Local processing can be attractive when you are handling sensitive material because the source file does not need to be sent to a remote processing endpoint. But you should still understand what the page loads and what external services it contacts."
	      ],
	      "toolRoutes": [
	        "/image-compressor",
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "Separate File Content From Metadata",
	      "paragraphs": [
	        "Even when the visible image is safe to share, the file can contain metadata such as device information or location. Removing EXIF from a sharing copy can therefore be useful for privacy-sensitive images.",
	        "Remember that metadata cleanup does not remove content visible in the picture. Review documents, addresses, screens, and reflections separately."
	      ],
	      "toolRoutes": [
	        "/remove-image-metadata"
	      ]
	    },
	    {
	      "heading": "Use Copies for Sensitive Transformations",
	      "paragraphs": [
	        "Keep the original file in your private archive and perform online transformations on a duplicate. That way the source remains available if the output needs a different size, quality level, or format later.",
	        "This simple rule also reduces accidental data loss. A processing step should create a derivative, not silently replace the only copy you own."
	      ]
	    },
	    {
	      "heading": "What a Good Privacy Checklist Looks Like",
	      "paragraphs": [
	        "Before using a tool, check where processing happens, what data leaves the browser, whether files are stored, whether third-party services are involved, and whether you can delete or discard the output when you are finished.",
	        "For particularly sensitive information, consider whether an offline workflow is more appropriate. Convenience and privacy are both useful, but the right trade-off depends on the data and the consequences of disclosure."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Does browser-based processing guarantee privacy?",
	      "answer": "No. You still need to understand what the page itself loads and what external requests it makes. Local file processing can reduce file transmission, but privacy depends on the complete workflow."
	    },
	    {
	      "question": "Should I upload identity documents to any online compressor?",
	      "answer": "Check the provider's processing and privacy model first. For highly sensitive files, prefer workflows that keep the document local when practical and avoid unnecessary third-party uploads."
	    },
	    {
	      "question": "What is the difference between content privacy and metadata privacy?",
	      "answer": "Content privacy concerns the visible and readable document or image itself. Metadata privacy concerns hidden file information such as capture time, device data, or location fields."
	    },
	    {
	      "question": "Why should I keep an original copy?",
	      "answer": "Original files preserve quality and metadata that may be useful later. A derivative created for an online workflow should not become the only source unless you intentionally choose that."
	    }
	  ]
	},
	{
	  "slug": "reduce-pdf-file-size-for-email",
	  "title": "How to Compress a PDF for Email Without Losing Quality",
	  "description": "Why PDFs grow too big for email, how attachment limits really work, and how to shrink scans and image-heavy files while keeping every page readable.",
	  "date": "2026-09-20",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/pdf-compressor",
	    "/pdf-splitter",
	    "/remove-pages-from-pdf"
	  ],
	  "intro": "A PDF that opens instantly on your laptop can still bounce back from an email server. The fix is rarely 'compress everything as hard as possible'. It is working out why the file is heavy, choosing the right reduction for that cause, and checking the result before you press send. This guide walks through that process with real numbers, and is candid about what browser-based compression can and cannot do.",
	  "sections": [
	    {
	      "heading": "Know the limit you are aiming for",
	      "paragraphs": [
	        "Gmail, Yahoo Mail and Outlook.com each accept up to 25 MB of attachments per message. Gmail turns anything larger into a Google Drive link instead of attaching it. Company mail servers set their own caps, and some are well below those consumer figures, so if you are writing to a business, a university or a government office, assume a smaller limit unless you know otherwise.",
	        "There is also a hidden overhead. Email carries attachments as base64 text, which makes them roughly a third larger in transit than they are on disk. A 19 MB PDF can therefore arrive as a message of about 25 MB. In practice, aim for a file comfortably under the stated limit: 15 MB for a 25 MB cap, and under 7 MB if you suspect a 10 MB corporate limit.",
	        "If the recipient will open the file on a phone over mobile data, smaller is kinder even when the limit allows more. A 2 MB report downloads in seconds; a 20 MB one may not finish on a weak connection."
	      ]
	    },
	    {
	      "heading": "Find out what is making the file large",
	      "paragraphs": [
	        "Text is cheap inside a PDF. Letters are stored as references to an embedded font, so a 40-page report typed in a word processor is often only a few hundred kilobytes. Pictures are expensive. A full A4 page scanned in colour at 300 DPI is 2480 x 3508 pixels, almost 8.7 million pixels per page, and even after JPEG compression a page like that can weigh a megabyte or more.",
	        "So before compressing, open the PDF and look. If most pages are scans or photographs, image data is the problem and re-encoding those images will help a lot. If the pages are typed text with a few small logos, the file is probably not large because of its pages at all; it may contain embedded attachments, many fonts, or one enormous image on a cover page.",
	        "A quick test is to check the file size per page. Divide the total size by the page count. Anything above about 300 KB per page usually means images are doing the damage."
	      ]
	    },
	    {
	      "heading": "How the SopKit PDF Compressor shrinks a file",
	      "paragraphs": [
	        "The PDF Compressor looks for the pictures stored in the file, gives them fewer pixels and saves them again as JPEG. Typed text, links and form fields are left alone, so the words can still be selected and searched. Everything happens in your browser tab, and the document is not uploaded.",
	        "Light (200 DPI): for printing. A scanned A4 page keeps about 1650 x 2340 pixels.",
	        "Medium (150 DPI): for e-mail and reading on a screen. A scanned A4 page keeps 1240 x 1754 pixels.",
	        "Strong (100 DPI): for tight upload limits. About 830 x 1170 pixels are left, and small print in a scan can become hard to read.",
	        "Under a size: the second tab. You type the largest size in KB, and the tool lowers the pictures step by step until the file fits. If that is not enough, the switch Turn pages into pictures if nothing else helps allows it to redraw whole pages.",
	        "To see what the levels do, we ran a color scan of four A4 pages at 300 DPI through all three. It went from 6.23 MB to 2.05 MB with Light, 1.08 MB with Medium and 0.5 MB with Strong. Your numbers will differ with the paper, the colors and the scanner. A file that was already compressed hardly shrinks a second time."
	      ],
	      "toolRoutes": [
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "A step-by-step workflow that protects quality",
	      "paragraphs": [
	        "Step 1: finish the document first. Merge the pages you need, put them in order and delete blank or duplicate scans. Compressing a draft and then editing it again wastes effort and can recompress already-compressed images.",
	        "Step 2: remove what the recipient does not need. Cutting a 30-page bundle down to the 8 pages that were requested is the only reduction that loses nothing. The Remove Pages tool or the PDF Splitter does this without re-encoding the remaining pages.",
	        "Step 3: run the compressor with Light (200 DPI) first if the recipient may print the file, or with Medium (150 DPI) if it will be read on a screen.",
	        "Step 4: only if the result is still too large, choose a stronger level, and always start from the original, not from the compressed copy. The tool shows the size before and after and how many pictures it made smaller.",
	        "Step 5: open the compressed copy and zoom to 200% on the hardest page: the one with the smallest text, a signature, a table of figures or a photo ID. If you can read it comfortably, so can the recipient."
	      ],
	      "toolRoutes": [
	        "/remove-pages-from-pdf",
	        "/pdf-splitter",
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "When whole pages become pictures",
	      "paragraphs": [
	        "The three levels never touch your text. Only the switch under Under a size can turn pages into pictures. The words can then no longer be selected, searched or read aloud by a screen reader, and links and form fields stop working. The tool tells you when it had to go that far.",
	        "That is fine for a scanned marksheet, a signed form or a set of receipts, which were pictures to begin with. It is a poor fit for a contract the recipient needs to search or a form they must fill in. For those, leave the switch off and remove pages or split the file instead.",
	        "A digital signature is the one thing no compression survives. The new copy looks the same, but a signature check on it fails, so send the signed original if the signature matters."
	      ]
	    },
	    {
	      "heading": "When to split or link instead of compressing",
	      "paragraphs": [
	        "If the document is long and every page matters, splitting it into two or three attachments sent in separate emails keeps full quality. Give the parts clear names such as application-part1-of-2.pdf so the recipient knows nothing is missing.",
	        "For very large files, such as a portfolio of high-resolution artwork or an architectural drawing set, email is the wrong channel. Upload the original to a cloud drive you control, share a view-only link, and use email for the message. The recipient gets full print quality and you avoid both limits and repeated compression."
	      ],
	      "toolRoutes": [
	        "/pdf-splitter"
	      ]
	    },
	    {
	      "heading": "A worked example",
	      "paragraphs": [
	        "Suppose you need to email a 14-page scanned application bundle, 31 MB in total, to an office whose limit you do not know. That is over 2 MB per page, which points straight at scan resolution.",
	        "First remove the two blank backs of single-sided pages, which leaves 12 pages and roughly 27 MB. If your scan shrinks like our test file, Light brings it to about 9 MB and Medium to between 4 and 5 MB. For an unknown limit, under 7 MB is the safer aim, so Medium is the level to try. Check the signature page at 200% zoom and send it.",
	        "Keep the 31 MB original. If the office later asks for a print-quality copy, you can send it through a shared link without having lost anything."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What size should a PDF be for email?",
	      "answer": "Stay comfortably below the provider's attachment limit because encoding adds about a third in transit. For the 25 MB of Gmail, Yahoo Mail or Outlook.com, aim for 15 MB or less; for unknown business servers, under 7 MB is safer."
	    },
	    {
	      "question": "Will compressing a PDF make the text blurry?",
	      "answer": "Typed text stays sharp at every level, because only pictures are made smaller. In a scan the text is part of the picture, so small print gets softer at each stronger level. Zoom to 200% on the page with the smallest print before sending."
	    },
	    {
	      "question": "Can I still search the PDF after compression?",
	      "answer": "Yes, as long as the original could be searched. The text layer stays unless you allowed the tool to turn pages into pictures. A scan has no text to search in the first place; an OCR tool can add it."
	    },
	    {
	      "question": "Why did my PDF not get smaller?",
	      "answer": "Typed documents hold little that can be made smaller, and pictures that were compressed before do not shrink much again. The tool tells you which of the two it found. Remove pages or split the file instead."
	    },
	    {
	      "question": "Is my document uploaded when I compress it?",
	      "answer": "No. The PDF is opened and rebuilt inside your browser, and the finished file is saved straight to your device."
	    }
	  ]
	},
	{
	  "slug": "image-file-formats-explained-for-beginners",
	  "title": "JPG vs PNG vs WebP: Which Image Format to Use",
	  "description": "What JPG, PNG and WebP each do well, how transparency and compression differ, which format to pick for websites, forms and print, and how to convert safely.",
	  "date": "2026-09-20",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 6,
	  "featuredToolRoutes": [
	    "/image-converter",
	    "/image-compressor",
	    "/jpg-to-png",
	    "/webp-to-jpg"
	  ],
	  "intro": "JPG, PNG and WebP are not interchangeable file extensions. Each stores pictures in a different way, and choosing the wrong one can make a file five times larger than it needs to be, ruin a transparent logo, or get an upload rejected. This guide explains the practical differences, gives a quick rule for each common job, and shows how to convert between formats without losing more quality than necessary.",
	  "sections": [
	    {
	      "heading": "The short answer",
	      "paragraphs": [
	        "Photos for forms and email: JPG, because every portal and device accepts it.",
	        "Photos and graphics for a website: WebP, because it is usually smaller than JPG or PNG at the same visual quality and every current major browser displays it.",
	        "Logos, icons, screenshots and anything that needs a transparent background or perfectly sharp text: PNG, or lossless WebP if the destination supports it.",
	        "Master copies you will edit again: keep the original camera file or a PNG, and create JPG or WebP copies from it as needed."
	      ]
	    },
	    {
	      "heading": "How JPG works, and where it fails",
	      "paragraphs": [
	        "JPG, also written JPEG, uses lossy compression. It divides the image into small blocks and throws away fine detail the eye is unlikely to notice in natural scenes. The quality setting controls how much is discarded: at 90% most photos look unchanged, while at 40% you start seeing blocky patches in skies and smudged edges.",
	        "That approach suits photographs and suits them well. It fails on sharp, flat graphics. Text, line art and screenshots develop a halo of speckles around every edge because those hard transitions are exactly the detail JPG discards.",
	        "JPG also has no transparency. When a transparent image is saved as JPG, the transparent areas have to be filled with a colour. The SopKit Image Converter fills them with white, or with another color you pick, so you do not get black boxes behind logos.",
	        "Every time a JPG is edited and saved again, it is compressed again and loses a little more. Edit from the original, not from a JPG that has already been saved several times."
	      ]
	    },
	    {
	      "heading": "How PNG works, and why it can be huge",
	      "paragraphs": [
	        "PNG is lossless. Every pixel comes back exactly as it was saved, and it supports a full alpha channel, so edges of a logo can fade smoothly into any background. That makes it the right choice for interface graphics, diagrams, screenshots and images you will keep editing.",
	        "The cost is size on photographs. A photo has millions of slightly different pixel values, which lossless compression cannot shorten much. A phone photo saved as PNG can easily be several times the size of the same photo as a good-quality JPG.",
	        "Converting a JPG to PNG does not restore anything the JPG already discarded. It only stops further loss, usually while making the file bigger. Do it when you need transparency or a lossless working copy, not to improve quality."
	      ],
	      "toolRoutes": [
	        "/jpg-to-png"
	      ]
	    },
	    {
	      "heading": "Where WebP fits",
	      "paragraphs": [
	        "WebP, developed by Google, can work in either a lossy or a lossless mode, and supports transparency in both. Google's own published comparisons report lossy WebP files about 25 to 34 percent smaller than JPG at equivalent quality, and lossless WebP about 26 percent smaller than PNG. Real savings vary with the picture, but WebP is rarely larger.",
	        "Every current version of Chrome, Edge, Firefox and Safari displays WebP, so for a website it is a sensible default. The catch is everywhere else. Many government and job portals, older photo editors and some print services still accept only JPG or PNG. If you receive a WebP image and need to upload it to one of those, convert it to JPG first."
	      ],
	      "toolRoutes": [
	        "/webp-to-jpg"
	      ]
	    },
	    {
	      "heading": "How to convert between formats",
	      "paragraphs": [
	        "The SopKit Image Converter reads JPG, PNG, WebP, HEIC, AVIF, TIFF, SVG, GIF and four more formats, and saves JPG, PNG, WebP or BMP. You can add a mixed batch, and every file comes out in the format you choose. The files are processed on your device rather than uploaded.",
	        "For JPG and WebP a quality slider sets the compression. It starts at 90 for JPG and at 80 for WebP. PNG and BMP have no quality setting, because they lose nothing.",
	        "BMP is the largest of the four, because it is not compressed. A photo that took 1.56 MB as JPG came out at 15.50 MB as BMP. Choose it only if a machine or an old program asks for it.",
	        "A converted picture also loses camera data such as the GPS location and the camera model, because the new file is built from the pixels. That is usually welcome before sharing a photo publicly. If you want to keep the data, there is a switch for it. A JPG that stays a JPG is copied unchanged by default, so its data remains."
	      ],
	      "toolRoutes": [
	        "/image-converter"
	      ]
	    },
	    {
	      "heading": "Converting and compressing to a size limit",
	      "paragraphs": [
	        "Choosing the format is often step one of two. If a form says 'JPG under 200 KB', convert to JPG first if needed, then compress. In the Image Compressor, the tab Under a KB limit lowers the quality until the file fits, and then the number of pixels if you allow it. The list says when pixels were removed.",
	        "A practical order for website images is: resize to the largest size the page actually displays, convert to WebP, then compress with the quality slider around 75 to 85 percent while watching the preview. Resizing first matters most; a 4000-pixel photo shown in an 800-pixel column wastes far more bytes than any format choice."
	      ],
	      "toolRoutes": [
	        "/image-compressor",
	        "/image-resizer"
	      ]
	    },
	    {
	      "heading": "A few common situations",
	      "paragraphs": [
	        "A product photo for an online shop listing: WebP if the platform accepts it, otherwise JPG at about 85 percent.",
	        "A company logo for slides and documents: PNG with a transparent background, kept at a generous size so it stays sharp when scaled.",
	        "A screenshot for a bug report: PNG, so the text stays crisp.",
	        "A WhatsApp-forwarded WebP sticker or image that a form will not accept: convert to JPG with the converter.",
	        "A scanned document page: JPG for email, or combine pages into a PDF for formal submission."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Is PNG better quality than JPG?",
	      "answer": "PNG is lossless, so it never adds compression artefacts. For photos, a high-quality JPG usually looks the same at a fraction of the size. For text, logos and screenshots, PNG is clearly better."
	    },
	    {
	      "question": "Should I convert all my website images to WebP?",
	      "answer": "For images served on a modern website, usually yes, because WebP is typically smaller at the same quality and all current major browsers support it. Keep JPG or PNG copies for places that do not accept WebP."
	    },
	    {
	      "question": "Why is my image black behind the logo after converting to JPG?",
	      "answer": "JPG cannot store transparency, so transparent areas must be filled. The SopKit converter fills them with white unless you pick another color. If you need the transparency, save as PNG or WebP instead."
	    },
	    {
	      "question": "Does converting JPG to PNG improve quality?",
	      "answer": "No. It preserves the image as it is now, including any JPG artefacts, and usually makes the file larger. Convert only when you need transparency or a lossless working copy."
	    },
	    {
	      "question": "Are my images uploaded when I convert them?",
	      "answer": "No. The browser on your device converts them and saves the new files directly."
	    }
	  ]
	},
	{
	  "slug": "pdf-compression-quality-vs-file-size",
	  "title": "PDF Compression: How to Balance Quality and File Size",
	  "description": "Learn the trade-offs between PDF quality, scan resolution, image data, readability, and upload limits.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/pdf-compressor"
	  ],
	  "intro": "PDF compression is a balancing act. The smallest possible document is rarely the best document, and the highest-quality PDF may be unnecessarily large for an email or upload form. The right goal is a document that is as small as needed while preserving the content and details required by the person receiving it.",
	  "sections": [
	    {
	      "heading": "What Compression Actually Changes",
	      "paragraphs": [
	        "PDFs can contain images, fonts, vectors, metadata, and other resources. Compression may reduce image resolution, change image encoding, remove redundant data, or optimize how resources are stored.",
	        "The impact depends on the PDF. A text-heavy document can sometimes shrink a lot without visible change, while an image-heavy scan has a much clearer quality trade-off."
	      ],
	      "toolRoutes": [
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "Choose Quality Based on the Document",
	      "paragraphs": [
	        "A marketing brochure may need detailed photographs, while a simple form only needs crisp text and legible signatures. Your compression target should reflect that purpose.",
	        "Think about the recipient's viewing environment too. A PDF intended for a printed archive has different requirements from a form that will only be read on a laptop screen."
	      ]
	    },
	    {
	      "heading": "Inspect the Difficult Pages",
	      "paragraphs": [
	        "Do not judge only the cover page. The smallest text, embedded diagrams, grayscale scans, and handwritten signatures are often the first areas to reveal a problem.",
	        "Open the result at normal viewing size and, when appropriate, print a sample page. If the document is readable in the environment where it will actually be used, the compression level is much easier to defend."
	      ]
	    },
	    {
	      "heading": "Keep Multiple Delivery Versions When Needed",
	      "paragraphs": [
	        "There is no rule that says one PDF must serve every purpose. A high-quality master, an email-friendly copy, and a portal-specific upload copy can all originate from the same source.",
	        "This approach protects the master while letting you optimize for different technical constraints without repeatedly damaging the same file."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What is a good PDF compression level?",
	      "answer": "There is no universal level. Use the lightest compression that meets the destination's size requirements while preserving the details the recipient needs."
	    },
	    {
	      "question": "Does PDF compression always reduce quality?",
	      "answer": "Not visibly. Some PDFs can shrink through structural optimization without obvious visual changes, while image-heavy files usually have clearer quality trade-offs."
	    },
	    {
	      "question": "Should I compress the original PDF?",
	      "answer": "Keep an untouched original when it may be needed for future editing, printing, or archival purposes. Create compressed delivery copies from that source."
	    },
	    {
	      "question": "Why does one PDF compress more than another?",
	      "answer": "The result depends on the source's images, fonts, page structure, and how efficiently the PDF was originally generated."
	    }
	  ]
	},
	{
	  "slug": "secure-document-sharing-checklist",
	  "title": "Secure Document Sharing: A Practical File Checklist",
	  "description": "A non-technical checklist for preparing PDFs and images before sending sensitive documents online: metadata, size, and page checks.",
	  "date": "2026-09-20",
	  "dateModified": "2026-11-12",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/remove-image-metadata",
	    "/pdf-compressor",
	    "/pdf-metadata-editor"
	  ],
	  "intro": "Sharing a document is more than attaching a file. The document can contain visible information, hidden metadata, extra pages, old revisions, and file properties that you did not intend to distribute. A short preparation checklist can reduce accidental disclosure while keeping the workflow simple.",
	  "sections": [
	    {
	      "heading": "Remove Pages You Do Not Need",
	      "paragraphs": [
	        "Before sharing, read the document as the recipient will. Remove duplicate pages, unrelated attachments, and old drafts that happen to be inside the same PDF.",
	        "A smaller, purpose-specific document is often safer than a large archive because there is less information to disclose and less for the recipient to interpret incorrectly."
	      ],
	      "toolRoutes": [
	        "/pdf-splitter"
	      ]
	    },
	    {
	      "heading": "Review Metadata and File Properties",
	      "paragraphs": [
	        "Images can contain EXIF metadata, while PDFs can include author, title, and other document properties. Some workflows do not care about these fields, but sensitive sharing contexts may benefit from reviewing them first.",
	        "Treat metadata as a separate privacy layer from visible content. Removing hidden fields does not hide text or images that are visible on the page."
	      ],
	      "toolRoutes": [
	        "/remove-image-metadata",
	        "/pdf-metadata-editor"
	      ]
	    },
	    {
	      "heading": "Create a Delivery Copy",
	      "paragraphs": [
	        "Keep the original document separate and prepare a copy specifically for sharing. This is the right place to resize images, compress PDFs, remove unnecessary pages, and otherwise tailor the file for the recipient.",
	        "A delivery copy also makes it easier to keep your archival source intact. If the recipient needs another format later, you can create it from the original instead of reverse-engineering a compressed submission."
	      ],
	      "toolRoutes": [
	        "/pdf-compressor"
	      ]
	    },
	    {
	      "heading": "Confirm the Destination and Context",
	      "paragraphs": [
	        "A private email to a known recipient is a different sharing context from posting the same file publicly. Consider who will receive it, how long it may remain accessible, and whether another person may forward it.",
	        "Technical file hygiene is useful, but context matters just as much. Share only what the recipient actually needs and use a more controlled delivery method when the document is highly sensitive."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Should I remove PDF metadata before sharing?",
	      "answer": "Reviewing metadata can be sensible for privacy-sensitive documents. Whether you should remove it depends on the purpose of the file and whether those fields are useful to the recipient."
	    },
	    {
	      "question": "Does compressing a PDF make it safer?",
	      "answer": "Compression reduces size, not sensitivity. A smaller file can still contain the same confidential content, so privacy review and file-size optimization are separate steps."
	    },
	    {
	      "question": "Why should I create a copy before editing metadata?",
	      "answer": "A copy preserves the original document's source properties and makes it easier to produce alternate versions later."
	    },
	    {
	      "question": "What is the most important document-sharing rule?",
	      "answer": "Share only the information the recipient needs, and review both visible content and hidden file information before sending sensitive material."
	    }
	  ]
	},
	{
	  "slug": "online-image-compression-for-seo-and-performance",
	  "title": "Online Image Compression for SEO and Web Performance",
	  "description": "A practical guide to compressing website images while preserving clarity for search, accessibility, and user experience.",
	  "date": "2026-09-20",
	  "dateModified": "2026-11-12",
	  "readTimeMinutes": 9,
	  "featuredToolRoutes": [
	    "/image-compressor",
	    "/compress-image-to-100kb"
	  ],
	  "intro": "Search-friendly pages still need to feel fast to real visitors. Images are a common source of unnecessary bytes, especially when websites upload camera originals or design exports without creating web-sized derivatives. A good compression workflow balances visual quality, page context, and the way the final image is delivered.",
	  "sections": [
	    {
	      "heading": "Start With the Actual Display Size",
	      "paragraphs": [
	        "A website should not routinely ship a huge source image when a smaller derivative is enough. Check the largest dimensions at which the asset will appear and create a version around that requirement.",
	        "This also prevents the common mistake of using quality settings to solve a dimension problem. A 5000-pixel image compressed heavily is often still a worse web asset than a 1200-pixel image compressed moderately."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    },
	    {
	      "heading": "Optimize Different Image Types Differently",
	      "paragraphs": [
	        "A hero photograph, product screenshot, logo, and thumbnail have different visual priorities. A single universal quality setting is convenient but rarely optimal.",
	        "Use stronger compression where visual detail is less important and preserve additional information where text, diagrams, or branding must remain crisp."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    },
	    {
	      "heading": "Exact-KB Compression Has a Different Use Case",
	      "paragraphs": [
	        "A web page usually cares about overall efficiency rather than a precise 50KB target. Exact-KB compression is more useful for forms and systems that enforce a fixed maximum.",
	        "If a page asset is already dimensionally appropriate, normal image compression is usually the simpler route. Exact-size tools are better when a technical specification requires a particular size band."
	      ],
	      "toolRoutes": [
	        "/compress-image-to-100kb"
	      ]
	    },
	    {
	      "heading": "Measure the Whole Page",
	      "paragraphs": [
	        "Image optimization works together with the rest of the page. Fonts, scripts, video, third-party embeds, and the number of images above the fold can all affect the final experience.",
	        "Use compressed images as one layer of a broader performance strategy. The goal is a useful page that loads quickly, not a collection of individually tiny files that still form a heavy document."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Do compressed images help SEO?",
	      "answer": "Efficient images can reduce page weight and improve user experience, which supports broader site performance efforts. Image compression is one part of technical SEO, not a standalone ranking trick."
	    },
	    {
	      "question": "Should every website image be under 100KB?",
	      "answer": "No. The correct size depends on the image's dimensions, purpose, and number of assets on the page. A tiny decorative image and a full-width photograph have different needs."
	    },
	    {
	      "question": "What should I optimize first: dimensions or quality?",
	      "answer": "Usually dimensions. Remove unnecessary pixels first, then use compression to find a good visual-to-size balance."
	    },
	    {
	      "question": "Can exact-KB compression be useful for websites?",
	      "answer": "It can be useful in constrained CMS or upload systems, but standard web optimization usually focuses on dimensions, format, and visual quality rather than one exact byte target."
	    }
	  ]
	},
	{
	  "slug": "convert-and-compress-images-for-email",
	  "title": "How to Resize and Compress Images for Email",
	  "description": "Prepare photos and graphics for email by choosing sensible dimensions, formats, and file sizes without making them blurry.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/image-compressor",
	    "/webp-to-jpg"
	  ],
	  "intro": "Email is one of the easiest places to notice oversized images. A single camera photo can be several megabytes, and multiple large attachments quickly become inconvenient for both sender and recipient. The best workflow is to create email-ready copies that are visually clear, compact, and compatible with the recipient's software.",
	  "sections": [
	    {
	      "heading": "Decide Whether the Image Is an Attachment or Inline",
	      "paragraphs": [
	        "An image embedded inside an email and an image sent as a downloadable attachment can have different practical requirements. Inline images need to remain readable at the size where they are displayed, while attachments can sometimes stay larger if the recipient needs the original resolution.",
	        "Do not reduce the only source file. Create an email derivative from the original so the archival version remains untouched."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    },
	    {
	      "heading": "Resize Before You Compress",
	      "paragraphs": [
	        "A camera image that is thousands of pixels wide is often unnecessary for an email body. Reduce the dimensions first, then use moderate compression to control the final file size.",
	        "This usually gives better visual results than keeping a huge image and forcing it through an extreme compression setting."
	      ],
	      "toolRoutes": [
	        "/image-compressor"
	      ]
	    },
	    {
	      "heading": "Choose a Widely Compatible Format",
	      "paragraphs": [
	        "JPG remains a practical format for many email workflows because support is widespread and photographic content compresses efficiently. WebP can be excellent for web pages but may be less convenient when the recipient's software or workflow expects a traditional image.",
	        "Choose compatibility based on the recipient and destination instead of automatically converting everything to the newest format."
	      ],
	      "toolRoutes": [
	        "/webp-to-jpg"
	      ]
	    },
	    {
	      "heading": "Review the Final Attachment",
	      "paragraphs": [
	        "Open the saved image at the size where the recipient will likely view it. Check text inside screenshots, faces, product details, and other important visual features before sending.",
	        "Keep a clearly named source copy in your original folder. Email-ready derivatives are disposable assets; the original should remain available for future use."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What size should an email image be?",
	      "answer": "There is no single correct size. Match the dimensions to how the image will be displayed and keep the file small enough for practical delivery without destroying the important detail."
	    },
	    {
	      "question": "Should I convert WebP images before emailing them?",
	      "answer": "If the recipient's software or workflow expects JPG, conversion can improve compatibility. Otherwise, keeping WebP may be perfectly reasonable."
	    },
	    {
	      "question": "Why are my email photos so large?",
	      "answer": "Modern cameras produce high-resolution files. Reducing dimensions and then applying moderate compression usually creates much smaller delivery copies."
	    },
	    {
	      "question": "Can I compress a screenshot for email?",
	      "answer": "Yes, but inspect text and UI elements carefully. Screenshots can show compression artifacts sooner than photographs because they contain sharp edges and small lettering."
	    }
	  ]
	},
	{
	  "slug": "developer-workflow-json-url-base64",
	  "title": "A Practical Developer Workflow for JSON, URLs, and Base64",
	  "description": "Three common data transformations developers use when debugging APIs, query strings, and text-encoded payloads.",
	  "date": "2026-09-20",
	  "dateModified": "2026-10-25",
	  "readTimeMinutes": 10,
	  "featuredToolRoutes": [
	    "/json-formatter",
	    "/url-encoder-decoder",
	    "/base64-tool"
	  ],
	  "intro": "API debugging often moves through several representations of the same data. A response may arrive as compact JSON, a parameter may be URL-encoded, and a binary value may appear as Base64. Each transformation solves a different problem. Knowing which layer you are looking at prevents a surprising number of debugging mistakes.",
	  "sections": [
	    {
	      "heading": "Start With the Raw Representation",
	      "paragraphs": [
	        "When a value looks wrong, first preserve the original response before decoding or formatting it. That gives you a reliable point of comparison when you need to identify which transformation introduced the issue.",
	        "Avoid editing production payloads by hand. Work on a safe sample so the original request and response remain reproducible."
	      ]
	    },
	    {
	      "heading": "Format JSON for Structure",
	      "paragraphs": [
	        "If the response is valid JSON but hard to inspect, format it first. Readable indentation exposes nesting and makes it easier to see missing fields, unexpected arrays, or deeply nested values.",
	        "Formatting is a presentation change, so keep the raw response as well. You may need it later to reproduce exactly what the server sent."
	      ],
	      "toolRoutes": [
	        "/json-formatter"
	      ]
	    },
	    {
	      "heading": "Decode URL Parameters at the Right Layer",
	      "paragraphs": [
	        "If a query value contains percent-encoded characters, decode the parameter value rather than decoding the entire URL structure. This keeps the delimiters that separate parameters intact.",
	        "Double-encoding is a common source of confusion. If the decoded value still contains sequences such as percent escapes, check whether another encoding layer was applied upstream."
	      ],
	      "toolRoutes": [
	        "/url-encoder-decoder"
	      ]
	    },
	    {
	      "heading": "Recognize Base64 as Representation, Not Security",
	      "paragraphs": [
	        "Base64 can represent binary bytes as text, which is useful in data URLs and some payload formats. It does not provide secrecy and should never be used as a substitute for encryption.",
	        "When debugging Base64 values, compare the decoded bytes or text with the expected representation and document which character set the producer used for textual data."
	      ],
	      "toolRoutes": [
	        "/base64-tool"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Why should I format JSON before debugging it?",
	      "answer": "Formatting exposes the structure of nested objects and arrays, making missing fields and unexpected values easier to inspect than a single-line response."
	    },
	    {
	      "question": "Should I decode the entire URL?",
	      "answer": "Usually no. Decode the individual query or path component according to the rules expected by the receiving application."
	    },
	    {
	      "question": "Is Base64 the same as encoding a URL?",
	      "answer": "No. Base64 is a binary-to-text encoding, while URL encoding represents characters safely inside URL components. They solve different problems."
	    },
	    {
	      "question": "What is the best debugging rule for transformed data?",
	      "answer": "Keep the raw input, identify each transformation layer, and verify the value after each step instead of decoding or re-encoding everything blindly."
	    }
	  ]
	},
	{
	  "slug": "pdf-page-ordering-and-document-quality-checklist",
	  "title": "PDF Page Order and Quality Checklist Before Uploading",
	  "description": "A final PDF review checklist for page order, orientation, readability, filenames, and file size before a deadline.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 8,
	  "featuredToolRoutes": [
	    "/pdf-merger",
	    "/pdf-rotation",
	    "/pdf-compressor"
	  ],
	  "intro": "A document can be technically valid and still fail a submission because a page is missing, rotated, duplicated, or unreadable. A two-minute final review catches many of these problems before the portal does. Use this checklist whenever you prepare a PDF for an application, assignment, or business submission.",
	  "sections": [
	    {
	      "heading": "Check the Page Count",
	      "paragraphs": [
	        "Compare the final PDF with your source checklist. Count the pages or confirm that every expected section is present, especially when several separate documents were merged.",
	        "Look for accidental blank pages introduced by scanning, page breaks, or document exports. A blank page is not always a problem, but it should be intentional."
	      ],
	      "toolRoutes": [
	        "/pdf-merger"
	      ]
	    },
	    {
	      "heading": "Check Orientation and Readability",
	      "paragraphs": [
	        "Scroll through the entire document rather than checking only the first page. Landscape pages, rotated scans, and sideways signatures are easy to miss in a long file.",
	        "Zoom to normal reading size and inspect the smallest text, tables, handwritten signatures, and figures. The final PDF should be readable in the environment where it will be reviewed."
	      ],
	      "toolRoutes": [
	        "/pdf-rotation"
	      ]
	    },
	    {
	      "heading": "Check the Filename and File Type",
	      "paragraphs": [
	        "Use a simple filename that describes the document and ends with the correct extension. Avoid strings of punctuation and repeated versions that make it unclear which file is final.",
	        "Open the downloaded file rather than trusting the browser's upload dialog. The saved file is the artifact the receiving system will actually process."
	      ]
	    },
	    {
	      "heading": "Check File Size Last",
	      "paragraphs": [
	        "If there is a maximum upload size, compare the final document with the current requirement after all edits are complete. If it is too large, compress the final file and repeat the visual check afterward.",
	        "Keep the original high-quality PDF separately. You want the upload copy optimized without losing the source document you may need later."
	      ],
	      "toolRoutes": [
	        "/pdf-compressor"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What should I check before uploading a PDF?",
	      "answer": "Check page order, page count, orientation, readability, filename, file type, and the exact file size requirement. Open the final saved file before uploading."
	    },
	    {
	      "question": "Why should I check after compression?",
	      "answer": "Compression can change image quality or other document details. Rechecking the final output ensures the file is both small enough and still usable."
	    },
	    {
	      "question": "Can one wrong page invalidate a submission?",
	      "answer": "It can if the missing or incorrect page contains required information. A simple page-by-page review reduces this risk."
	    },
	    {
	      "question": "Should I rename a PDF before uploading?",
	      "answer": "A clear descriptive filename is useful when portals or reviewers handle many files. Follow any naming rules provided by the destination first."
	    }
	  ]
	},
	{
	  "slug": "best-browser-tools-for-developers-daily-tasks",
	  "title": "Best Browser Utilities for Developers' Daily Tasks",
	  "description": "A practical developer toolbox covering JSON, URLs, Base64, XML, hashes, and common data transformations in the browser.",
	  "date": "2026-09-20",
	  "dateModified": "2026-09-20",
	  "readTimeMinutes": 11,
	  "featuredToolRoutes": [
	    "/json-formatter",
	    "/url-encoder-decoder",
	    "/xml-formatter",
	    "/hash-generator"
	  ],
	  "intro": "Developers often waste time on tiny transformations: pretty-printing JSON, decoding a URL, checking a hash, formatting XML, or converting a value into a transport-safe form. These tasks are simple enough to be annoying and common enough to interrupt focus. A compact browser-based toolbox can reduce that friction when you need a one-off operation without installing another package.",
	  "sections": [
	    {
	      "heading": "JSON for API Debugging",
	      "paragraphs": [
	        "JSON formatting is one of the highest-frequency browser tasks because API responses are often compact or difficult to scan. A readable representation helps you inspect nested structures, arrays, and unexpected fields quickly.",
	        "Keep the source payload private when it contains credentials or personal information. The convenience of a browser tool should not override the sensitivity of the data you are handling."
	      ],
	      "toolRoutes": [
	        "/json-formatter"
	      ]
	    },
	    {
	      "heading": "URL Encoding for Parameters and Webhooks",
	      "paragraphs": [
	        "When a parameter contains spaces or reserved characters, URL encoding helps preserve the intended value. A dedicated encoder is useful when you need to inspect or construct a query string without writing a temporary script.",
	        "Always encode the right component rather than blindly encoding an entire URL. Keeping structure and data separate prevents subtle bugs in web requests."
	      ],
	      "toolRoutes": [
	        "/url-encoder-decoder"
	      ]
	    },
	    {
	      "heading": "XML and Hashes for Integration Work",
	      "paragraphs": [
	        "XML still appears in enterprise APIs, configuration, and document workflows, so a formatter can be faster than manually inserting indentation into a large payload.",
	        "SHA-256 hashes are useful when comparing files, checking downloaded artifacts, or creating simple content fingerprints. Keep the algorithm and comparison context explicit so the digest is meaningful."
	      ],
	      "toolRoutes": [
	        "/xml-formatter",
	        "/hash-generator"
	      ]
	    },
	    {
	      "heading": "Build a Personal Debugging Routine",
	      "paragraphs": [
	        "The biggest productivity gain is not a specific utility. It is having a standard sequence: preserve the original data, identify the representation, apply one transformation, inspect the result, and document the expected output.",
	        "That routine scales well from a one-off browser check to a production debugging session because it keeps every transformation explicit and reproducible."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "Why use browser tools instead of a terminal?",
	      "answer": "Browser tools are convenient for one-off transformations when you do not need to set up a project or remember a command. Developers should choose the workflow that best fits the task."
	    },
	    {
	      "question": "Are browser utilities useful for production debugging?",
	      "answer": "They can help inspect safe samples, but sensitive production data should be handled according to your security and logging policies."
	    },
	    {
	      "question": "What developer tasks are good candidates for a quick utility?",
	      "answer": "Formatting, encoding, decoding, checksums, text cleanup, and small conversions are often ideal when you need a result immediately rather than a reusable code path."
	    },
	    {
	      "question": "Should I replace scripts with online tools?",
	      "answer": "No. Use a browser utility for quick manual work and keep repeatable or automated transformations in code or scripts where reproducibility matters."
	    }
	  ]
	},
	{
	  "slug": "gst-calculation-explained-with-examples",
	  "title": "GST Calculation Explained With Examples",
	  "description": "Add GST to a price, remove it from an inclusive total, split it into CGST, SGST or IGST, and avoid the common invoice mistakes, with worked examples.",
	  "date": "2026-11-15",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 7,
	  "featuredToolRoutes": [
	    "/gst-calculator",
	    "/profit-margin-calculator"
	  ],
	  "intro": "GST arithmetic is simple once you know which number you are starting from. Most confusion comes from mixing up a price before tax with a price that already includes tax, or from not knowing whether a sale should show CGST and SGST or IGST. This guide works through each case with real figures you can check on a calculator. It explains the arithmetic only; the rate for a specific product or service is set by the official GST notifications for its HSN or SAC code.",
	  "sections": [
	    {
	      "heading": "Adding GST to a price before tax",
	      "paragraphs": [
	        "When you know the taxable value, the price before GST, the calculation has two steps. GST amount = taxable value x rate / 100. Invoice total = taxable value + GST amount.",
	        "Example 1: a service billed at Rs 2,500 at 18% GST. The tax is 2,500 x 18 / 100 = Rs 450, so the total is Rs 2,950.",
	        "Example 2: goods worth Rs 12,000 taxed at 5%. The tax is Rs 600, and the total is Rs 12,600.",
	        "In the SopKit GST calculator, choose Add GST. Type the price and the rate, and it shows the price before GST, the tax and the price with GST to the paisa."
	      ],
	      "toolRoutes": [
	        "/gst-calculator"
	      ]
	    },
	    {
	      "heading": "Removing GST from an inclusive price",
	      "paragraphs": [
	        "Shop receipts and quoted prices often include GST already. To find the taxable value, divide the inclusive price by 1 plus the rate written as a decimal.",
	        "Formula: taxable value = inclusive price / (1 + rate / 100), and GST = inclusive price - taxable value.",
	        "Example 3: a receipt for Rs 1,180 at 18%. The taxable value is 1,180 / 1.18 = Rs 1,000, and the GST inside it is Rs 180.",
	        "Example 4: a Rs 5,900 laptop bag at 18% has a taxable value of Rs 5,000 and GST of Rs 900. A Rs 1,050 item at 5% has a taxable value of Rs 1,000 and GST of Rs 50.",
	        "The calculator does this too. Choose Remove GST from total (inclusive) under Mode. It opens that way with Rs 118 at 18%, which gives a base of 100.00 and GST of 18.00."
	      ]
	    },
	    {
	      "heading": "The most common mistake",
	      "paragraphs": [
	        "The error that appears most often is taking 18% of an inclusive price. On a Rs 1,180 receipt, 1,180 x 0.18 = Rs 212.40, which overstates the tax by Rs 32.40. The correct GST is Rs 180, because the 18% applies to the Rs 1,000 base, not to the total that already contains the tax.",
	        "A useful shortcut for the tax portion of an inclusive price is inclusive price x rate / (100 + rate). For 18% that is 1,180 x 18 / 118 = Rs 180. For 5% it is the inclusive price x 5 / 105."
	      ]
	    },
	    {
	      "heading": "CGST, SGST, UTGST and IGST",
	      "paragraphs": [
	        "The rate tells you how much tax is due. The place of supply decides how that tax is labelled on the invoice.",
	        "Within one state: the tax is split equally between Central GST and State GST. An 18% supply shows CGST at 9% and SGST at 9%. On the Rs 2,500 service from Example 1, that is Rs 225 CGST plus Rs 225 SGST.",
	        "Union territories: in a union territory without its own legislature, UTGST replaces SGST, with the same half-and-half split.",
	        "Between two states: the whole tax is charged as Integrated GST. The same Rs 2,500 service sold to a client in another state carries Rs 450 IGST at 18%.",
	        "The total tax is the same in every case. Only the split, and which government receives it, changes. Getting the label wrong does not change what the buyer pays, but it does create filing problems, so check where the supply is made before preparing the invoice. In the calculator, the menu Buyer and seller are switches between In the same state (CGST + SGST) and In different states (IGST)."
	      ]
	    },
	    {
	      "heading": "Which rates apply now",
	      "paragraphs": [
	        "The GST Council's rate rationalisation took effect on 22 September 2025. Most goods and services now fall in one of two main bands, 5% and 18%, with a 40% rate for a short list of luxury and sin goods. Some items are exempt or zero-rated, and special low rates continue for a few categories, such as 3% for gold and 0.25% for rough precious stones.",
	        "Invoices dated before that change will still show the older 12% and 28% slabs, so you may meet those figures when checking past bills. The SopKit calculator accepts any rate you type, including decimals, so it works for old and new invoices alike. It does not look up a rate for you; confirm the current rate for your HSN or SAC code from the CBIC rate notifications or your tax adviser."
	      ]
	    },
	    {
	      "heading": "A multi-line invoice, worked through",
	      "paragraphs": [
	        "Real invoices often mix rates. Suppose a business in Pune sells two items to a customer in Pune: a product priced at Rs 2,400 taxed at 18%, and a product priced at Rs 1,250 taxed at 5%.",
	        "Line 1: Rs 2,400 x 18% = Rs 432 GST.",
	        "Line 2: Rs 1,250 x 5% = Rs 62.50 GST.",
	        "The taxable value is Rs 3,650, the total GST is Rs 494.50 and the invoice total is Rs 4,144.50. Because this is an intra-state sale, the GST is shown as CGST Rs 247.25 and SGST Rs 247.25 (Rs 216 + Rs 31.25 on each side).",
	        "Calculate each line at its own rate. Applying one blended rate to the whole invoice gives the wrong answer whenever the lines carry different rates."
	      ],
	      "toolRoutes": [
	        "/gst-calculator"
	      ]
	    },
	    {
	      "heading": "Discounts and input tax credit",
	      "paragraphs": [
	        "A discount shown on the invoice at the time of sale reduces the taxable value before GST is worked out. A Rs 10,000 item with a 10% discount on the invoice has a taxable value of Rs 9,000, GST of Rs 1,620 at 18%, and a total of Rs 10,620.",
	        "Registered businesses usually pay GST only on the value they add, because tax paid on purchases can be claimed as input tax credit. A trader who buys stock for Rs 1,000 plus Rs 180 GST and sells it for Rs 1,500 plus Rs 270 GST collects Rs 270 from the customer, claims the Rs 180 already paid, and remits Rs 90 to the government. Eligibility for credit has its own conditions, so treat this as an illustration rather than a filing rule.",
	        "If you are pricing your own products, decide the margin on the pre-tax price first, then add GST on top. The profit margin calculator works on the base amount, before tax."
	      ],
	      "toolRoutes": [
	        "/profit-margin-calculator"
	      ]
	    },
	    {
	      "heading": "Rounding",
	      "paragraphs": [
	        "GST amounts are worked out to the paisa and invoices commonly round the final total to the nearest rupee. The SopKit calculator rounds CGST and SGST to the paisa each, so that the lines add up to the total. Accounting software that rounds tax line by line can differ from a single calculation by a few paise on a long invoice; neither is wrong, but be consistent within one invoice."
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "How do I calculate 18% GST on Rs 10,000?",
	      "answer": "Multiply 10,000 by 18 and divide by 100 to get Rs 1,800 of GST. The invoice total is Rs 11,800. Within one state this appears as Rs 900 CGST plus Rs 900 SGST."
	    },
	    {
	      "question": "How do I find the original price from a GST-inclusive amount?",
	      "answer": "Divide the inclusive amount by 1 plus the rate as a decimal. For 18%, divide by 1.18: Rs 1,180 becomes a taxable value of Rs 1,000 and GST of Rs 180."
	    },
	    {
	      "question": "When is IGST charged instead of CGST and SGST?",
	      "answer": "IGST applies when the supplier and the place of supply are in different states, and to imports. Supplies within a single state are split equally into CGST and SGST."
	    },
	    {
	      "question": "Are the 12% and 28% GST slabs still used?",
	      "answer": "Most items moved to 5% or 18% when the rationalised rates took effect on 22 September 2025, with 40% for selected luxury and sin goods. Older invoices still show 12% and 28%."
	    },
	    {
	      "question": "Does the SopKit GST calculator store my figures?",
	      "answer": "No. The calculation runs in your browser as you type, and nothing is saved or sent to a server."
	    }
	  ]
	},
	{
	  "slug": "how-emi-is-calculated-and-prepayment",
	  "title": "How EMI Is Calculated and What Prepayment Saves",
	  "description": "The reducing-balance EMI formula worked through on a Rs 30 lakh home loan, with the real effect of a part-prepayment, a shorter tenure and a rate change.",
	  "date": "2026-11-15",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 7,
	  "featuredToolRoutes": [
	    "/emi-calculator",
	    "/compound-interest-calculator"
	  ],
	  "intro": "An EMI looks like a single fixed number, but inside it the split between interest and principal changes every month. Understanding that split is what makes the difference between a loan that costs you a little more than you borrowed and one that costs you double. This guide works through one realistic home loan from first payment to prepayment, using figures you can reproduce in the SopKit EMI calculator.",
	  "sections": [
	    {
	      "heading": "The formula behind every EMI",
	      "paragraphs": [
	        "Banks in India and most lenders elsewhere use the reducing-balance method. Interest is charged each month only on the principal still outstanding, and the EMI is set so that the loan reaches zero exactly at the end of the tenure.",
	        "EMI = P x r x (1 + r)^n / ((1 + r)^n - 1)",
	        "P is the amount borrowed. r is the monthly interest rate, which is the annual rate divided by 12 and then by 100. n is the number of monthly payments, so a 20-year loan has n = 240.",
	        "The SopKit EMI calculator applies exactly this formula. You enter the loan amount, the annual rate in percent and the tenure in years or months, and it returns the monthly payment to two decimals, with a table for each year. If the rate is zero it simply divides the principal by the number of months."
	      ],
	      "toolRoutes": [
	        "/emi-calculator"
	      ]
	    },
	    {
	      "heading": "One loan, worked through",
	      "paragraphs": [
	        "Take a home loan of Rs 30,00,000 at 8.5% a year for 20 years. The monthly rate is 8.5 / 12 / 100 = 0.0070833, and n = 240. Putting those into the formula gives an EMI of about Rs 26,035.",
	        "Over 240 payments you pay about Rs 62.48 lakh in total. Subtract the Rs 30 lakh borrowed and the interest cost is about Rs 32.48 lakh, slightly more than the loan itself.",
	        "Now look at the very first EMI. Interest for the month is 30,00,000 x 0.0070833 = Rs 21,250. Only the remaining Rs 4,785 reduces the principal. That is why the balance falls so slowly in the early years: after 36 payments you have paid about Rs 7.42 lakh in interest and still owe about Rs 28.05 lakh.",
	        "As the balance shrinks, each month's interest shrinks with it and more of the same EMI goes to principal. By the last few years almost the whole EMI is repaying the loan."
	      ]
	    },
	    {
	      "heading": "What a part-prepayment really saves",
	      "paragraphs": [
	        "Prepayments are most powerful early, when the balance and the interest on it are highest. Continue the example: after three years, with about Rs 28.05 lakh outstanding and 204 payments left, you prepay Rs 2,00,000 from a bonus. Most lenders then offer two choices.",
	        "Option A (shorter tenure): you keep paying about Rs 26,035 a month, and the loan finishes 29 months early, after 175 more payments instead of 204. Interest over the rest of the loan falls from about Rs 25.06 lakh to about Rs 19.44 lakh, a saving of roughly Rs 5.62 lakh.",
	        "Option B (lower EMI): the loan still runs the original 204 months, but the EMI drops to about Rs 24,178. Remaining interest falls to about Rs 23.28 lakh, a saving of roughly Rs 1.79 lakh.",
	        "The same Rs 2 lakh saves more than three times as much interest when you keep the EMI and cut the tenure. Option B is still useful if your monthly budget is tight, because it frees about Rs 1,857 a month, but if you can afford the existing EMI, Option A is the better deal."
	      ]
	    },
	    {
	      "heading": "Tenure: the lever that matters most",
	      "paragraphs": [
	        "Stretching a loan makes the EMI comfortable and the total cost much higher. On the same Rs 30 lakh at 8.5%:",
	        "15 years: EMI about Rs 29,542, total interest about Rs 23.18 lakh.",
	        "20 years: EMI about Rs 26,035, total interest about Rs 32.48 lakh.",
	        "25 years: EMI about Rs 24,157, total interest about Rs 42.47 lakh.",
	        "Going from 20 to 25 years lowers the EMI by under Rs 1,900 a month but adds about Rs 10 lakh of interest. Going from 20 to 15 years costs about Rs 3,500 more a month and saves more than Rs 9 lakh. Try your own figures in the calculator by changing only the Tenure field."
	      ],
	      "toolRoutes": [
	        "/emi-calculator"
	      ]
	    },
	    {
	      "heading": "How much a rate difference is worth",
	      "paragraphs": [
	        "Small rate differences add up over long tenures. Keeping Rs 30 lakh and 20 years fixed, an 8% rate gives an EMI of about Rs 25,093 and total interest of about Rs 30.22 lakh. At 9% the EMI is about Rs 26,992 and interest about Rs 34.78 lakh.",
	        "That one percentage point is worth roughly Rs 4.5 lakh over the life of the loan. It is worth comparing offers carefully, and if you have a floating-rate loan, checking periodically whether your lender's rate has kept pace with new borrowers' rates."
	      ]
	    },
	    {
	      "heading": "What the EMI figure leaves out",
	      "paragraphs": [
	        "The calculator gives the pure loan instalment. A real loan can also carry processing fees, GST on those fees, insurance premiums bundled into the loan amount, and prepayment or foreclosure charges where they are allowed. RBI rules do not allow lenders to charge foreclosure or prepayment penalties on floating-rate loans taken by individuals for non-business purposes, but fixed-rate loans can carry such charges, so read the sanction letter.",
	        "Floating rates also change during the loan. When the rate rises, lenders usually extend the tenure rather than raise the EMI, which quietly increases the total interest. The figure from any calculator assumes one rate for the whole term.",
	        "Finally, the formula needs a reducing-balance rate. Some personal and vehicle loans are quoted at a flat rate, where interest is charged on the original principal for the whole term. A flat rate looks lower than the equivalent reducing rate, so ask the lender for the reducing-balance rate before you compare offers."
	      ]
	    },
	    {
	      "heading": "A quick check before you sign",
	      "paragraphs": [
	        "Many lenders look for total EMIs of no more than about 40 to 50 percent of net monthly income. Compare the EMI with your take-home pay, not your gross salary, and leave room for other obligations.",
	        "Work out the total interest yourself: EMI x number of months - principal. On a Rs 5 lakh personal loan at 11% for 5 years, the EMI is about Rs 10,871 and the interest about Rs 1.52 lakh. Seeing that number before signing is often more persuasive than the EMI alone.",
	        "If you are weighing prepayment against investing the same money, compare the loan rate with the after-tax return you realistically expect; the compound interest calculator shows how a lump sum would grow over the same period."
	      ],
	      "toolRoutes": [
	        "/compound-interest-calculator"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "What is the formula for EMI?",
	      "answer": "EMI = P x r x (1 + r)^n / ((1 + r)^n - 1), where P is the principal, r is the annual rate divided by 1,200, and n is the number of monthly payments."
	    },
	    {
	      "question": "Is it better to reduce EMI or tenure after a prepayment?",
	      "answer": "Reducing tenure saves far more interest. In the Rs 30 lakh example, a Rs 2 lakh prepayment saved about Rs 5.62 lakh by shortening the tenure but about Rs 1.79 lakh by lowering the EMI."
	    },
	    {
	      "question": "Why does so little of my early EMI reduce the principal?",
	      "answer": "Interest is charged on the outstanding balance, which is highest at the start. On Rs 30 lakh at 8.5%, the first month's interest is Rs 21,250 of a Rs 26,035 EMI."
	    },
	    {
	      "question": "Can a bank charge a penalty for prepaying a home loan?",
	      "answer": "RBI rules bar prepayment and foreclosure penalties on floating-rate loans taken by individuals for non-business purposes. Fixed-rate loans may carry charges, so check your loan agreement."
	    },
	    {
	      "question": "Does the SopKit EMI calculator include fees or insurance?",
	      "answer": "No. It calculates the instalment from principal, rate and tenure only. Add processing fees, insurance and any prepayment charges separately."
	    }
	  ]
	},
	{
		slug: "resize-photo-and-signature-for-exam-forms",
		title: "Resize Photo and Signature for Exam Forms",
		description: "Current photo and signature limits for UPSC, NEET, JEE, CUET, IBPS, SSC, RRB and PAN in one place, and how pixels, KB and centimeters fit together.",
		date: "2026-11-15",
		dateModified: "2026-12-30",
		readTimeMinutes: 5,
		featuredToolRoutes: ["/form-image-size-checker", "/neet-photo-resizer", "/ibps-photo-resizer", "/upsc-photo-resizer"],
		intro: "Every exam body has its own upload rules, and several of them have changed recently. SSC and the railways stopped taking photo files. UPSC now wants three signatures. This page collects the current numbers with the document each one comes from, then explains how to hit them without ruining the picture. We read all the documents on 29 December 2026.",
		sections: [
			{
				heading: "Limits by form, with the source",
				paragraphs: [
					"UPSC (instructions on the portal, 4 February 2026): photo 20 to 200 KB with the face covering 75%, three signatures in one file of 20 to 100 KB and 350 to 500 pixels.",
					"NEET (UG) (information bulletin of 8 February 2026, pages 15 to 17): passport photo 10 to 200 KB, signature 10 to 100 KB, finger and thumb impressions of both hands 10 to 200 KB, and a live photo. The 4 x 6 inch postcard photo is a print that you paste on a sheet for the exam day. It is not uploaded.",
					"JEE (Main) (information bulletin of 24 October 2026, pages 8 and 9): color photo 10 to 200 KB, signature 10 to 100 KB, and a live photo.",
					"CUET (UG) (information bulletin of 3 January 2026, pages 9 and 10): color photo 10 to 200 KB, signature 10 to 50 KB, a live photo, and an ID proof picture for those who register without Aadhaar or DigiLocker.",
					"IBPS (CRP PO/MT-XVI, 30 June 2026, Annexure III): photo 20 to 50 KB, 200 x 230 pixels preferred; signature 10 to 20 KB, 140 x 60; left thumb 20 to 50 KB, 240 x 240; handwritten declaration 50 to 100 KB, 800 x 400.",
					"SSC (Junior Engineer notice, 2 September 2026): live photo, no file; signature 10 to 20 KB, about 6.0 x 2.0 cm. RRB Group D (CEN 09/2025, 30 January 2026): live photo, no file; signature 30 to 49 KB, at least 140 x 60 pixels.",
					"PAN: Protean takes photo and signature up to 50 KB each at 200 DPI. UTIITSL wants a photo of 213 x 213 pixels under 30 KB and a black and white signature under 60 KB.",
				],
				toolRoutes: ["/upsc-photo-resizer", "/neet-photo-resizer", "/jee-photo-resizer", "/cuet-photo-resizer", "/ibps-photo-resizer", "/pan-card-photo-resizer"],
			},
			{
				heading: "Pixels, kilobytes and centimeters are three different things",
				paragraphs: [
					"Pixels are the number of dots in the picture. Kilobytes are the weight of the file. Two photos of 413 x 531 pixels can weigh 25 KB and 250 KB, because JPEG quality and detail decide the weight.",
					"Centimeters only exist on paper. A file has no centimeters until somebody assumes a resolution in dots per inch. 3.5 x 4.5 cm is 413 x 531 pixels at 300 DPI, 276 x 354 at 200 DPI and 138 x 177 at 100 DPI. If a notice gives centimeters without DPI, 300 is a sensible choice for a photo.",
					"That is also why changing the DPI number alone does not make a file lighter. It changes a label inside the file, not the dots.",
				],
				toolRoutes: ["/resize-image-in-cm"],
			},
			{
				heading: "The lower limit is where people fail",
				paragraphs: [
					"Everybody knows a file can be too big. Fewer people notice that nearly every range above also has a lower end. A signature of 6 KB is refused by UPSC, all the NTA exams, IBPS, SSC and the railways.",
					"The resizers on this site aim for the whole range. They keep the pixels, raise the JPEG quality as far as the upper limit allows, and if a clean signature is still too light, they add unused data that picture viewers skip. The page tells you when it does so.",
				],
			},
			{
				heading: "Photo and signature need opposite treatment",
				paragraphs: [
					"A photo is cropped. You choose the part of the picture that fills the frame, with the head at the size the form wants. The resizers show a dashed oval for the head, and you drag and zoom until hair and chin meet it.",
					"A signature is trimmed and then fitted whole. Cropping it to a fixed shape would cut the first or the last letter. Turning gray paper into white helps twice: the ink stands out, and a white area costs almost no kilobytes.",
				],
				toolRoutes: ["/signature-resizer-under-20kb"],
			},
			{
				heading: "Check the finished file, not the original",
				paragraphs: [
					"Kilobytes are counted in two ways. Some systems use 1,000 bytes, others 1,024. A file of 50,600 bytes is 49.4 KB on one screen and 50.6 KB on another, and a portal with a limit of 50 KB may refuse it. Stay a little below the limit.",
					"The size checker reads the type, KB, pixels and file name of your finished file and compares them with the rules listed here. It also notices a PNG that was only renamed to .jpg, which portals refuse with an error message that explains nothing.",
				],
				toolRoutes: ["/form-image-size-checker"],
			},
			{
				heading: "What software cannot judge for you",
				paragraphs: [
					"A file can meet every number and still be rejected, because people look at the pictures too. A shadow behind the head, closed eyes, a cropped ear or a signature that does not match the one on the exam sheet are all common reasons in the documents above.",
					"And rules change between notices. If yours says something else than this page, follow your notice: every resizer here has boxes for width, height, minimum and maximum KB that you can overwrite.",
				],
			},
		],
		faqs: [
			{
				question: "Which exam forms still take a photo file?",
				answer: "Of the ones we read: UPSC, NEET (UG), JEE (Main), CUET (UG), IBPS and PAN. SSC and RRB Group D take only a live photo. All of these except PAN want a live photo in addition to the file.",
			},
			{
				question: "Is the NEET postcard photo uploaded?",
				answer: "No. The 2026 bulletin asks for the 4 x 6 inch print on the sheet that comes with the admit card. The upload is the passport size photo.",
			},
			{
				question: "How do I convert 3.5 x 4.5 cm to pixels?",
				answer: "Divide by 2.54 and multiply by the DPI. At 300 DPI that gives 413 x 531 pixels, at 200 DPI 276 x 354.",
			},
			{
				question: "Can I use one photo for all forms?",
				answer: "One good original, yes. One finished file, no. UPSC wants a very tight crop and the name photo.jpg, IBPS prefers 200 x 230 pixels, and PAN at UTIITSL wants a square.",
			},
			{
				question: "Are my photos uploaded to SopKit?",
				answer: "No. The pictures are opened, changed and saved inside your browser.",
			},
		],
	},
	{
	  "slug": "cgpa-to-percentage-conversion-guide",
	  "title": "CGPA to Percentage: CBSE 9.5 Rule and Other Formulas",
	  "description": "Where the CBSE 9.5 multiplier comes from, how university formulas differ, worked conversions, and how to state the right percentage on job and admission forms.",
	  "date": "2026-11-15",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 6,
	  "featuredToolRoutes": [
	    "/cgpa-to-percentage-calculator",
	    "/cgpa-calculator",
	    "/gpa-to-4-scale-converter"
	  ],
	  "intro": "Application forms for jobs, scholarships and postgraduate courses often ask for a percentage even when your marksheet shows only a CGPA. There is no single national formula for turning one into the other. The well-known 9.5 multiplier came from CBSE, many universities publish their own rule, and the rule your institution certifies is the one that counts. This guide explains the common formulas with worked numbers and shows how to choose and quote the right one.",
	  "sections": [
	    {
	      "heading": "SGPA and CGPA in one paragraph",
	      "paragraphs": [
	        "Under a 10-point grading system each course result is turned into grade points, for example 10 for O or A+, 9 for A and so on down the scale your university uses. The SGPA for a semester is the credit-weighted average of those points: multiply each course's grade points by its credits, add them up and divide by the total credits. The CGPA is the cumulative figure over all semesters so far, normally weighted by credits as well. When every semester carries the same credits, it equals the simple average of the SGPAs.",
	        "If you have semester SGPAs but no cumulative figure yet, the CGPA calculator works it out. Enter the credits of each semester to weight them, or leave the credits empty to get a plain average. The two differ when semesters carry different credits."
	      ],
	      "toolRoutes": [
	        "/cgpa-calculator"
	      ]
	    },
	    {
	      "heading": "Where the 9.5 multiplier comes from",
	      "paragraphs": [
	        "CBSE used a 10-point CGPA in Class 10 during its Continuous and Comprehensive Evaluation years, before returning to marks from 2018. It told students that an indicative percentage could be found by multiplying the grade point by 9.5. The factor came from results data: CBSE observed that students in the top grade band scored an average of about 95 marks, and 95 divided by the top grade point of 10 gives 9.5.",
	        "So the rule is percentage = CGPA x 9.5. A CGPA of 7.2 becomes 68.4 percent, 8.4 becomes 79.8 percent and 8.6 becomes 81.7 percent.",
	        "Many colleges that later adopted a 10-point system repeated the same rule, which is why 9.5 appears so often. But it was CBSE's conversion for its own exam. It is not binding on universities, and many have defined something different."
	      ]
	    },
	    {
	      "heading": "How university formulas differ",
	      "paragraphs": [
	        "Universities generally use one of three shapes of rule.",
	        "Straight multiplication: percentage = CGPA x a factor. The factor may be 9.5, 10 or another number set by the university.",
	        "Offset formulas: a constant is subtracted or added. VTU's website, for example, gives percentage = (CGPA - 0.75) x 10 for its 2015, 2017 and 2018 schemes only, so a CGPA of 8.4 becomes 76.5 percent rather than the 79.8 percent the CBSE rule would give.",
	        "Equivalence tables: some universities print a table of CGPA bands and equivalent percentages, or a class or division for each band, on the transcript or in the ordinance.",
	        "The rule can also depend on the scheme you studied under. VTU's 2022 regulations (clause 22OB 6.7) use percentage = CGPA x 10, so an 8.4 is 84 percent there and 76.5 percent under VTU's older formula. The effect can decide an application: a 7.2 is 72.0 percent at 10x, 68.4 percent at 9.5x and 64.5 percent under the older VTU formula, and a job that asks for 65 percent accepts only two of the three."
	      ]
	    },
	    {
	      "heading": "Your university's formula governs",
	      "paragraphs": [
	        "When a form asks for a percentage, use the conversion your own university specifies, not the one that produces the biggest number. Recruiters and admissions offices increasingly ask for the formula used, and some ask for a conversion certificate.",
	        "Look in three places: the back of your grade card or consolidated marksheet, the academic regulations or ordinance on the university website, and the examination section, which can usually issue a certificate stating the official percentage. If the university states that no conversion exists, say so on the form and give the CGPA with the scale, for example 8.1 on a 10-point scale."
	      ]
	    },
	    {
	      "heading": "Using the SopKit calculator",
	      "paragraphs": [
	        "The CGPA to Percentage calculator has a menu named Conversion rule with three published rules: CGPA × 9.5, CGPA × 10 and (CGPA − 0.75) × 10, each with a note on who uses it. A table under the result shows what the other rules would give for the same CGPA.",
	        "VTU's 2022 scheme is CGPA × 10, and its 2015, 2017 and 2018 schemes are (CGPA − 0.75) × 10. For any other formula choose Another rule and type the number to multiply by and the number to add or subtract. If your university prints a table of bands instead, use the table, because no formula will match it. Convert can also be switched to Percentage to CGPA.",
	        "The page also has tabs named SGPA, CGPA and Marks needed, so you can compute a semester figure, the cumulative CGPA and the percentage in one place. Nothing you type is stored."
	      ],
	      "toolRoutes": [
	        "/cgpa-to-percentage-calculator"
	      ]
	    },
	    {
	      "heading": "Working backwards from a cut-off",
	      "paragraphs": [
	        "Eligibility rules are often written as a minimum percentage. To find the CGPA you need, reverse the formula.",
	        "With the 9.5 rule: CGPA needed = percentage / 9.5. A 60 percent cut-off needs a CGPA of about 6.32, and 75 percent needs about 7.89.",
	        "With the 10x rule: divide by 10. 60 percent needs 6.0.",
	        "With VTU's formula for the 2015 to 2018 schemes: CGPA needed = percentage / 10 + 0.75. 60 percent needs 6.75.",
	        "When a requirement says '60 percent or equivalent CGPA', the equivalent is defined by your university's conversion, so use that rather than guessing."
	      ]
	    },
	    {
	      "heading": "Applying abroad",
	      "paragraphs": [
	        "Universities and employers outside India often ask for a GPA on a 4.0 scale instead of a percentage. That is a separate conversion, and many institutions do it themselves or through credential evaluation services such as WES, which use the transcript rather than any formula you supply. The GPA to 4.0 scale converter gives an estimate for planning, but report the figure the receiving institution or evaluator asks for."
	      ],
	      "toolRoutes": [
	        "/gpa-to-4-scale-converter"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "How do I convert CGPA to percentage?",
	      "answer": "Use the formula your university publishes. Where it follows the CBSE rule, multiply the CGPA by 9.5, so 8.0 becomes 76 percent. Some universities use a 10x ratio or an offset formula instead."
	    },
	    {
	      "question": "Why is CGPA multiplied by 9.5?",
	      "answer": "CBSE found that students in its top grade band averaged about 95 marks, and divided 95 by the top grade point of 10. The 9.5 factor is CBSE's convention, not a universal rule."
	    },
	    {
	      "question": "Is 8 CGPA equal to 80 percent?",
	      "answer": "Only under a direct 10x ratio, which VTU's 2022 scheme uses, for example. With the 9.5 rule it is 76 percent, and under VTU's older (CGPA - 0.75) x 10 formula it is 72.5 percent."
	    },
	    {
	      "question": "What CGPA do I need for 60 percent?",
	      "answer": "About 6.32 under the 9.5 rule, 6.0 under a 10x ratio and 6.75 under VTU's formula for its 2015 to 2018 schemes. Your university's rule decides which applies."
	    },
	    {
	      "question": "Which formula should I write on a job application?",
	      "answer": "The one your university officially uses, stated alongside the result, for example 79.8 percent (CGPA 8.4 x 9.5). If in doubt, ask the examination section for a conversion certificate."
	    }
	  ]
	},
	{
	  "slug": "how-to-create-a-strong-password-you-can-remember",
	  "title": "How to Create a Strong Password You Can Remember",
	  "description": "What actually makes a password strong, entropy worked out in bits, why random passphrases beat clever substitutions, and a simple setup you can remember.",
	  "date": "2026-11-15",
	  "dateModified": "2026-12-30",
	  "readTimeMinutes": 7,
	  "featuredToolRoutes": [
	    "/password-generator",
	    "/password-strength-checker"
	  ],
	  "intro": "Most advice about passwords focuses on rules: add a capital letter, add a symbol, change it every 90 days. Those rules produce passwords that are hard for people to remember and still easy for computers to guess. Strength comes from unpredictability, which can be measured, and from not reusing passwords. This guide explains the measurement in plain numbers and gives a setup that is both strong and memorable.",
	  "sections": [
	    {
	      "heading": "Strength is about how many guesses it takes",
	      "paragraphs": [
	        "An attacker who has a leaked database of password hashes does not type guesses into a login page. They run software that tries guesses offline as fast as their hardware allows. Against fast, poorly chosen hash functions, well-equipped attackers can test billions of guesses per second. A password is strong if the number of guesses needed is so large that the job never finishes.",
	        "For a password chosen at random, that number is easy to calculate. If each character is picked at random from a set of N symbols and the password has L characters, there are N to the power L possibilities. Security people express this in bits of entropy: bits = L x log2(N). Each extra bit doubles the work."
	      ]
	    },
	    {
	      "heading": "The numbers, worked out",
	      "paragraphs": [
	        "8 random lowercase letters: 26 symbols, 8 x 4.7 = about 37.6 bits.",
	        "8 random characters from letters and digits: 62 symbols, about 47.6 bits.",
	        "12 random characters from the SopKit generator's full set: 88 symbols, about 77.5 bits. The page itself shows 77.0, because it throws away draws that miss one of the chosen types.",
	        "16 random characters from the same set: about 103 bits.",
	        "To make those bits concrete, assume an attacker testing ten billion guesses per second, a deliberately pessimistic figure for fast hashes. On average they find the answer after searching half the possibilities. The 37.6-bit password falls in about ten seconds. The 47.6-bit one lasts about three hours. The 77.5-bit one would take on the order of 340,000 years, and the 103-bit one far longer than the age of the universe.",
	        "These figures only hold for passwords that are truly random. A human-chosen password of the same length has far less entropy, because people pick from a much smaller set of likely patterns."
	      ]
	    },
	    {
	      "heading": "Why clever substitutions do not help",
	      "paragraphs": [
	        "Password cracking tools start with dictionaries of real leaked passwords and common words, and then apply rules: capitalise the first letter, add a year or an exclamation mark at the end, swap a for @ and o for 0. A password such as P@ssw0rd2026! follows every composition rule and is still among the first guesses tried.",
	        "The same applies to names, birthdays, phone numbers, keyboard walks such as qwerty or 1qaz2wsx, and song lyrics. If the password came from your head, assume an attacker's rule set can generate it. Randomness has to come from something outside your head: a generator, or dice."
	      ]
	    },
	    {
	      "heading": "Passphrases: strong and memorable",
	      "paragraphs": [
	        "A passphrase is several words picked at random from a long list. The Electronic Frontier Foundation publishes a list of 7,776 words designed for this, matched to five rolls of an ordinary die. Each randomly chosen word adds log2(7,776), about 12.9 bits.",
	        "Four words: about 51.7 bits. Five words: about 64.6 bits. Six words: about 77.5 bits, the same as a 12-character random password from an 88-symbol set.",
	        "A six-word phrase such as 'clinic gravel sputter nimbly overlap husband' (an illustration, not one to use) is much easier to remember and type than 12 random symbols, yet just as hard to guess. The words must be chosen by dice or a random generator, not by you; a sentence you composed yourself is far more predictable.",
	        "The SopKit Password Generator produces random characters rather than words, so for a passphrase use dice and the EFF list. Use the generator for the passwords you will store in a password manager and never type by hand."
	      ]
	    },
	    {
	      "heading": "What the SopKit generator does",
	      "paragraphs": [
	        "The Password Generator builds passwords from up to four character sets: uppercase letters, lowercase letters, digits and 26 symbols, 88 characters in all when every box is ticked. Length can be set anywhere from 4 to 128 characters, and the default is 16.",
	        "Each character is picked using the browser's crypto.getRandomValues, the cryptographically secure random source built into every modern browser, rather than the predictable Math.random. The password is generated on your device and is never sent anywhere.",
	        "The line under the password gives its strength in bits and the time to guess it at 10 billion tries a second. It cannot know whether you are about to reuse the password elsewhere, which matters more than any score."
	      ],
	      "toolRoutes": [
	        "/password-generator"
	      ]
	    },
	    {
	      "heading": "A setup you can actually remember",
	      "paragraphs": [
	        "Nobody can memorise a strong, unique password for every account, and nobody needs to. The workable setup is to remember only two or three secrets and let software remember the rest.",
	        "Secret 1: a six-word random passphrase for your password manager.",
	        "Secret 2: a different strong passphrase for your main email account, because email is how every other account is reset.",
	        "Secret 3: your device unlock PIN or passphrase.",
	        "Then generate a random 16 to 20 character password for every other account and store it in the password manager. Turn on two-factor authentication for email, banking and the password manager itself, preferably with an authenticator app or a security key rather than SMS where the service allows it."
	      ]
	    },
	    {
	      "heading": "Reuse is the bigger risk",
	      "paragraphs": [
	        "When one website is breached, attackers try the leaked email and password combinations on other sites automatically. This credential stuffing works because so many people reuse passwords. A 103-bit password used on ten sites is only as safe as the weakest of those ten sites' security.",
	        "Current guidance from NIST's digital identity guidelines reflects this. It asks services to allow long passwords, to check new passwords against lists of known breached ones, and to stop forcing arbitrary composition rules and scheduled password changes. Change a password when there is a reason, such as a breach notice, not on a calendar."
	      ]
	    },
	    {
	      "heading": "Checking a password you already have",
	      "paragraphs": [
	        "If you want to see how an existing password measures up, the Password Strength Checker analyses it in your browser. Treat a weak result as a reason to replace it with a generated password, and treat any password you have used on more than one site as needing replacement regardless of its score."
	      ],
	      "toolRoutes": [
	        "/password-strength-checker"
	      ]
	    }
	  ],
	  "faqs": [
	    {
	      "question": "How long should a password be?",
	      "answer": "For a randomly generated password stored in a password manager, 16 characters from mixed letters, digits and symbols gives about 103 bits of entropy, which is far beyond practical guessing. For passphrases you memorise, use at least five or six random words."
	    },
	    {
	      "question": "Is a passphrase stronger than a random password?",
	      "answer": "It depends on the numbers. Six random words from the 7,776-word EFF list give about 77.5 bits, the same as 12 random characters from an 88-symbol set, and are much easier to remember."
	    },
	    {
	      "question": "Are symbols and capital letters required for a strong password?",
	      "answer": "They help only when characters are chosen at random. Length and randomness matter more than composition rules, and predictable substitutions such as @ for a add very little."
	    },
	    {
	      "question": "Is the SopKit password generator safe to use?",
	      "answer": "Passwords are created in your browser with crypto.getRandomValues and are not sent to any server. Store them in a password manager rather than in a note or screenshot."
	    },
	    {
	      "question": "How often should I change my passwords?",
	      "answer": "Change a password when there is a reason, such as a breach or suspected compromise. Regular forced changes tend to produce weaker, patterned passwords."
	    }
	  ]
	},
	{
		"slug": "check-and-change-monitor-refresh-rate",
		"title": "How to Check and Change Your Monitor's Refresh Rate",
		"description": "See and change the refresh rate on Windows, macOS and Android, and find out why a 144 Hz monitor stays at 60 Hz or why Windows shows 59.94 Hz.",
		"date": "2026-12-29",
		"readTimeMinutes": 6,
		"featuredToolRoutes": [
			"/refresh-rate-test",
			"/what-is-my-screen-resolution",
			"/dead-pixel-test"
		],
		"intro": "In Windows 11, open Settings > System > Display > Advanced display to see the refresh rate, and change it next to Choose a refresh rate. On a Mac, open System Settings > Displays and use the Refresh Rate menu. If the rate printed on the monitor's box is not in the list, check the port, the cable and the resolution before you blame the monitor.",
		"sections": [
			{
				"heading": "Where to find the setting",
				"paragraphs": [
					"Windows 11: Go to Settings > System > Display > Advanced display. With several monitors, select the right one first, because each has its own rate. The information panel shows the current resolution and rate, and whether the display supports variable refresh rate.",
					"Windows 10: Go to Settings > System > Display > Advanced display settings. Pick the monitor under Choose Display, then the rate under Refresh rate.",
					"macOS: Choose Apple menu > System Settings > Displays, select the display and open the Refresh Rate menu. On 14-inch and 16-inch MacBook Pro models with Apple silicon, the adaptive choice is called ProMotion and goes up to 120 Hz.",
					"Samsung Galaxy: Go to Settings > Display > Motion smoothness. Adaptive goes up to 120 Hz on supported models. Standard stays at 60 Hz.",
					"Google Pixel: Go to Settings > Display & touch > Smooth Display. It raises the rate for some content, up to 90 Hz or 120 Hz depending on the model."
				]
			},
			{
				"heading": "The asterisk in the Windows list",
				"paragraphs": [
					"Windows 11 puts an asterisk (*) next to rates that do not work at your current resolution. If you choose one, Windows changes the resolution to reach it.",
					"So check two numbers after a change, not one. If 144 Hz appears only with an asterisk, your setup is not offering it at the resolution you use now, and the next section covers the likely reasons."
				],
				"toolRoutes": [
					"/what-is-my-screen-resolution"
				]
			},
			{
				"heading": "Why a 144 Hz monitor runs at 60 Hz",
				"paragraphs": [
					"Work through these in order. The first ones cost nothing.",
					"Wrong setting: Windows and the monitor each have their own settings. BenQ tells owners to look for the 144 Hz option in the monitor's on-screen menu, then confirm that Windows is not still set to 60 Hz.",
					"Wrong port: Two ports on one monitor can have different limits. Dell's guide for the S3222DGM lists 2560 × 1440 at up to 144 Hz over HDMI 2.0 and up to 165 Hz over DisplayPort 1.2. Look for the same table in your manual.",
					"Cable limit: HDMI.org rates a High Speed cable at 10.2 Gbps, Premium High Speed at 18 Gbps and Ultra High Speed at 48 Gbps. A 2560 × 1440 picture with 24-bit colour needs 5.3 Gbps at 60 Hz and 12.7 Gbps at 144 Hz, before any signal overhead. So a High Speed cable has plenty of room at 60 Hz and is past its rating at 144 Hz.",
					"DisplayPort cable: DisplayPort.org says every certified cable supports the HBR2 speed, enough for 4K at 60 Hz. Cables marked DP8K are built for the faster HBR3 speed.",
					"Graphics output: The computer's port matters as much as the monitor's. BenQ notes that built-in or older graphics may not support the rate. An adapter or dock is one more possible limit, so test with a single cable plugged straight into the computer.",
					"Mirrored displays: When Windows duplicates a screen, it uses the lowest rate the monitors share, according to a Microsoft support specialist on the company's Q&A site. Press Windows key + P, choose Extend, then set each monitor separately.",
					"Battery saving: Some laptops lower the rate to save power. Intel calls this Dynamic Refresh Rate Switching, offers it on 10th generation processors and newer, and puts the switch in Intel Graphics Command Center > System > Power. On phones, Pixel's Battery Saver turns Smooth Display off."
				]
			},
			{
				"heading": "Why Windows shows 59.94 Hz instead of 60",
				"paragraphs": [
					"Some monitors and TVs report a TV timing of 59.94 Hz and no exact 60 Hz. Microsoft's support article 2006076, written for Windows 7 to 10, says Windows then lists both 59 Hz and 60 Hz but sends 59.94 Hz to the graphics driver for either one. Microsoft calls this by design and says no action is needed.",
					"The same thing happens at other rates. A display that reports 119.88 Hz but not 120 Hz is one of Microsoft's examples. The gap between 59.94 and 60 is one frame about every 17 seconds."
				]
			},
			{
				"heading": "What variable refresh rate does",
				"paragraphs": [
					"With a fixed rate, the screen refreshes on schedule whether or not the graphics card has finished the next picture. The mismatch shows up as tearing or stutter. With variable refresh rate (VRR), the display waits for each frame instead, within the range it supports.",
					"To use it, the display must support it. On a Mac, choose Variable or Adaptive in the Refresh Rate menu. Apple says to connect such a display by Thunderbolt, USB-C or another DisplayPort cable, not HDMI.",
					"Windows 11 also has Dynamic Refresh Rate, which does a different job: it changes the rate with what you are doing, to save battery. It needs a display with VRR and at least 120 Hz. Microsoft warns that it can limit the rate in some games, and suggests turning it off if a game runs at a lower rate than before."
				]
			},
			{
				"heading": "Confirm it with a browser test",
				"paragraphs": [
					"The settings page shows what the system has asked for. Our Refresh Rate Test shows how fast your browser really draws. It times about four seconds of frames, then gives the rate in Hz, the nearest common rate and the number of dropped frames.",
					"Put the browser window on the monitor you want to test, plug in the laptop, close heavy tabs and keep the test in front. A reading close to 144 means the monitor setting, cable and browser are all keeping up.",
					"A low reading does not prove that the monitor is slow, because a website cannot read the monitor's own setting. Check the browser first. Chrome's Energy Saver lowers the drawing rate on battery, and you can turn it off under Settings > Performance. Safari has a feature flag named Prefer Page Rendering Updates near 60fps. On an iPhone, Low Power Mode holds page animation to 30 frames per second.",
					"If the system says 144 Hz and the test still says 60 after that, try another browser. If both agree on 60, go back to the port and cable checks."
				],
				"toolRoutes": [
					"/refresh-rate-test"
				]
			}
		],
		"faqs": [
			{
				"question": "Can I make a 60 Hz monitor run at 144 Hz?",
				"answer": "Not from the settings page. Windows lists only the rates your display supports, so a faster rate needs a faster display."
			},
			{
				"question": "Does HDMI support 144 Hz?",
				"answer": "Yes, if the monitor's port, the computer's port and the cable all allow it. Dell's S3222DGM, for example, takes 2560 × 1440 at 144 Hz over HDMI 2.0. The limit differs between models, so read the manual."
			},
			{
				"question": "Should I choose 59.94 Hz or 60 Hz?",
				"answer": "If your display reports only 59.94 Hz, it makes no difference: Microsoft says Windows sends 59.94 Hz either way."
			},
			{
				"question": "Does a higher refresh rate use more battery?",
				"answer": "Yes. Microsoft says lowering the rate can save battery power, and Google says Smooth Display increases battery use on Pixel phones."
			}
		]
	},
	{
		"slug": "controller-stick-drift-test-and-fix",
		"title": "Controller Stick Drift: How to Test and Fix It",
		"description": "Tell real stick drift from a dead zone set too small, measure it, then clean, calibrate or repair. Steps for Steam, PlayStation, Xbox and Switch.",
		"date": "2026-12-29",
		"readTimeMinutes": 7,
		"featuredToolRoutes": [
			"/gamepad-tester",
			"/mouse-test",
			"/keyboard-tester"
		],
		"intro": "If your character or camera moves in every game while the stick is untouched, the controller has stick drift. If it happens in one game only, that game's dead zone is probably too small. Measure the resting stick first: a small, steady offset can be hidden or calibrated away, while an offset that changes each time points to wear, and no setting repairs wear.",
		"sections": [
			{
				"heading": "Drift, or a dead zone set too small?",
				"paragraphs": [
					"A dead zone is the part of the stick's travel that a game ignores around the centre. An untouched stick can still report a little movement. Microsoft's guidance for game developers treats that as normal and expects the game to filter it out.",
					"So compare. Try a second game, then a second device. Xbox Support uses the same rule: one game means that game's settings, while the same behaviour on several devices means the controller may need repair or replacement.",
					"Check for look-alikes too. Tilt controls in games such as Mario Kart 8 Deluxe can feel like a faulty stick, and Nintendo tells you to take off skins and covers before you calibrate."
				]
			},
			{
				"heading": "Measure it before you change anything",
				"paragraphs": [
					"Connect the controller to a computer by USB or Bluetooth and close Steam and any remapping software, so that nothing sits between the controller and the browser. Open the Gamepad Tester and press a button, because browsers hide a controller until you use it.",
					"Lay the controller on a table, press Check drift and keep your hands off for five seconds. The tool samples both sticks, then reports how far each one sits from the centre, its resting position and the smallest dead zone that hides the offset.",
					"Now push the stick fully to the left, let it snap back and run the check again. Repeat for right, up and down, and write down the results. One reading tells you the size of the problem. Five readings tell you what kind of problem it is."
				],
				"toolRoutes": [
					"/gamepad-tester"
				]
			},
			{
				"heading": "What the readings mean",
				"paragraphs": [
					"The same offset every time: the stick rests slightly off centre but reads consistently. This is the case that calibration or a dead zone can solve.",
					"A different offset after each release: the stick no longer returns to one place. Calibration can only correct one resting point, so expect the drift to come back.",
					"A value that jumps while untouched: this fits a worn or dirty sensor. In a conventional stick a small contact slides along a resistive track, and wear or dust there changes the reading.",
					"There is no official percentage at which a stick counts as faulty. For scale, Microsoft's suggested dead zones for Xbox-style controllers are 7849 and 8689 out of 32767, about 24% for the left stick and 27% for the right. A stick resting at 6% goes unnoticed in a game that uses those values and drifts in a game with a 5% dead zone."
				]
			},
			{
				"heading": "Clean around the stick, by your maker's rules",
				"paragraphs": [
					"Cleaning is worth trying when the stick feels sticky or grit is visible. Switch the controller off and unplug it first. The rules differ by brand, so a tip that suits one controller can be wrong for another.",
					"Nintendo: for Joy-Con and Joy-Con 2 sticks that feel stuck, brush around the stick with a clean, dry toothbrush, wipe with a soft dry cloth, then calibrate.",
					"Xbox: use a lint-free cloth lightly dampened with mild soap and water or with isopropyl alcohol of 70% or less. Never put liquid directly on the controller.",
					"PlayStation: the DualSense manual says not to use alcohol, thinner or benzine, or wipes that contain them. A dry brush and a dry cloth keep within that rule."
				]
			},
			{
				"heading": "Calibrate or set the dead zone",
				"paragraphs": [
					"Start with the value the drift check gave you. If it says 7%, set 7%, play, and go up one step at a time only if the drift still shows. If the slider shows no percentage, raise it from zero until the movement stops. Every step costs control, because at 7% the game ignores the first 7% of stick movement.",
					"PC with Steam: open Settings > Controller > Calibration & Advanced Settings and set the left and right joystick dead zone. If a game ignores it, check that Steam Input is on for that game, then open its controller layout and look at Deadzone Source in the joystick settings. Controller Preference uses your value, Custom sets one for that game, and No Deadzone sends the raw stick.",
					"Xbox: open the Xbox Accessories app on the console or a PC, select the three dots under your controller, install any firmware update, then choose Recalibration options and the stick. Microsoft offers this for the Xbox Wireless Controller and the Elite Series 2, and says it cannot fix drift caused by normal wear. Its stick settings cover the Elite Series 2, so with a standard controller look for a dead zone setting inside the game.",
					"PS5 with a DualSense: Sony's support pages list a reset, an update and a repair, but no stick calibration or dead zone. To reset, turn off the console, unplug the controller and hold the button in the small hole near the Sony logo for at least five seconds with a pin. Reconnect by USB and press the PS button.",
					"PS5 with a DualSense Edge: go to Settings > Accessories > DualSense Edge Wireless Controller > Custom Profiles, create a profile and open Stick Sensitivity/Deadzone.",
					"Switch: go to System Settings > Controllers and Sensors > Calibrate Control Sticks, tilt the stick fully in one direction and follow the prompts.",
					"Switch 2: go to System Settings > Controllers & Accessories > Calibrate Control Sticks. Nintendo asks you not to calibrate unless there is a problem."
				],
				"toolRoutes": [
					"/gamepad-tester"
				]
			},
			{
				"heading": "What does not work",
				"paragraphs": [
					"Spraying cleaner or alcohol into the gap goes against Sony's and Microsoft's instructions. iFixit reports some success with cleaning the inside of the stick, but notes that without taking it apart you are often only moving the dust.",
					"Calibrating again and again does not help a stick that rests in a different place each time. Raising the dead zone every few weeks only hides the wear until fine aiming is gone."
				]
			},
			{
				"heading": "Warranty first, then repair or replace",
				"paragraphs": [
					"Check your cover before you try anything with a screwdriver. Local consumer law may give you more than the maker's own warranty.",
					"Xbox: 90 days for a standard controller and one year for the Elite Series 2, under Microsoft's warranty for the US and Canada.",
					"PlayStation: one year from purchase for the DualSense, under Sony's warranty for the US and Canada.",
					"Nintendo: 12 months from Nintendo of America. For Joy-Con bought in the EEA, the UK or Switzerland, Nintendo currently repairs drift free of charge, even after the warranty and even when wear caused it. Exclusions such as accidental damage apply.",
					"Opening a controller carries real risk. Sony's manual warns of fire, electric shock and injury, the DualSense contains a lithium-ion battery, and unauthorised modification voids its guarantee. iFixit counted 16 solder joints on each DualSense stick. Microsoft sells Xbox replacement parts, but says they need tools and moderate technical skill. The DualSense Edge is the exception: its stick modules are sold separately and made to be swapped.",
					"Replace the controller when it is out of warranty and one of these is true: the offset changes with every release, the drift is back soon after cleaning and calibration, or the dead zone you need is so large that slow, precise movement is gone. Compare the repair price with a new controller, and consider one with magnetic Hall effect or TMR sticks, which have no sliding electrical contact to wear out."
				]
			}
		],
		"faqs": [
			{
				"question": "Is a little stick drift normal?",
				"answer": "A small offset at rest is normal, and games are expected to ignore it with a dead zone. It becomes a problem when the offset is larger than the game's dead zone or keeps growing."
			},
			{
				"question": "What dead zone should I use?",
				"answer": "Use the smallest one that stops the movement. The Gamepad Tester reports that value for each stick; start there and raise it one step at a time while you play."
			},
			{
				"question": "Can stick drift be fixed for good?",
				"answer": "Sometimes, if the cause is dirt or a simple centring offset. A worn sensor cannot be fixed by software or a reset; the stick or the controller has to be replaced."
			},
			{
				"question": "Do Hall effect and TMR sticks never drift?",
				"answer": "They avoid the most familiar cause, a contact rubbing on a track. They can still drift for other reasons, so ask about the warranty as well."
			}
		]
	},
	{
		"slug": "excel-to-pdf-fit-all-columns-on-one-page",
		"title": "Excel to PDF: Fit All Columns on One Page",
		"description": "Stop Excel columns spilling onto extra PDF pages. Exact settings for Excel, Excel for the web, Google Sheets, LibreOffice and phones, without tiny text.",
		"date": "2026-12-29",
		"dateModified": "2026-12-30",
		"readTimeMinutes": 7,
		"featuredToolRoutes": [
			"/xlsx-to-pdf",
			"/xlsx-to-csv",
			"/pdf-page-dimensions"
		],
		"intro": "To keep every column together, open File > Print in Excel, change No Scaling to Fit All Columns on One Page, check the preview, then save the file as a PDF. The rows still run on to as many pages as they need. Below are the fixes for tiny text and missing columns, and the steps for Excel for the web, Google Sheets, LibreOffice and phones.",
		"sections": [
			{
				"heading": "Why columns spill onto extra pages",
				"paragraphs": [
					"A worksheet has no edges, but a PDF page does. Excel works out page breaks from the paper size, the margins, the scale and any breaks added by hand, and whatever does not fit the width moves to another page.",
					"To see the cuts before you export, choose View > Page Break Preview. Dashed lines are breaks Excel chose, and solid lines are breaks somebody added. If the dashed line falls just before your last column, a small change to margins or column widths may be enough, with no shrinking at all."
				]
			},
			{
				"heading": "Desktop Excel: the settings, in the order that keeps text readable",
				"paragraphs": [
					"Leave scaling until last. Every change you make before it gives Excel less to shrink.",
					"Start on the Page Layout tab. Set Size to the paper your reader will use, set Orientation to Landscape, and set Margins to Narrow. Then tighten columns that are wider than their contents and hide the ones your reader does not need.",
					"Now go to the Scale to Fit group on the same tab. Set Width to 1 page and leave Height on Automatic. Do not set Height to 1 page as well unless the sheet is short, because that squeezes every row onto one page too. On a Mac, open Page Setup, choose Fit to, and enter 1 page wide by 9999 tall, as Microsoft advises.",
					"If the sheet runs to several pages, repeat the header row. Choose Page Layout > Print Titles, and in Rows to repeat at top enter $1:$1 for row 1. The button is dimmed while you are editing a cell or have a chart selected, or when no printer is installed. The boxes are also unavailable while several sheets are selected."
				]
			},
			{
				"heading": "Export the whole workbook, one sheet or a selection",
				"paragraphs": [
					"Choose File > Save As or Save a Copy, pick PDF as the file type, then open Options. Under Publish what you can choose the selected cells, the active sheets or the entire workbook.",
					"For a range you will export again, select it and choose Page Layout > Print Area > Set Print Area. The print area is saved with the workbook. If you set several areas, each one lands on its own page.",
					"Page setup can differ from sheet to sheet. Before you export an entire workbook, check the width setting on every tab."
				]
			},
			{
				"heading": "If a column is still missing or cut off",
				"paragraphs": [
					"First look for an old print area. If one was set before the last columns were added, Excel leaves those columns out. Use Page Layout > Print Area > Clear Print Area, or tick Ignore print areas in the PDF options.",
					"Next look for manual page breaks. Excel ignores them when Fit to is on, but they still split the sheet at 100 percent or any other fixed percentage. Page Layout > Breaks > Reset All Page Breaks removes them.",
					"Then check for a mix of A4 and Letter. Excel has a setting under File > Options > Advanced, in the General section, called Scale content for A4 or 8.5 x 11\" paper sizes, which adjusts output between the two. If the PDF page size is not the one you chose, clear that box and export again."
				],
				"toolRoutes": [
					"/pdf-page-dimensions"
				]
			},
			{
				"heading": "Why the text turns tiny, and what to do instead",
				"paragraphs": [
					"Excel shows the percentage it used in the Scale box on the Page Layout tab. Multiply it by your font size to know what the reader gets. At 45 percent, 11-point text comes out at about 5 points, which is hard to read on paper.",
					"Paper makes the biggest difference. Ignoring margins, A4 landscape is 1.41 times as wide as A4 portrait, and A3 landscape is exactly twice as wide. A sheet that needs 45 percent on A4 portrait therefore needs about 64 percent on A4 landscape, giving 7-point text, or 90 percent on A3 landscape, giving nearly 10-point text.",
					"A3 suits a PDF that will be read on a screen. If someone prints it on A4, the page shrinks to about 71 percent and the small text returns.",
					"When A3 is not an option, split the sheet on purpose. Set Width to 2 pages, then use Print Titles > Columns to repeat at left for the name or ID column. Each half then still shows which row belongs to whom."
				]
			},
			{
				"heading": "Excel for the web, Google Sheets and LibreOffice",
				"paragraphs": [
					"In Excel for the web, choose File > Print. The page setup pane lets you choose what to print, the orientation, the paper size and the scaling. Pick the option that fits all columns on one page, select Print, then choose Save as PDF in the browser's own print window. Microsoft says the web version cannot add page breaks or repeat header rows, so open the file in the desktop app for those.",
					"In Google Sheets, choose File > Print. Select the current sheet, the workbook or the selected cells, then set the paper size, choose Landscape and set Scale to Fit to width. To repeat a header, freeze that row first, then tick Repeat frozen rows under Headers & footers. Click Next. Chrome opens its print window, where you can save as PDF, while Firefox and Safari download the PDF directly.",
					"In LibreOffice Calc, open Format > Page Style. Choose Landscape on the Page tab. On the Sheet tab, set Scaling mode to Shrink print range(s) to width/height, enter 1 for the width and switch off the height box. Repeated rows are under Format > Print Ranges > Edit. Then use File > Export As > Export as PDF.",
					"LibreOffice also has a Whole sheet export option in that PDF window. It puts each sheet on one page made exactly as large as the sheet, which works well on a screen. It also ignores print ranges and includes hidden sheets, so check the file before you send it."
				]
			},
			{
				"heading": "On a phone",
				"paragraphs": [
					"In Excel for iPhone, tap the File button, then Export, then PDF. To control the layout, open Print instead, where the layout options include orientation, paper size, scaling and what to print.",
					"Excel for Android offers the same four choices on its Print screen. On the Android print screen that follows, choose Save as PDF as the printer. In the Google Sheets app, tap More, then Share & export, then Print. If the sheet needs repeated headers or a print area, set those on a computer."
				]
			},
			{
				"heading": "Without Excel: convert the sheet in your browser",
				"paragraphs": [
					"SopKit's Excel to PDF tool does the same job without a spreadsheet program. It reads an XLSX file in your browser, fits all columns to one page width, switches to landscape when the sheet is wide, and shows the scale and the resulting text size. You can choose A4, A3, Letter, Legal or Tabloid and put several sheets into one PDF.",
					"Column widths, merged cells, fills, borders, dates, percentages and currency formats are kept, and the heading row is repeated on every page. Charts, pictures, conditional formatting, print areas and Excel's own headers and footers are left out, and the text is set in one typeface. Hindi and other text the font does not cover is drawn as a picture, so you cannot select or search it.",
					"Use it for lists, tables and reports made of cells. If the sheet has charts or a logo, or has to look exactly as designed, use the export in Excel, Google Sheets or LibreOffice."
				],
				"toolRoutes": [
					"/xlsx-to-pdf"
				]
			}
		],
		"faqs": [
			{
				"question": "Why are the gridlines missing from my PDF?",
				"answer": "Excel does not print gridlines by default, even when you can see them on screen. Open the Page Setup window, go to the Sheet tab and tick Gridlines, or add real cell borders."
			},
			{
				"question": "What is the difference between Fit Sheet on One Page and Fit All Columns on One Page?",
				"answer": "Fit Sheet on One Page shrinks both the width and the height, so a long list becomes very small. Fit All Columns on One Page limits only the width and lets the rows continue on more pages."
			},
			{
				"question": "Can I repair a PDF whose columns are already split across pages?",
				"answer": "No, not cleanly. Go back to the workbook, set the width to one page and export again."
			},
			{
				"question": "Why did my page breaks stop working after I set Fit to?",
				"answer": "Excel ignores manual page breaks while Fit to is in use. Switch to Adjust to with a percentage if you need the breaks to fall in exact places."
			}
		]
	},
	{
		"slug": "lumpsum-vs-sip-which-gives-more",
		"title": "Lumpsum vs SIP: Which Gives More, and When",
		"description": "A lump sum wins when prices rise steadily; a SIP wins when they fall and recover. Worked rupee examples, how XIRR misleads, and a way to choose between them.",
		"date": "2026-12-29",
		"readTimeMinutes": 7,
		"featuredToolRoutes": [
			"/lumpsum-calculator",
			"/sip-calculator",
			"/step-up-sip-calculator",
			"/cagr-calculator"
		],
		"intro": "If prices rise steadily, a lump sum gives more than a SIP of the same total, because all the money is invested from the first day. If prices fall after you start and then recover, the SIP gives more, and nobody can know beforehand which will happen. This guide works through both cases in rupees, shows why a SIP's percentage return is easy to misread, and puts a price on spreading money over several months. Every return used is an assumption, and this is general information, not advice.",
		"sections": [
			{
				"heading": "Why a lump sum wins when returns are steady",
				"paragraphs": [
					"Take ₹6,00,000, five years, and a fund that grows at exactly 10% a year without a single bad month.",
					"Lump sum: ₹6,00,000 on day one becomes ₹9,66,306, a gain of ₹3,66,306.",
					"SIP: ₹10,000 at the start of each of 60 months becomes ₹7,71,717, a gain of ₹1,71,717.",
					"The fund and the rate are the same. Only the time differs. The first SIP instalment grows for 60 months and becomes ₹16,105, while the last grows for one month and becomes ₹10,080. On average an instalment is invested for 30.5 months, about half as long as the lump sum.",
					"That comparison assumes the money waiting for the SIP earns nothing. If you had the full ₹6 lakh on day one and the waiting part earned 6% a year, you would end with ₹8,76,413. The lump sum's lead shrinks from ₹1,94,589 to ₹89,893.",
					"Check the method when you compare two calculators. The lumpsum calculator here applies the exact yearly rate to both sides. The SIP calculator divides the yearly rate by 12, a common convention that compounds to 10.47% a year, so it shows ₹7,80,824 for the same SIP. The extra ₹9,107 comes from the formula, not from the SIP."
				],
				"toolRoutes": [
					"/lumpsum-calculator",
					"/sip-calculator"
				]
			},
			{
				"heading": "When a SIP does better, and when it does worse",
				"paragraphs": [
					"Now let prices move. Compare ₹10,000 invested at the start of each of 12 months with ₹1,20,000 invested in the first month, when a unit costs ₹100. Both are valued at the end of the year.",
					"Fall, then recovery: the price drops ₹5 a month to ₹70, then climbs ₹5 a month back to ₹100. The SIP buys 1,427.6 units at an average cost of ₹84.06, and they are worth ₹1,42,757. The lump sum bought 1,200 units and is back at ₹1,20,000.",
					"Rise, then fall: the price climbs ₹5 a month to ₹130, then drops back to ₹100. The SIP pays ₹114.31 a unit on average and ends at ₹1,04,980, a loss of 12.5%. The lump sum is again at ₹1,20,000.",
					"Fall with no recovery: the price slides evenly from ₹100 to ₹70. The SIP ends at ₹98,384 and the lump sum at ₹84,000. Both lose. The SIP loses less because much of its money went in later, at lower prices.",
					"The second case is the one usually left out. Putting equal amounts in at different prices always gives an average cost a little below the average price, but that is not a profit. You gain only if the final price is above your average cost, so a SIP that runs through a rise and ends in a fall can lose money while the fund itself is flat."
				],
				"toolRoutes": [
					"/lumpsum-calculator"
				]
			},
			{
				"heading": "Why SIP return percentages mislead",
				"paragraphs": [
					"One SIP can be described by several percentages, and they do not mean the same thing. Go back to the five-year example, where everything grew at 10% a year.",
					"Absolute return: 28.6% for the SIP and 61.1% for the lump sum. The lump sum looks twice as good, yet every rupee in both earned 10% a year. This figure ignores time.",
					"CAGR: entering ₹6,00,000, ₹7,71,717 and five years gives 5.16% a year for the SIP. That is too low, because CAGR treats all the money as invested for the full five years. It suits one amount in and one amount out.",
					"XIRR: the single yearly rate that takes every instalment, from its own date, to the final value. For this SIP it gives 10%, the true rate. In Excel or Google Sheets, list each instalment as a negative amount with its date, add today's value as a positive amount, and use the XIRR function.",
					"XIRR has a trap of its own over short periods. In the fall-and-recovery year above, the SIP's XIRR is 36.8%, but the gain is ₹22,757 on ₹1,20,000, or 19.0%. The instalments had been invested for only 6.5 months on average, and XIRR stretches that result to a full year. Over the same 12 months the fund itself returned zero.",
					"So a high SIP return tells you about the path of prices and the dates of the instalments as well as the fund. Before comparing two figures, make sure both cover the same dates, use the same measure, and come with the gain in rupees."
				],
				"toolRoutes": [
					"/cagr-calculator"
				]
			},
			{
				"heading": "What it costs to spread a lump sum",
				"paragraphs": [
					"If you already have the money, spreading it has an expected cost that you can estimate in one line.",
					"Expected cost: amount × (fund return - parking return) × (number of months - 1) ÷ 24.",
					"For ₹6 lakh in six monthly parts, assuming 10% a year in the fund and 6% where the rest waits, that is ₹6,00,000 × 4% × 5 ÷ 24 = ₹5,000. Worked month by month it is ₹4,883. Over 12 parts it is ₹11,300, more than double.",
					"In return you get some protection. If the price falls 20% evenly over those six months, investing at once loses ₹1,20,000 and spreading loses ₹66,898. If it rises 20% evenly instead, spreading leaves you ₹46,108 behind.",
					"The protection ends with the last instalment. From then on all the money is in the market, and a fall the next month hurts nearly as much as if you had invested on day one. If the waiting money sits in another mutual fund, each transfer out is also a sale that can create a taxable gain."
				]
			},
			{
				"heading": "A simple way to decide",
				"paragraphs": [
					"Money that arrives monthly: there is no lump sum to compare. Holding it back to invest a larger amount later only delays it. If your income rises, you can raise the instalment as well: ₹10,000 a month, raised 10% every year, puts in ₹7,32,612 over five years instead of ₹6,00,000.",
					"Money you will need soon: neither method fixes a short horizon. If a 20% fall just before the date would break your plan, the first question is whether the money belongs in that fund at all.",
					"Money in hand for the long term: compare two rupee figures, the expected cost of spreading and the early loss you could sit through. On ₹6 lakh, those were about ₹5,000 and ₹1,20,000. If a loss of that size would not make you sell, the arithmetic favours investing now. If it would, a short spread is the price of staying invested.",
					"If you do spread, write down the dates and amounts first and keep to them. Stopping because prices fell skips the cheaper units, which are the reason for spreading."
				],
				"toolRoutes": [
					"/step-up-sip-calculator",
					"/lumpsum-calculator"
				]
			}
		],
		"faqs": [
			{
				"question": "Does a SIP reduce risk compared with a lump sum?",
				"answer": "Only through the money that has not gone in yet. The units a SIP already holds fall by the same percentage as a lump sum in the same fund."
			},
			{
				"question": "Is a SIP's XIRR comparable with a fund's CAGR?",
				"answer": "Not directly. CAGR describes money invested for the whole period, while XIRR also depends on when each instalment went in. In the fall-and-recovery example the fund returned 0% and the SIP's XIRR was 36.8%."
			},
			{
				"question": "Why does my SIP show a lower gain than the fund's advertised return?",
				"answer": "Most of your instalments have been invested for less time than the advertised period. At a steady 10% a year, a 12-month SIP shows a gain of only 5.3% on the money put in."
			},
			{
				"question": "Over how many months should I spread a lump sum?",
				"answer": "There is no correct number. The expected cost grows with every extra month, so choose the shortest period that would keep you from selling after an early fall."
			}
		]
	},
	{
		"slug": "microphone-not-working-how-to-test-and-fix",
		"title": "Microphone Not Working: How to Test and Fix It",
		"description": "Nobody can hear you on calls? Find the cause, fastest check first: mute switches, wrong input, browser and system permission, busy apps and Bluetooth.",
		"date": "2026-12-29",
		"readTimeMinutes": 7,
		"featuredToolRoutes": [
			"/mic-test",
			"/speaker-test",
			"/webcam-test",
			"/voice-recorder"
		],
		"intro": "If nobody can hear you on a call, check for a mute switch, then run a microphone test in your browser. The result tells you whether the fault is the call app, the chosen input, a blocked permission, another program or the microphone itself. The checks below run from fastest to slowest, so drivers come last. Menu paths were compared with the makers' own documentation in December 2026.",
		"sections": [
			{
				"heading": "Fastest check: is something muted?",
				"paragraphs": [
					"Look at the mute button in the call window, then at the hardware. A mute switch can leave the microphone listed as normal while it sends nothing, which is why the settings can look right and still be useless.",
					"Headset: check the mute switch on the cable or ear cup.",
					"Laptop keyboard: look for a key with a microphone symbol. On several Lenovo ThinkPads a lit light on that key means the microphones are muted, not that they are on.",
					"AirPods: on AirPods 3, 4, 5 and Pro, one press of the stem during a call mutes or unmutes you.",
					"Closed MacBook: MacBooks with Apple silicon or the T2 chip disconnect the built-in microphone in hardware when the lid is shut. If yours runs closed on a desk, no setting brings that microphone back, so choose another one."
				]
			},
			{
				"heading": "Run a test and read the result",
				"paragraphs": [
					"Open the Mic Test, press Start mic test, allow access and talk at your normal volume. Then record a short clip and play it back. The meter shows that sound arrives. The playback is closer to what other people hear.",
					"Hearing you: the microphone and the browser permission work. That points to the call app, so check its choice of input first.",
					"Very quiet: the loudest sounds stay under -30 dBFS. Move closer or raise the input volume, and make sure you are not talking to a laptop microphone across the desk.",
					"Silent or no signal: the browser opened the device, but no sound comes from it. Suspect a mute switch, the wrong input or a dead microphone.",
					"Access is blocked: the site, the browser or the system said no. Go to the two permission sections.",
					"No microphone found: the system offers no input at all. Reconnect the device, straight into the computer rather than through a hub.",
					"The microphone could not be opened: permission is fine, but another program or the driver is in the way.",
					"The test has one limit. On a Mac every app has its own microphone switch, so a pass in Chrome does not prove that the Zoom or Teams app is allowed to listen."
				],
				"toolRoutes": [
					"/mic-test"
				]
			},
			{
				"heading": "Choose the right microphone in both places",
				"paragraphs": [
					"The system has a default input, and a call app can keep its own choice. Plug in a webcam or a monitor with a microphone and the two may point at different devices. Check both.",
					"Windows 11: open Start > Settings > System > Sound and pick the device under Input.",
					"macOS: open Apple menu > System Settings > Sound > Input and select the device. The input volume slider is on the same screen.",
					"Google Meet: select the arrow next to the microphone icon and choose the microphone. The bar moves when Meet hears you.",
					"Microsoft Teams: open Settings and more > Settings > Devices and use the Microphone menu. Make a test call is on the same screen.",
					"Chrome: open More > Settings > Privacy and security > Site settings > Microphone. The menu there sets the default microphone for websites."
				]
			},
			{
				"heading": "Unblock the site in your browser",
				"paragraphs": [
					"If you once chose to block a site, the browser remembers it and does not ask again. Change the saved answer, then reload the page.",
					"Chrome on a computer: go to More > Settings > Privacy and security > Site settings > Microphone. Select the site under the not allowed list and change it to Allow.",
					"Firefox: go to Settings > Permissions and data (Privacy & Security in older versions), open Microphone under Permissions and set the site to Allow.",
					"Safari on a Mac: go to Safari > Settings > Websites > Microphone and set the site to Ask or Allow.",
					"Chrome on Android: go to More > Settings > Site settings > Microphone. If the site is listed under Blocked, tap it and allow it.",
					"Safari on iPhone: go to Settings > Apps > Safari > Microphone and choose Ask or Allow. For one site, open it, tap the page menu, then Website Settings.",
					"On a work or school computer an administrator can lock these settings. In that case only the IT team can change them."
				]
			},
			{
				"heading": "Check the system privacy switch",
				"paragraphs": [
					"The system can refuse the browser or the call app even when the website is allowed.",
					"Windows 11: go to Start > Settings > Privacy & security > Microphone. Turn on Microphone access, Let apps access your microphone and Let desktop apps access your microphone. Desktop programs are not listed one by one, so a missing entry is normal.",
					"macOS: go to System Settings > Privacy & Security > Microphone and turn on the switch for the browser and for each call app. Then quit and reopen the app.",
					"Android: go to Settings > Security & privacy > Privacy > Privacy controls and turn on Microphone access. Then check Settings > Apps > your app > Permissions. The microphone tile in Quick Settings also cuts off every app at once.",
					"iPhone: go to Settings > Privacy & Security > Microphone and turn on the app. If Chrome is off here, a website may show no permission prompt at all."
				]
			},
			{
				"heading": "Close the program that holds the microphone",
				"paragraphs": [
					"Quit other call apps, recorders and browser tabs that use the microphone, then try again. Quit them fully, because closing a window can leave the program running in the tray or menu bar.",
					"Windows lets a program take exclusive control of a microphone, which can cut off programs already using it. To prevent that, run mmsys.cpl, open the Recording tab, select the microphone, then Properties > Advanced, and clear Allow applications to take exclusive control of this device.",
					"To see who is listening on a phone, tap the green indicator on Android, or open Control Center on an iPhone, which shows when an app has recently used the microphone."
				]
			},
			{
				"heading": "Bluetooth: heard, but it sounds like a phone line",
				"paragraphs": [
					"Classic Bluetooth uses one mode for good stereo playback and another for two-way calls. When an app opens the headset microphone, Windows moves the headset to the Hands-Free Profile: mono, at 8 or 16 kHz. Apple describes the same switch on the Mac. Nothing is broken, and the sound recovers when the microphone closes.",
					"The fix is to keep the headset for listening and choose the laptop or a USB microphone as the input. Other people will then hear the better microphone. On Windows your own playback may stay in call quality, because Microsoft lists call audio itself as a second reason to use that mode."
				]
			},
			{
				"heading": "Slowest checks: hardware and drivers",
				"paragraphs": [
					"Test without a browser. In Windows 11, open Settings > System > Sound, select the arrow beside the microphone and press Start test. If that is silent too, try the microphone on another device. A microphone that fails on both has failed.",
					"Reinstall the driver only when Windows does not detect the microphone. In Device Manager, open Sound, video and game controllers, right-click the audio device, choose Uninstall device and restart.",
					"On an iPhone, take off the case and any film, clear the openings and record a Voice Memo while speaking at the bottom of the phone. If it is still unclear, Apple's next step is service."
				],
				"toolRoutes": [
					"/voice-recorder"
				]
			},
			{
				"heading": "What does not help",
				"paragraphs": [
					"Raising the input volume does nothing when the test shows no signal, because there is nothing to make louder. Reinstalling the browser does not turn on a system privacy switch. Reinstalling audio drivers is wasted time when the browser already hears you. Waiting for a permission prompt does not work once a site is blocked."
				]
			}
		],
		"faqs": [
			{
				"question": "Why does my microphone work in a test but not in Zoom, Teams or Meet?",
				"answer": "The call app is probably using another input, or the system has not allowed that app to use the microphone. Choose the microphone inside the app, then check the app's own switch in the system privacy settings."
			},
			{
				"question": "Why is there no permission prompt?",
				"answer": "Either you blocked the site earlier, or the system blocks the browser, so the browser never asks. Browsers also refuse microphone access on pages that do not use https."
			},
			{
				"question": "Why do I sound bad only with Bluetooth earbuds?",
				"answer": "Using their microphone puts the earbuds into call mode, which is mono and carries less detail. Keep the earbuds for listening and select a built-in or USB microphone as the input."
			},
			{
				"question": "Is my voice uploaded when I use the Mic Test?",
				"answer": "No. The level meter and the recorded clip are handled in your browser and are not sent to SopKit."
			}
		]
	},
	{
		"slug": "open-heic-files-on-windows-android-and-convert",
		"title": "Open HEIC Files on Windows and Android, or Convert Them",
		"description": "Open iPhone HEIC photos on Windows 11, Windows 10, Android and Mac, make the iPhone send JPG instead, and see what is lost when you convert.",
		"date": "2026-12-29",
		"dateModified": "2026-12-30",
		"readTimeMinutes": 7,
		"featuredToolRoutes": [
			"/heic-converter",
			"/heic-to-pdf",
			"/exif-reader"
		],
		"intro": "A .heic file is an ordinary photo, usually from an iPhone, saved in a compact format that many Windows PCs and some Android phones cannot open. On Windows you can add support with two extensions from the Microsoft Store, and on any device you can convert the photo to JPG in a browser instead. If the photos come from your own iPhone, one setting stops the problem for every new picture.",
		"sections": [
			{
				"heading": "What a HEIC file is",
				"paragraphs": [
					"HEIF is a standard container for images. HEIC is the common version of it, in which the picture is compressed with HEVC, the same method used for H.265 video. That is why Windows asks for a video extension before it will show you a photo.",
					"Apple has used the format since iOS 11, on iPhone 7 and later, because it takes less storage than JPEG at the same visual quality. Renaming photo.heic to photo.jpg does not convert anything. The contents stay the same, and a website that checks the file will still refuse it."
				]
			},
			{
				"heading": "Windows 11 and Windows 10: you need two parts",
				"paragraphs": [
					"The first part is HEIF Image Extension, also written HEIF Image Extensions, which is free in the Microsoft Store. Many guides stop there, but its Store page says the HEVC Video Extensions package must also be installed to view .heic files.",
					"That second part is a paid app. On 29 December 2026 the Microsoft Store listed HEVC Video Extensions at $0.99 in the United States and ₹74 in India. Close and reopen the Photos app after installing both.",
					"Older guides recommend a free copy called HEVC Video Extensions from Device Manufacturer. Its page still exists, but on the same date the Store was not offering it for download. It is meant for PC makers, and your computer may already include it. So install the free HEIF part first, try a photo, and pay only if Windows still asks for HEVC. Avoid copies of the codec from sites you do not know.",
					"Once photos open, you can also convert them without another program. Right-click the file, choose Open with > Paint, then use Save as and pick JPEG picture.",
					"If you would rather install nothing, Microsoft says HEIC photos can be viewed on the OneDrive website in any browser. Do not count on OneDrive to convert them, though. An older Microsoft page suggests that it does, while the current OneDrive help says its iPhone app uploads photos in their original format."
				]
			},
			{
				"heading": "Android, Mac and web apps",
				"paragraphs": [
					"Android can decode HEIF from version 9 onwards, but Google's developer documentation marks it as optional for each device. That explains why the same photo opens on one phone and not on another. Try Google Photos first, since Google lists .heic and .heif among the types it accepts. If the photo still does not open, convert it.",
					"On a Mac with macOS High Sierra or later, HEIC opens in Photos and Preview. To convert, choose File > Export and pick JPEG. In Finder you can Control-click a photo and choose Quick Actions > Convert Image.",
					"In a web browser, only Safari 17 and later displays HEIC. Chrome, Edge and Firefox do not, which is why an upload page may show a blank preview. A web app can still accept the file if it brings its own decoder."
				]
			},
			{
				"heading": "Make the iPhone produce or send JPG",
				"paragraphs": [
					"For every new photo, open Settings > Camera > Formats and choose Most Compatible. The camera then saves JPEG photos and H.264 video. Photos you have already taken stay as HEIC, and new ones use more storage.",
					"To send one photo as JPG without changing the camera, open it in Photos, tap Share, then tap Options. Apple's choices there are Automatic, Current and Most Compatible, and the last one may convert the file to JPEG. This helps when you want to keep HEIC on the phone but a form or a friend needs JPG.",
					"For copying over a USB cable, open Settings > Apps > Photos and scroll to Transfer to Mac or PC. On older iOS versions, Photos is directly in Settings. Keep Originals always sends HEIC. Automatic lets the iPhone convert, but Apple says only that the files might be converted, so check the extension of the first few before you copy hundreds."
				]
			},
			{
				"heading": "What you lose when you convert",
				"paragraphs": [
					"Some quality goes, usually too little to notice. JPG is a lossy format, so the picture is compressed a second time. Convert once from the original rather than from a copy that has already been converted. The JPG will not necessarily be smaller, and at high quality it can be larger than the HEIC.",
					"Portrait mode control goes too. An iPhone can store a depth map with the photo, which is what lets you change the background blur later. A converter that redraws the picture, as SopKit's does, keeps only the blur you can see now. The extra brightness data that iPhones store for HDR screens is dropped in the same way.",
					"Motion and sound were never in the HEIC. A Live Photo is a still picture plus a separate video file, so converting the still gives you one frame.",
					"Date, location and camera details depend on the tool. SopKit's converter leaves them out unless you turn on Keep date, camera and place. That is good for privacy but means the new file does not record when and where it was taken. For all these reasons, keep the original HEIC and treat the JPG as a copy for sharing."
				],
				"toolRoutes": [
					"/exif-reader"
				]
			},
			{
				"heading": "Convert HEIC to JPG in the browser",
				"paragraphs": [
					"The HEIC to JPG Converter on SopKit brings its own decoder, so it does not need the Windows extensions. Add one or more photos and leave Save as on JPG; the conversion starts by itself. Quality starts at 90. The JPG can be larger than the HEIC, so lower the slider to about 75 if a form has a size limit. Several results can be downloaded together as a ZIP.",
					"The width and height in pixels stay the same. Conversion happens on your device, so the photos are not uploaded. Large photos need a lot of memory, so on an older phone work in small batches."
				],
				"toolRoutes": [
					"/heic-converter"
				]
			},
			{
				"heading": "Put several HEIC photos into one PDF for a form",
				"paragraphs": [
					"Read the form before you convert anything. If it asks for a passport-style photo, it usually wants a JPG. If it asks for a marksheet, an ID card or several pages of proof, one PDF is normally easier.",
					"SopKit's HEIC to PDF tool takes the photos directly, so there is no need to make JPG files first. Add them, put them in the order the form lists them, and rotate any that are sideways. A4 suits most Indian forms and US Letter suits American ones. The margin and orientation can be changed too.",
					"Check the expected size before you create the file. If it is above the form's limit, reduce the photo size first and the JPEG quality second, then open the PDF and make sure the smallest print is still readable.",
					"On a Mac you can do this without any website. Select the photos in Finder in the order you want, Control-click, and choose Quick Actions > Create PDF. The pages follow the order of selection."
				],
				"toolRoutes": [
					"/heic-to-pdf"
				]
			}
		],
		"faqs": [
			{
				"question": "Do I have to pay to open HEIC photos on Windows?",
				"answer": "Not always. The HEIF part is free and some PCs already include the HEVC part. If yours does not, you can pay for Microsoft's extension, view the photo on the OneDrive website, or convert it to JPG in a browser."
			},
			{
				"question": "Is HEIC better than JPG?",
				"answer": "For storage, yes, because it needs less space for the same visual quality. For sending files to other people and websites, JPG is safer because almost everything can open it."
			},
			{
				"question": "Will Most Compatible change my old photos?",
				"answer": "No. It affects only photos taken after you change the setting. Earlier photos stay as HEIC until you convert them or share them as JPEG."
			},
			{
				"question": "Can I turn a JPG back into the original HEIC?",
				"answer": "No. You can save a JPG as a new HEIC file, but the detail, depth data and metadata removed in the first conversion do not come back."
			}
		]
	},
	{
		"slug": "swp-vs-fd-monthly-income-how-long-money-lasts",
		"title": "SWP vs FD: Monthly Income and How Long ₹50 Lakh Lasts",
		"description": "FD interest or a mutual fund SWP for monthly income? See how long ₹50 lakh lasts at 6%, 8% and 10%, with rising withdrawals, bad early years and tax.",
		"date": "2026-12-29",
		"readTimeMinutes": 7,
		"featuredToolRoutes": [
			"/swp-calculator",
			"/fd-calculator-india",
			"/inflation-calculator",
			"/income-tax-calculator"
		],
		"intro": "A fixed deposit (FD) pays interest you can predict and leaves the deposit whole, while a systematic withdrawal plan (SWP) sells some of your mutual fund units every month and can run out. On ₹50 lakh, taking ₹30,000 a month lasts 28 years and 8 months if the fund grows a steady 6% a year and never runs out at a steady 8%, but three bad years at the start can empty it in about 18 years even when the average return is above 8%. The returns here are assumptions used to show the arithmetic, not forecasts, and this is general information, not advice.",
		"sections": [
			{
				"heading": "Where the monthly money comes from",
				"paragraphs": [
					"With an FD you lend the bank a fixed sum at a fixed rate. At an assumed 6.5% a year, ₹50 lakh earns ₹3,25,000 a year, or ₹27,083 a month. The amount credited is usually a little lower, because banks work out FD interest by the quarter and pay the monthly version at a discounted value. The rate holds only until the deposit matures; after that you renew at whatever the bank offers that day.",
					"With an SWP you choose the amount and the fund sells enough units on the chosen date to pay it. When the unit price is down, more units have to go. Part of every payment is growth and part is your own money coming back.",
					"Safety differs too. Deposit insurance covers up to ₹5 lakh per depositor in each bank, principal and interest together, so most of a ₹50 lakh deposit in a single bank sits above the limit. Mutual fund units have no such cover, and their value can fall on any day."
				],
				"toolRoutes": [
					"/fd-calculator-india"
				]
			},
			{
				"heading": "How long ₹50 lakh lasts at a steady return",
				"paragraphs": [
					"These results assume ₹50 lakh at the start, the same withdrawal at the end of every month, growth that compounds to exactly the stated yearly rate, and no tax or exit load. To repeat them in the SWP calculator, choose withdrawals at the end of each month and a period of 30 years; with withdrawals at the start, the first case ends in month 340.",
					"₹30,000 a month at 6%: the money runs out in month 344, after 28 years and 8 months.",
					"₹30,000 a month at 8%: it does not run out. After 20 years ₹62.35 lakh is left.",
					"₹30,000 a month at 10%: it does not run out. After 20 years ₹1.21 crore is left.",
					"₹40,000 a month: gone in month 194 at 6% (16 years 2 months) and month 255 at 8% (21 years 3 months). At 10%, ₹49.07 lakh is left after 20 years.",
					"₹50,000 a month: gone in month 138 at 6% (11 years 6 months), month 161 at 8% (13 years 5 months) and month 202 at 10% (16 years 10 months).",
					"The dividing line is one month's growth. In the first month ₹50 lakh grows by about ₹24,338 at 6%, ₹32,170 at 8% and ₹39,871 at 10%. Take less than that and the balance rises. Take more and it shrinks, slowly at first and then quickly.",
					"A deposit that earned 6% a year after tax, with ₹30,000 a month taken from it, would also be empty in month 344. What separates the two is how sure the return is and how it is taxed."
				],
				"toolRoutes": [
					"/swp-calculator"
				]
			},
			{
				"heading": "What rising prices do to the plan",
				"paragraphs": [
					"If prices rise 6% a year, which is an assumption, ₹30,000 paid 20 years from now buys what about ₹9,354 buys today. The ₹50 lakh in the FD is still there after 20 years, but it buys what ₹15.59 lakh buys now.",
					"An SWP can be raised to keep up, and that shortens its life sharply. Start at ₹30,000 a month and raise the withdrawal by 6% after every 12 payments:",
					"Fund grows 6% a year: gone in month 172 (14 years 4 months), half the 28 years 8 months of the flat withdrawal.",
					"Fund grows 8% a year: gone in month 201 (16 years 9 months), when the flat withdrawal never ran out.",
					"Fund grows 10% a year: gone in month 246 (20 years 6 months).",
					"An FD that pays out all its interest has no way to give this rise. To keep up with prices you would have to break into the deposit itself."
				],
				"toolRoutes": [
					"/swp-calculator",
					"/inflation-calculator"
				]
			},
			{
				"heading": "Same average return, two very different endings",
				"paragraphs": [
					"Funds do not grow by the same amount every year, and once you are withdrawing, the order matters. Take 20 years made of 17 years at +12% and three bad years of -20%, -10% and 0%. In any order the compound average is about 8.3% a year, and ₹50 lakh left alone grows to ₹2.47 crore. Now withdraw ₹30,000 a month.",
					"Bad years first: the money runs out in month 220, after 18 years and 4 months. Only ₹26.04 lakh is left after the third year, so the good years work on about half the money.",
					"Bad years last: ₹1.05 crore is left after 20 years.",
					"The same 8.3% every year: ₹70.10 lakh is left after 20 years.",
					"This is sequence-of-returns risk. Units sold cheaply in the early years are not there for the recovery. A calculator that uses one steady rate cannot show it, so treat a result of \"never runs out\" as the middle of a wide range. An FD does not carry this risk."
				]
			},
			{
				"heading": "How the tax differs in tax year 2026-27",
				"paragraphs": [
					"These rules are for resident individuals from April 2026 to March 2027, under the Income-tax Act, 2025. A 4% cess is added to the tax. Check the current rules before you file.",
					"FD interest: the whole amount is added to your income and taxed at your slab rate. On ₹3,25,000 at the 30% slab the tax with cess is ₹1,01,400, which leaves ₹18,633 a month. In the new regime, a rebate wipes out the tax if your total income, interest included, is ₹12 lakh or less.",
					"TDS on FD interest: the bank deducts 10% once the year's interest passes ₹50,000, or ₹1 lakh if you are 60 or older. It counts towards your final tax.",
					"Equity-oriented funds: only the gain inside each withdrawal is taxed. It is taxed at 20% on units held for 12 months or less. On older units the rate is 12.5%, and only on the part of the year's long-term gains from shares and equity funds above ₹1.25 lakh.",
					"Debt-heavy funds: if the fund keeps more than 65% in debt and money market instruments and you bought on or after 1 April 2023, the gain is taxed at your slab rate however long you hold.",
					"As an example, put ₹50 lakh into an equity-oriented fund in one go, assume a steady 8%, and withdraw ₹30,000 a month. The gains inside the first year's withdrawals add up to about ₹14,614, taxed at 20%. The second year's come to ₹40,198, under the limit. They pass ₹1.25 lakh only in the seventh year, when the tax with cess is about ₹2,255 if you have no other such gains.",
					"The tax is low partly because most of each early withdrawal is your own capital. Fund houses do not deduct TDS from a resident's capital gains, so paying this tax is your job."
				],
				"toolRoutes": [
					"/income-tax-calculator"
				]
			},
			{
				"heading": "Matching the option to the need",
				"paragraphs": [
					"An FD fits payments that must arrive in full, such as rent or medicine, and money you want to keep whole. You accept that prices rise, that the renewal rate may be lower, and that all the interest is taxable.",
					"An SWP fits when you can live with a balance that moves, can cut the withdrawal after a bad year, and want payments that can grow. The two can also be combined, with FD interest covering fixed bills.",
					"Before starting an SWP, run three tests. Divide a year's withdrawals by the amount invested; ₹30,000 a month from ₹50 lakh is 7.2%. Lower your assumed return by two points, which in the first example turns \"never\" into 28 years 8 months. Then switch on a yearly increase. Also check the fund's exit load on units sold early."
				],
				"toolRoutes": [
					"/swp-calculator"
				]
			}
		],
		"faqs": [
			{
				"question": "How much can I withdraw each month from ₹50 lakh without reducing it?",
				"answer": "At a steady 8% a year, about ₹32,170 a month; at 6%, about ₹24,338. Real returns vary from year to year, and an unchanged ₹50 lakh still loses buying power."
			},
			{
				"question": "What monthly interest does a ₹50 lakh FD pay?",
				"answer": "Before tax, ₹27,083 a month at 6.5% and ₹29,167 at 7%. The bank's monthly payout is slightly less because it is a discounted share of the quarterly interest."
			},
			{
				"question": "Is SWP income guaranteed?",
				"answer": "No. The payment stays fixed only while there are units left to sell. In the 6% example the last payment, in month 344, is ₹11,490 instead of ₹30,000, and then payments stop."
			},
			{
				"question": "Do I pay tax on the full SWP amount?",
				"answer": "No. Each withdrawal is a sale of units, so only the difference between their sale price and what you paid for them is taxed as a capital gain."
			}
		]
	},
	{
		"slug": "what-grade-do-i-need-on-my-final-exam",
		"title": "What Grade Do I Need on My Final Exam? Formula and Examples",
		"description": "The score you need on a final exam, with worked examples for percentage, weighted and points courses, plus dropped tests and weights that miss 100%.",
		"date": "2026-12-29",
		"readTimeMinutes": 8,
		"featuredToolRoutes": [
			"/final-grade-calculator",
			"/grade-calculator",
			"/pomodoro-timer"
		],
		"intro": "Take the course grade you want, subtract your current grade multiplied by the share of the course already marked, then divide by the weight of the final. With 82.4% now, a final worth 30% and a target of 85%, that is (85 − 82.4 × 0.70) ÷ 0.30, so you need 91.1%. The sum changes when a mark is missing, when weights do not reach 100, or when the final replaces a test, so each of those has its own example below.",
		"sections": [
			{
				"heading": "The formula, and a quicker version",
				"paragraphs": [
					"Score needed = (target − current × (1 − w)) ÷ w, where w is the weight of the final as a decimal. A final worth 25% has w = 0.25.",
					"The same sum can be done from the gap between your target and your current grade: score needed = target + gap × (1 − w) ÷ w. The last part is a fixed multiplier for each weight. It is 9 for a 10% final, 4 for 20%, 3 for 25%, 2.33 for 30%, 1.5 for 40% and 1 for 50%.",
					"That multiplier also shows how far a small error travels. With a 20% final, a current grade that is out by 1 point moves the answer by 4 points, so use the unrounded grade from your gradebook.",
					"Check what your current grade includes. Ohio State's guide to its Canvas site says the default figure counts only graded assignments, so work you never handed in may be missing from it until the instructor records a zero."
				],
				"toolRoutes": [
					"/final-grade-calculator"
				]
			},
			{
				"heading": "Example 1: a percentage course",
				"paragraphs": [
					"Your grade before the final is 82.4%, the final is worth 30%, and you want 85%.",
					"The marked 70% of the course has already earned 82.4 × 0.70 = 57.68 points. You need 85 − 57.68 = 27.32 more from an exam that can give at most 30. Then 27.32 ÷ 0.30 = 91.07, which you should round up to 91.1%.",
					"The gap version agrees. The gap is 2.6, and 2.6 × 0.70 ÷ 0.30 = 6.07, so the answer is 85 + 6.07 = 91.07."
				]
			},
			{
				"heading": "Example 2: weighted categories with a missing mark",
				"paragraphs": [
					"Homework is 20% of the course and you have 91. Quizzes are 10% and you have 84. The midterm is 25% and you have 76. The project is 15% and has not been marked. The final is 30%, and you want 80%.",
					"The marks already banked are 91 × 0.20 + 84 × 0.10 + 76 × 0.25 = 18.2 + 8.4 + 19 = 45.6 points. A gradebook that ignores unmarked work divides that by the 55% marked so far and shows 82.9%.",
					"Putting 82.9% into the formula with a 30% final gives 73.2%. That answer quietly assumes the project will also score 82.9%.",
					"Project scores 90: it adds 13.5 points, and you need (80 − 59.1) ÷ 0.30 = 69.7% on the final.",
					"Project scores 70: it adds 10.5 points, and you need (80 − 56.1) ÷ 0.30 = 79.7%.",
					"Project never handed in: it adds nothing, and you would need (80 − 45.6) ÷ 0.30 = 114.7%, which is out of reach.",
					"Here each project mark is worth half a mark on the final, because 15 is half of 30. If the project is still open, it may be the cheaper place to find points."
				]
			},
			{
				"heading": "Example 3: a points-based course",
				"paragraphs": [
					"You have 437 of the 500 points marked so far, the final is worth 150, and you want 85% overall.",
					"The course total is 650 points, and 85% of that is 552.5. You need 552.5 − 437 = 115.5 points, which is 115.5 ÷ 150 = 77% on the final. For 90% you would need 585 − 437 = 148 of the 150 points, or 98.7%.",
					"A common slip is to call this a 30% final because 150 is 30% of 500. Its real share is 150 ÷ 650 = 23.1%. Using 30% in the formula would have told you 79.4% when 77% is enough."
				]
			},
			{
				"heading": "When a target is impossible or already safe",
				"paragraphs": [
					"Work out your floor and ceiling first. The floor is your grade if you score 0 on the final, and the ceiling is your grade if you score 100. In Example 1 the floor is 57.68% and the ceiling is 87.68%, so a 90% finish is not possible with the final alone.",
					"If the formula gives more than 100, look for unmarked work, extra credit or a rounding rule in the syllabus. Otherwise, aim for the next grade boundary down. In Example 1, an 80% finish needs 74.4%.",
					"If it gives 0 or less, the target is safe on arithmetic alone. Read the syllabus before you relax. The University of British Columbia's science calendar, for example, says that some courses require a pass on the final exam to pass the course."
				]
			},
			{
				"heading": "When the weights do not add up to 100",
				"paragraphs": [
					"Suppose the syllabus lists homework 20%, midterm 25%, project 15% and final 30%. That is 90%. With scores of 90, 78 and 84 you have banked 18 + 19.5 + 12.6 = 50.1 points, and you want 80%.",
					"If the instructor scales the weights up to 100, you need (80 × 0.90 − 50.1) ÷ 0.30 = 73%. If the other 10% is a category you have not noticed, such as participation, and you earn nothing in it, you need (80 − 50.1) ÷ 0.30 = 99.7%. Ask which one applies, because no calculator can tell from the numbers.",
					"Canvas does its own version of this. Its instructor guide says that when a category has no graded items, the remaining categories are divided by their combined weight. Weights above 100 are different. The University of Illinois guide to Canvas says they should total 100% unless extra credit is being given, so do not scale 105% down to 100 without checking."
				],
				"toolRoutes": [
					"/grade-calculator"
				]
			},
			{
				"heading": "When the final replaces your lowest test",
				"paragraphs": [
					"Say homework is 20% and you have 92, three tests are worth 15% each and you scored 78, 62 and 85, and the final is 35%. You want 80%.",
					"Without a replacement rule you have 18.4 + 11.7 + 9.3 + 12.75 = 52.15 points, and you need (80 − 52.15) ÷ 0.35 = 79.6%.",
					"With the rule, drop the 62 and let the final fill its 15% as well. You have 42.85 points, the final now carries 35 + 15 = 50%, and you need (80 − 42.85) ÷ 0.50 = 74.3%. That is above 62, so the swap does happen and the answer holds.",
					"If your answer comes out below the test being replaced, the swap would not help, so go back to the ordinary formula. Check the wording too. Some instructors replace the lowest test only when that raises your grade, and others may replace it either way."
				],
				"toolRoutes": [
					"/final-grade-calculator"
				]
			},
			{
				"heading": "Turning the number into a study plan",
				"paragraphs": [
					"Sit a past paper or practice test under exam conditions and compare the score with the one you need.",
					"With several finals, weigh each gap by what it buys. Suppose Course A needs 96 on a 20% final and you are scoring 80 in practice, while Course B needs 74 on a 40% final and you are scoring 68. One extra exam mark adds 0.2 to the course grade in A and 0.4 in B, and B is 6 marks short, not 16. Unless A matters more for another reason, B gets the first hours.",
					"Then spend those hours on questions. A 2013 review of ten study techniques gave its highest rating to practice testing and to spreading study over time, and a low rating to rereading and highlighting. Take a fresh practice score every few days and move time to the course whose gap is closing too slowly.",
					"The formula cannot say how likely you are to reach the score. Practice papers can be easier or harder than the real exam, so aim a few marks above the line."
				],
				"toolRoutes": [
					"/pomodoro-timer"
				]
			}
		],
		"faqs": [
			{
				"question": "What if I need more than 100 on the final?",
				"answer": "The target cannot be reached with the final alone. Work out your ceiling, which is current grade × (1 − w) plus the weight of the final in points, and aim for the highest grade boundary below it."
			},
			{
				"question": "Does an 89.5 round up to a 90?",
				"answer": "Only if your instructor or school says so. Use the exact cutoff as your target unless the syllabus states a rounding rule."
			},
			{
				"question": "What if the final counts as two test grades?",
				"answer": "Add it to the test average twice. With test scores of 78, 62 and 85 and a final of 80, the average becomes (78 + 62 + 85 + 80 + 80) ÷ 5 = 77."
			},
			{
				"question": "Can I use a letter grade as my current grade?",
				"answer": "Only for a rough answer. A B can cover ten points on some scales, and with a 20% final a 10-point spread in the current grade moves the score you need by 40 points."
			}
		]
	},
	{
		slug: "cgpa-to-gpa-conversion-guide-india-to-us",
		title: "CGPA to GPA Conversion: Indian 10-Point to US 4.0 Scale",
		description: "Turn an Indian CGPA into a US 4.0 GPA: why ÷ 10 × 4 often reads low, how WES and ECE work course by course, and when universities say not to convert.",
		date: "2026-12-30",
		readTimeMinutes: 8,
		featuredToolRoutes: ["/gpa-to-4-scale-converter", "/cgpa-calculator", "/sgpa-calculator"],
		intro: "There is no official formula for turning an Indian 10-point CGPA into a US 4.0 GPA, so wherever a form allows it, enter the CGPA exactly as printed and set the scale to 10. If you need a rough figure, an 8.0 CGPA is 3.2 by simple scaling (8 ÷ 10 × 4) and 3.5 on a chart that Educational Credential Evaluators (ECE), a US evaluation agency, presented at a 2016 conference. This guide explains that gap, works one marksheet three ways and sets out what named US universities ask for.",
		sections: [
			{
				heading: "The same CGPA on two conversions",
				paragraphs: [
					"In each line below, the first figure is CGPA ÷ 10 × 4. The second is from ECE's 2016 chart, which gives 4.00 for a CGPA of 9.0 or more and takes off 0.05 for every 0.1 below that.",
					"9.0 CGPA: 3.60 by scaling, 4.00 on the ECE chart.",
					"8.5 CGPA: 3.40 by scaling, 3.75 on the ECE chart.",
					"8.0 CGPA: 3.20 by scaling, 3.50 on the ECE chart.",
					"7.8 CGPA: 3.12 by scaling, 3.40 on the ECE chart.",
					"7.5 CGPA: 3.00 by scaling, 3.25 by the ECE pattern. The chart skips 7.5 but lists 7.6 as 3.30 and 7.4 as 3.20.",
					"7.0 CGPA: 2.80 by scaling, 3.00 on the ECE chart.",
					"6.0 CGPA: 2.40 by scaling, 2.50 on the ECE chart.",
					"Both give 2.00 at 5.0. For a bare pass the order flips. ECE reads a course grade of 4 as a US D, worth 1.0, while scaling turns it into 1.6.",
				],
			},
			{
				heading: "Why no single formula exists",
				paragraphs: [
					"Grade points stand for described levels of work. The University Grants Commission's 10-point guidelines call 10 Outstanding, 9 Excellent, 8 Very Good, 7 Good, 6 Above Average, 5 Average and 4 Pass. The US scale also attaches points to letters, but its usual top value, 4.0, is given for a plain A.",
					"Dividing by 10 assumes the two ladders line up at every rung. It reserves a 4.0 for someone with a perfect 10 in every course, and it turns a Very Good 8 into 3.2, which sits between a US B (3.0) and B+ (3.33). That is why simple scaling often reads low for students with strong grades.",
					"US organisations that publish conversions do not agree either. Take a mark of 65 out of 100 from an Indian university. World Education Services (WES) training slides from November 2018 put 60 to 69 at a B. The University of Washington Graduate School's conversion chart puts everything from 60 to 100 at an A. Each is that organisation's own policy.",
				],
			},
			{
				heading: "What WES and ECE do with your marksheets",
				paragraphs: [
					"A WES Course-by-Course report lists every post-secondary subject you completed with a US semester credit and grade equivalent, then calculates a GPA on the 4.0 scale. WES's training slides show the sum: multiply each course's credits by its US grade points, add the results and divide by total credits. The CGPA printed on your transcript plays no part in that sum.",
					"The India scale in those 2018 slides is for marks. 70 to 100 is an A, 50 to 69 is a B, 35 to 49 is a C and anything lower is an F. The public WES pages checked for this guide in December 2026 did not show a current India table or one for 10-point grades. If a website prints an official WES CGPA table, look for its source.",
					"WES also has a free iGPA calculator. It asks for your name and contact details first, and WES says it is for informational purposes only.",
					"ECE's 2016 slides are more specific about 10-point grades. Grades of 10 and 9 become an A, 8 becomes an A or AB, 7 a B, 6 a B or BC, 5 a C and 4 a D. ECE calls its CGPA chart a shortcut and says it always recommends converting each course first. Its current policy may differ from a 2016 presentation.",
				],
			},
			{
				heading: "Worked example: one marksheet, three GPAs",
				paragraphs: [
					"The semester below, 16 credits in all, is made up for the sum.",
					"Mathematics: 4 credits, grade point 8.",
					"Data Structures: 4 credits, grade point 9.",
					"Digital Electronics: 3 credits, grade point 7.",
					"Physics: 3 credits, grade point 6.",
					"Communication Skills: 2 credits, grade point 10.",
					"The 10-point average is (32 + 36 + 21 + 18 + 20) ÷ 16 = 127 ÷ 16 = 7.94.",
					"Method 1, simple scaling: 7.94 ÷ 10 × 4 = 3.18.",
					"Method 2, by course with half grades: count an 8 as AB (3.5) and a 6 as BC (2.5). The US points are 14 + 16 + 9 + 7.5 + 8 = 54.5, and 54.5 ÷ 16 = 3.41.",
					"Method 3, by course with whole letters: count an 8 as A (4.0) and a 6 as B (3.0). The US points are 16 + 16 + 9 + 9 + 8 = 58, and 58 ÷ 16 = 3.63.",
					"The spread from 3.18 to 3.63 comes entirely from the conversion policy. For your own marksheet, open the Course by course tab of the CGPA to GPA Converter and enter the credits and grade point of each course. It opens with this example filled in and shows all three results.",
				],
				toolRoutes: ["/gpa-to-4-scale-converter"],
			},
			{
				heading: "What US universities ask you to enter",
				paragraphs: [
					"Stanford: the Graduate Admissions FAQ says to enter the GPA as it appears on your transcript, along with its scale, and not to convert it to 4.0. A WES evaluation is not required during the application, though admitted students may be asked for one.",
					"Ohio State: enter the cumulative average from your academic record and give the scale used, for example 9/10. If you have to work the average out yourself, do not convert the result to 4.0.",
					"Arizona State: use the scale on your transcripts and do not convert it. On a 10-point transcript, its junior/senior GPA is the average of semesters 5 to 8.",
					"UC Riverside: grades on submitted records must stay in their original format and must not be converted to a US scale.",
					"The University of Washington Graduate School is an exception. It asks for the GPA of your last two years and says it is best to convert it to the US system. All five pages were read on 30 December 2026. Departments can set their own rules, so check the programme page as well.",
				],
			},
			{
				heading: "How to state it on a CV and on forms",
				paragraphs: [
					"On a CV, always show the scale, as in CGPA 8.42/10. Add the degree class if your degree certificate prints one. A bare \"GPA 3.7\" suggests your university issued that number.",
					"If a US employer wants a 4.0 figure, label it as yours: CGPA 8.42/10 (about 3.7/4.0, self-calculated from ECE's 2016 chart).",
					"On a form with a scale menu, choose 10. If the field only accepts numbers up to 4.0, look for the programme's own instruction, then ask the admissions office. Failing that, use one method and name it in the additional information box.",
					"Check which attempts your CGPA counts. ECE's slides set a GPA of 2.03, worked from individual marksheets that included failed attempts, beside 3.17 from a consolidated statement showing best results. If you cleared backlogs, an evaluator who works from individual marksheets may reach a lower figure than you did.",
				],
			},
			{
				heading: "What the SopKit converter calculates",
				paragraphs: [
					"The CGPA to GPA Converter shows each method under its own name instead of one unexplained number. For a CGPA out of 10 it gives the linear figure (CGPA ÷ 10 × 4) and the figure from ECE's 2016 chart. A 7.94 gives 3.18 and 3.47, and a 6.5 gives 2.60 and 2.75. The chart ends at 5.0, so below that only the linear figure appears.",
					"The percentage mode is arithmetic as well: 80 percent gives 3.20. Beside it you see the US letter that ECE's 2016 slides and the WES slides from 2018 give to a single mark. Those letters are meant for one course at a time, not for a whole degree. Enter whichever figure your transcript prints.",
					"The Course by course tab is the closest to what an evaluator does, because it uses your credits and grade points. It is still an estimate. Only the evaluator or the university can tell you the GPA it will use.",
				],
				toolRoutes: ["/gpa-to-4-scale-converter"],
			},
		],
		faqs: [
			{
				question: "Is an 8 CGPA a 3.2 or a 3.5 GPA?",
				answer: "Both figures are in use. 8 ÷ 10 × 4 gives 3.2, and ECE's 2016 chart gives 3.5. A course-by-course evaluation could land on either side of 3.5, depending on your individual grades and credits.",
			},
			{
				question: "Does WES divide the CGPA by 10 and multiply by 4?",
				answer: "None of the WES pages checked for this guide describes that formula. They describe converting each course to a US grade and credit value, then averaging those by credits.",
			},
			{
				question: "Do I need a WES evaluation before I apply?",
				answer: "Only if the programme asks for one. Stanford, for example, says it is not required during the application but may be requested after admission. Programmes may also name a different evaluator.",
			},
			{
				question: "Should I turn my CGPA into a percentage first?",
				answer: "Not unless the form asks for a percentage. It adds a second approximation, because the CGPA to percentage rule also differs between Indian universities.",
			},
		],
	},
	{
		slug: "hindi-typing-inscript-vs-remington-vs-phonetic",
		title: "Hindi Typing: Inscript vs Remington vs Phonetic",
		description: "Which Hindi keyboard to learn for a typing test, how Mangal differs from Kruti Dev, how net speed is worked out, and what SSC, CPCT and railway notices say.",
		date: "2026-12-30",
		readTimeMinutes: 7,
		featuredToolRoutes: ["/hindi-typing-test", "/hindi-typing-tool", "/kruti-dev-to-unicode", "/unicode-to-kruti-dev"],
		intro: "Learn the layout your exam notification allows: Inscript or Remington GAIL for tests typed in Mangal, and the Remington typewriter layout for tests in Kruti Dev. If you may choose and have never typed Hindi, start with Inscript, because it is built into Windows. Phonetic typing suits messages, but it is missing from both official layout lists quoted below, from CPCT and SSC.",
		sections: [
			{
				heading: "What each layout does",
				paragraphs: [
					"A layout decides which character a key types. On the key charts published by CPCT, the D key types क in Remington and the halant (्) in Inscript.",
					"Inscript: The government standard, set by the Department of Electronics in 1986 and included in Indian Standard IS 13194. You type letters in the order they are spoken, so the vowel sign follows its consonant. किताब is K F L E Y.",
					"Remington GAIL: The Hindi typewriter arrangement. In Hindi Indic Input 3 you type the shapes from left to right as they look on paper, so the ि sign comes before its consonant and किताब is F D R K C. SIL's Remington GAIL keyboard has the same keys but wants ि after the consonant: D F R K C. Find out which software your exam uses.",
					"Remington CBI: The key chart in the Hindi Indic Input 3 guide is the same as for GAIL. The rule that changes is the order: in CBI you type ि after the consonant. If you pick CBI by mistake after practising GAIL there, that sign lands in the wrong place.",
					"Phonetic: You type Hindi words in English letters and software converts them. With Microsoft's Hindi Phonetic keyboard, bagicha becomes बगीचा. Some spellings fit two words: kam can be कम or काम, so you pick the one you mean from a list.",
				],
				toolRoutes: ["/hindi-typing-tool"],
			},
			{
				heading: "Mangal and Kruti Dev are fonts, not layouts",
				paragraphs: [
					"Mangal is a Unicode font. The file stores real Hindi characters, so the text stays Hindi in any font, email or web form. Inscript and Remington GAIL can both produce it, so a notice that only says Mangal has not told you which keys to learn.",
					"Kruti Dev is an older kind of font. The file stores ordinary English letters, and the font draws Hindi shapes in their place. Type किताब in Kruti Dev and the computer saves fdrkc, the keys you pressed.",
					"That is why copied Kruti Dev text turns into Latin letters. The new place does not have the font, so it shows what was stored all along. Changing the font to Mangal does not help, because the letters underneath are still English.",
					"To reuse such text you need a converter that swaps each code for a Unicode character and moves the ि sign and the र् mark to their new places. Convert the Hindi parts only, because English words in the same paragraph turn into meaningless Hindi. Then proofread the result against the original, above all quotation marks, colons and words that contain श or ष, where one code can stand for two things.",
				],
				toolRoutes: ["/kruti-dev-to-unicode", "/unicode-to-kruti-dev"],
			},
			{
				heading: "Add a Hindi keyboard to your device",
				paragraphs: [
					"Windows 11: Open Settings > Time & language > Language & region, choose Add a language and install Hindi. You get the Hindi Traditional keyboard, which is Inscript. For phonetic typing, open the three dots next to Hindi, then Language options > Add a keyboard > Hindi Phonetic. Windows key + Space switches keyboards.",
					"Remington on a computer: Microsoft's list of Windows keyboards has no Remington layout. SIL's free Remington GAIL keyboard, which runs in the Keyman app, adds it on Windows, macOS and Linux. SIL says Hindi Indic Input 3, which some older guides recommend, is no longer supported on Windows.",
					"macOS: Open System Settings > Keyboard, go to Text Input, click Edit, then the add button. Search for Hindi, select an input source and click Add. Switch from the Input menu in the menu bar, or press Control + Space.",
					"Android: In Gboard, tap the settings icon above the keys, then Languages > Add keyboard > Hindi, and pick a layout. Hold the space bar to switch. Practise for an exam on a physical keyboard, because a touch screen does not teach the same finger positions.",
					"To check which layout is active, press H. Inscript types प and Remington types ी. If Mangal is missing from your font list in Windows 11, add the optional feature called Devanagari Supplemental Fonts, which contains it.",
				],
			},
			{
				heading: "How gross and net speed are worked out",
				paragraphs: [
					"Gross speed counts everything you typed. Net speed takes your mistakes into account, and each exam body does that in its own way. Take one attempt: 300 Hindi words in 10 minutes, 30 of them wrong. Gross speed is 30 words per minute.",
					"CPCT and CBSE: Net speed is correct words divided by minutes. 270 ÷ 10 = 27 words per minute.",
					"Railway NTPC: The notice for CEN 05/2024 ignores mistakes up to 5% of the words typed, then removes ten words for every mistake left. Here 5% is 15, so 15 mistakes count: (300 − 150) ÷ 10 = 15 words per minute. The Hindi minimum was 25.",
					"SSC: The result depends on the percentage of mistakes. In the CHSL 2025 typing test for LDC and JSA posts, SSC allowed 7% for unreserved candidates and 10% for the other categories. A missing, extra or misspelt word is a full mistake. A spacing or punctuation error is a half mistake.",
					"The same typing scores 27 under one rule and 15 under another. So practise with your exam's rule in mind: where mistakes cost ten words each, slowing down a little can raise your score.",
				],
				toolRoutes: ["/hindi-typing-test"],
			},
			{
				heading: "Which layout does your exam allow?",
				paragraphs: [
					"These rules come from official documents as they stood in December 2026. They can change with each notification, so read the one for your own exam before you choose.",
					"CPCT (Madhya Pradesh): Remington GAIL or Inscript, both in Unicode, chosen in the application form. The rule book (2021, still linked on the CPCT site) sets 20 net words per minute as the Hindi pass mark in a 15-minute test.",
					"SSC CHSL: For LDC and JSA posts, the 2026 notice asks for 30 words per minute over 10 minutes and says that using any font except Mangal means failing the test. It does not name a layout. SSC's instructions for the CHSL 2021 skill test, held in January 2023, listed Inscript, Krutidev, Remington GAIL and Remington CBI.",
					"SSC CGL: The 2026 notice sets a data entry test of about 2,000 key depressions in 15 minutes. It mentions no Hindi font or layout.",
					"Railway NTPC: The CEN 05/2024 notice, dated 22 December 2025, says Hindi candidates must be familiar with Krutidev or Mangal, and must type at least 250 words in 10 minutes.",
					"Himachal Pradesh High Court: The August 2026 advertisement for district court clerks asks for 25 words per minute in Hindi using the Kruti Dev-10 font.",
				],
			},
			{
				heading: "If you are free to choose",
				paragraphs: [
					"Pick Inscript if you are starting from zero. It needs no extra software on Windows, and IS 13194 uses the same key arrangement for the other Indian scripts it covers.",
					"Pick Remington GAIL if you already type in Kruti Dev. The letters are on the same keys, and in Hindi Indic Input 3 the order is the same too: F D R K C gives किताब in both. In our Hindi typing test, choose Remington and leave Typewriter order on to practise that way, or switch it off for the order of the SIL keyboard. It also keeps you ready for posts that still ask for Kruti Dev.",
				],
			},
		],
		faqs: [
			{
				question: "Can I use phonetic typing in CPCT?",
				answer: "No. The CPCT site says the Hindi typing test offers Remington GAIL and Inscript in Unicode. A phonetic keyboard is not on the list.",
			},
			{
				question: "Is backspace allowed in Hindi typing tests?",
				answer: "It depends on the exam. CPCT lets you change what you typed, and SSC's CHSL 2021 skill test instructions allowed backspace and arrow keys. The railway notice for CEN 05/2024 says editing tools may not be used to correct mistakes.",
			},
			{
				question: "How many key depressions is 30 words per minute?",
				answer: "SSC's CHSL 2026 notice equates 30 words per minute in Hindi with about 9,000 key depressions an hour. That is five per word, or about 1,500 in a 10-minute test.",
			},
			{
				question: "Can I learn Remington by practising in Kruti Dev?",
				answer: "Mostly, yes. The letters are on the same keys. Digits, symbols and some joined letters differ, and a few Remington keyboards want ि after its letter instead of before it. So finish your practice in the font and keyboard your exam names.",
			},
		],
	},
];

export const getBlogArticleBySlug = (slug: string) => {
	return blogs.find((blog) => blog.slug === slug);
};
