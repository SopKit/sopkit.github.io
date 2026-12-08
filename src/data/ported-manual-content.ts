import type { ManualToolContent } from "@/data/tool-manual-content";
import portedExtraJson from "@/data/ported-manual-content-extra.json";

const PORTED_EXTRA_CONTENT = portedExtraJson as Record<string, ManualToolContent>;

export const PORTED_TOOL_CONTENT: Record<string, ManualToolContent> = {
	...PORTED_EXTRA_CONTENT,
	"sqlite-playground": {
		seoDescription: "Run SQL queries on local .sqlite, .db, and CSV datasets inside a sandboxed WebAssembly SQLite engine right in your browser.",
		whatItIs:
			"SQLite Playground brings an interactive SQLite engine compiled to WebAssembly directly inside a browser tab. You can open an existing `.sqlite`, `.sqlite3`, or `.db` database from disk, or start with an empty in-memory schema and load CSV files as tables.\n\n## Inspect, Query, and Export Databases Locally\n\nAll SQL parsing, indexing, joins, aggregations, and table mutations execute inside an isolated browser Web Worker using sql.js. No database snapshots leave your hardware, making it safe for customer CSV exports, financial ledgers, application logs, and mobile app databases.",
		features: [
			"Opens local SQLite 3 binaries directly in WebAssembly worker memory",
			"Imports CSV spreadsheets directly into queryable relational tables",
			"Runs multi-statement SQL queries with tabular previews and JSON/CSV export",
			"Inspects existing schema definitions, views, and index structures without external CLI tools",
		],
		howToUse: {
			name: "How to query a SQLite database locally",
			steps: [
				{
					name: "Load Database or Start Blank",
					text: "Drop an existing `.sqlite` or `.db` file, or begin directly with the starter tables in memory.",
				},
				{
					name: "Optionally Import CSV Data",
					text: "Attach a CSV file to generate a queryable SQLite table using its column headers.",
				},
				{
					name: "Execute SQL Statements",
					text: "Write `SELECT`, `JOIN`, `PRAGMA`, or migration queries and inspect result rows immediately.",
				},
			],
		},
		faqs: [
			{
				question: "Does SQLite Playground upload my `.db` file?",
				answer: "No. WebAssembly SQLite runs exclusively inside a browser Web Worker on your machine.",
			},
			{
				question: "Can I query CSV files with SQL?",
				answer: "Yes. Importing a CSV file populates a table so you can filter, group, and aggregate rows using standard SQLite syntax.",
			},
		],
	},
	"3d-model-viewer": {
		seoDescription: "Preview .glb, .obj, and .stl 3D meshes offline in WebGL. Inspect wireframe geometry, bounding extents, and download PNG snapshots.",
		whatItIs:
			"3D Model Viewer renders `.glb`, `.obj`, and `.stl` meshes directly inside your browser via WebGL and Three.js. Inspect topology, bounding box extents, vertex counts, and triangle totals before importing assets into game engines, CAD workflows, or 3D slicers.\n\n## Interactive Camera Presets and Wireframe Inspection\n\nSwitch between solid shaded geometry and wireframe overlays, jump to Perspective, Front, Top, or Right orthographic angles, orbit freely, and capture crisp PNG snapshots without installing desktop CAD packages.",
		features: [
			"Supports binary glTF (`.glb`), Wavefront `.obj`, and binary/ASCII `.stl` meshes",
			"Auto-normalizes camera framing cleanly around any bounding box scale",
			"Toggles live solid shading vs wireframe geometry and preset camera views",
			"Reports exact vertex, mesh, material, and triangle dimensions with PNG snapshot capture",
		],
		howToUse: {
			name: "How to inspect a 3D mesh in the browser",
			steps: [
				{
					name: "Select a 3D File",
					text: "Choose a `.glb`, `.obj`, or `.stl` file from your computer via drag-and-drop.",
				},
				{
					name: "Orbit and Inspect Wireframe",
					text: "Drag to orbit, scroll to zoom, or toggle between Solid and Wireframe shading.",
				},
				{
					name: "Save a Viewport Snapshot",
					text: "Download a transparent-free PNG screenshot from the current camera angle.",
				},
			],
		},
		faqs: [
			{
				question: "Which 3D mesh formats can I preview locally?",
				answer: "The viewer parses binary `.glb`, `.obj`, and both ASCII and binary `.stl` files offline.",
			},
			{
				question: "Can the viewer inspect geometry dimensions for 3D printing?",
				answer: "Yes. The stats panel reports width, height, depth bounding extents, vertex count, and polygon triangles.",
			},
		],
	},
	"mermaid-diagram-editor": {
		seoDescription: "Author Mermaid flowcharts, ER schemas, state charts, and Gantt schedules in a strict sandbox and export sanitized SVG or PNG.",
		whatItIs:
			"Mermaid Diagram Editor turns plain Mermaid diagram text into sharp SVG and PNG visuals inside a sandboxed renderer. Author software flowcharts, entity-relationship schemas, state machines, Gantt schedules, pie charts, and timelines with instant preview and clean vector export.\n\n## Strict Sandbox Rendering\n\nDiagram markup renders inside an isolated same-origin sandbox with `securityLevel: 'strict'` and DOMPurify SVG sanitization so active scripts, external image fetches, and interactive links are stripped automatically.",
		features: [
			"Renders flowcharts, ER diagrams, class diagrams, state charts, Gantt charts, and mindmaps",
			"Supports multiple built-in themes cleanly matching light and dark slides",
			"Strips untrusted external links, images, and scripts with DOMPurify",
			"Exports crisp scaled vector SVG alongside ready-to-paste raster PNG",
		],
		howToUse: {
			name: "How to create and export a Mermaid diagram",
			steps: [
				{
					name: "Author Mermaid Markup",
					text: "Write a flowchart, ER, Gantt, or state definition inside the text input panel.",
				},
				{
					name: "Choose a Visual Theme",
					text: "Pick default, dark, forest, or neutral styling to suit your documentation.",
				},
				{
					name: "Export SVG or PNG",
					text: "Render and download either scalable sanitized SVG artwork or high-resolution PNG.",
				},
			],
		},
		faqs: [
			{
				question: "Why are external URLs and script handlers disallowed in Mermaid syntax?",
				answer: "Strict sandbox isolation prevents pasted diagrams from making network calls or embedding unsafe script payloads.",
			},
			{
				question: "Can I embed exported diagrams into slides and GitHub docs?",
				answer: "Yes. Both sanitized SVG vectors and PNG downloads drop cleanly into documentation pages, slide decks, and wikis.",
			},
		],
	},
	"aes-encrypt": {
		seoDescription: "Encrypt and decrypt text locally with AES-256-GCM and 600,000 PBKDF2-SHA256 iterations using built-in browser WebCrypto.",
		whatItIs:
			"AES-256-GCM Text Encryption secures short messages, notes, and configuration snippets locally using the Web Cryptography API. Each encryption run derives an isolated 256-bit key via 600,000 PBKDF2-SHA256 iterations combined with a fresh random 16-byte salt and 12-byte GCM nonce.\n\n## Verifiable JSON Ciphertext Envelope\n\nOutput is encoded as a compact JSON envelope carrying the key-derivation salt, IV, and authentication tag so anyone with the matching passphrase can verify integrity and decrypt offline without any server keys.",
		features: [
			"Authenticated AES-256-GCM cipher prevents undetected payload tampering",
			"Derives unique per-message encryption keys using 600,000 PBKDF2-SHA256 rounds",
			"Generates fresh cryptographic 16-byte salts and 12-byte IVs per encryption",
			"Compatible with SopKit AES JSON envelopes completely inside browser memory",
		],
		howToUse: {
			name: "How to encrypt and decrypt text with AES-256-GCM",
			steps: [
				{
					name: "Select Encrypt or Decrypt Mode",
					text: "Switch between protecting plaintext notes and opening a JSON encrypted envelope.",
				},
				{
					name: "Enter Text and Passphrase",
					text: "Provide the secret passphrase used to derive the WebCrypto key locally.",
				},
				{
					name: "Copy or Share Ciphertext",
					text: "Copy the resulting JSON envelope safely; only someone with the passphrase can decrypt it.",
				},
			],
		},
		faqs: [
			{
				question: "What happens if I lose the passphrase?",
				answer: "Because keys are derived strictly from your passphrase and random salt in local memory, lost passphrases cannot be recovered.",
			},
			{
				question: "Why does encrypting the same text twice produce different ciphertext?",
				answer: "Every encryption creates a brand-new random salt and initialization vector, preventing identical messages from looking the same.",
			},
		],
	},
	"zip-studio": {
		seoDescription: "Inspect .zip folder structures, extract individual files, or bundle multiple documents into compressed archives locally in browser RAM.",
		whatItIs:
			"Zip Studio packs multiple local files into a downloadable ZIP archive and opens existing `.zip` packages to inspect entries or extract individual files without waiting for remote servers.\n\n## Inspect Archive Contents Before Extracting\n\nBrowse folder trees, compressed vs uncompressed sizes, and compression ratios directly in JavaScript, then extract only the exact item you need or bundle a batch of assets with clean filename collision handling.",
		features: [
			"Inspects `.zip` folder structure, entry paths, and byte sizes before extraction",
			"Downloads individual archive files directly or extracts clean entries locally",
			"Packs mixed local files into compressed DEFLATE ZIP archives",
			"Zero server upload size queues—processed inside local JSZip memory",
		],
		howToUse: {
			name: "How to browse or create ZIP archives online",
			steps: [
				{
					name: "Pick Pack or Extract Mode",
					text: "Drop a `.zip` archive to inspect entries, or choose multiple files to bundle into a new ZIP.",
				},
				{
					name: "Select Entries or Archive Name",
					text: "Browse files inside an archive or customize the compressed archive filename.",
				},
				{
					name: "Extract or Download ZIP",
					text: "Save individual extracted items or download your newly packed ZIP file.",
				},
			],
		},
		faqs: [
			{
				question: "Is there a server limit on ZIP contents?",
				answer: "No artificial server limits apply; archives are handled directly within your browser available RAM.",
			},
			{
				question: "Can I extract just one file from a large ZIP?",
				answer: "Yes. Switch to the inspect/extract view to browse filenames and download single items individually.",
			},
		],
	},
	"file-inspector": {
		seoDescription: "Verify real binary file signatures via magic bytes, inspect hex and ASCII offsets, and compute SHA-256 and SHA-512 checksums locally.",
		whatItIs:
			"File Inspector analyzes unknown downloads, binaries, media assets, and documents by inspecting leading magic-byte signatures, computing cryptographic SHA-256/SHA-512 checksums, and rendering an interactive hex plus ASCII byte viewer.\n\n## Verify File Types Beyond Filename Extensions\n\nMalicious or misnamed files often disguise their format by renaming extensions. File Inspector compares raw file bytes against common PNG, JPEG, WebP, PDF, ZIP, Gzip, ELF, PE/DOS, MP3, FLAC, and WebAssembly headers directly in browser memory.",
		features: [
			"Identifies binary file formats using leading magic-byte header signatures",
			"Computes local SHA-256 and SHA-512 verification digests",
			"Renders raw offset, hexadecimal bytes, and printable ASCII columns",
			"Flags extension mismatches against detected container signatures",
		],
		howToUse: {
			name: "How to inspect a binary file header and hex dump",
			steps: [
				{
					name: "Drop Any File",
					text: "Upload or drag a local file of any format into the inspector dropzone.",
				},
				{
					name: "Review Detected Signature & Hashes",
					text: "Check real magic bytes, MIME classification, and SHA-256/SHA-512 checksums.",
				},
				{
					name: "Browse Hex Offsets",
					text: "Inspect byte offsets in hex and ASCII cleanly inside your browser.",
				},
			],
		},
		faqs: [
			{
				question: "Does File Inspector execute uploaded binaries?",
				answer: "Never. Bytes are read safely via TypedArrays solely to parse signatures, digests, and hex offsets.",
			},
			{
				question: "Which file headers can be identified?",
				answer: "Common image formats, PDFs, ZIP/Gzip archives, ELF/PE executables, WebAssembly modules, audio/video containers, and plain text.",
			},
		],
	},
	"heic-converter": {
		seoDescription: "Convert iPhone .heic and .heif photos locally to JPEG, PNG, or WebP in your browser without uploading personal camera roll pictures.",
		whatItIs:
			"HEIC Converter decodes Apple `.heic` and `.heif` photos locally in browser memory and converts them into universal PNG, JPEG, or WebP images ready for web uploads, print shops, and Windows or Android sharing.\n\n## Skip Uploading Camera Roll Photos\n\nPowered by client-side decoding (`heic-to`), conversion completes without transferring family photos, ID pictures, or sensitive camera roll images over external servers.",
		features: [
			"Decodes iPhone `.heic` and `.heif` snapshots locally without native desktop codecs",
			"Exports crisp PNG, JPEG, or WebP images with quality slider control",
			"Handles multi-file batch conversion right inside your browser tab",
			"Preserves image resolution cleanly during format re-encoding",
		],
		howToUse: {
			name: "How to convert HEIC photos to JPG, PNG, or WebP",
			steps: [
				{
					name: "Select HEIC Files",
					text: "Drop one or more `.heic` or `.heif` images into the file picker.",
				},
				{
					name: "Choose Output Format",
					text: "Pick JPEG for lightweight photos, PNG for lossless pixels, or WebP for modern web size.",
				},
				{
					name: "Convert & Download",
					text: "Run local conversion and save converted images or bundle multiple outputs into a ZIP.",
				},
			],
		},
		faqs: [
			{
				question: "Why won't some browsers open `.heic` images natively?",
				answer: "Most non-Safari browsers lack native HEIF decoding, so SopKit bundles a client-side decoder to render pixels locally before saving.",
			},
			{
				question: "Does converting strip iPhone location EXIF tags?",
				answer: "Canvas re-encoding removes embedded EXIF metadata such as GPS location by default.",
			},
		],
	},
	"image-ocr": {
		seoDescription: "Extract printed English text from screenshots, scanned documents, and photos offline using client-side Tesseract.js WebAssembly OCR.",
		whatItIs:
			"Image OCR to Text recognizes printed English words from screenshots, scanned receipts, book pages, and document photos inside your browser using Tesseract.js WASM and a self-hosted English language model (`eng`).\n\n## Offline Optical Character Recognition\n\nBecause the Tesseract LSTM engine and English traineddata load directly from this origin without sending images to cloud vision APIs, confidential paperwork and screenshots stay on your hardware.",
		features: [
			"Extracts selectable English text from PNG, JPEG, WebP, BMP, and scanned photos",
			"Runs Tesseract.js WASM with locally served traineddata (no external API keys)",
			"Handles rotated screenshots cleanly after raster preprocessing",
			"Supports one-click clipboard copy and `.txt` export",
		],
		howToUse: {
			name: "How to extract text from an image with local OCR",
			steps: [
				{
					name: "Load an Image",
					text: "Drop a clear screenshot or document photograph containing printed English text.",
				},
				{
					name: "Run OCR Extraction",
					text: "Click run to initialize the local Tesseract worker and recognize lines of text.",
				},
				{
					name: "Copy or Download Text",
					text: "Review extracted paragraphs, copy to clipboard, or save as a plain `.txt` file.",
				},
			],
		},
		faqs: [
			{
				question: "Which language is supported by Image OCR?",
				answer: "Image OCR bundles the compact English (`eng`) LSTM recognition model for fast browser loading.",
			},
			{
				question: "What improves OCR accuracy on camera photos?",
				answer: "Good lighting, high contrast, upright text orientation, and straight perspective crop (try Document Scanner first) give much cleaner text output.",
			},
		],
	},
	"pdf-verify-signatures": {
		seoDescription: "Inspect embedded CMS/PKCS#7 PDF signatures, ByteRange byte integrity, revision coverage, and signer certificate details locally.",
		whatItIs:
			"Verify PDF Digital Signatures checks embedded CMS/PKCS#7 cryptographic signatures directly inside browser memory, inspecting ByteRange byte integrity, revision coverage, signer distinguished names, and declared digest algorithms.\n\n## Transparent Scope Verification\n\nUnlike server-backed enterprise validators that consult proprietary root stores, SopKit transparently verifies cryptographic byte integrity against signed PDF revisions and notes that OS/CA trust-store certificate chain validation and online CRL/OCSP revocation require a trusted CA store.",
		features: [
			"Inspects all AcroForm signature fields and `/ByteRange` segments in a PDF",
			"Recomputes cryptographic hashes over signed byte spans to catch post-signing tampering",
			"Reports whether signatures cover the entire file or leave incremental updates unsigned",
			"Extracts signer subject info, timestamps, and algorithm identifiers locally",
		],
		howToUse: {
			name: "How to inspect digital signatures inside a PDF",
			steps: [
				{
					name: "Choose Signed PDF",
					text: "Drop a digitally signed PDF contract, certificate, or form locally.",
				},
				{
					name: "Run Cryptographic Verification",
					text: "Inspect byte-range coverage, digest match status, and embedded certificate attributes.",
				},
			],
		},
		faqs: [
			{
				question: "What does a ByteRange integrity pass confirm?",
				answer: "It cryptographically confirms that the signed bytes covered by `/ByteRange` have not been altered since the embedded CMS signature was created.",
			},
			{
				question: "Does this check Certificate Authority trust chains or OCSP revocation?",
				answer: "No. Local browser verification inspects cryptographic byte integrity and certificate fields offline without making external OCSP/CRL requests.",
			},
		],
	},
	"pdf-redact": {
		seoDescription: "Permanently black out confidential text and flatten selected PDF pages so stripped strings cannot be copied or selected.",
		whatItIs:
			"Redact PDF removes confidential account numbers, addresses, or matching phrases by rasterizing affected regions into flat images rather than merely drawing cosmetic black boxes over selectable text.\n\n## True Content Flattening\n\nCovering text with an annotation leaves underlying copy-pasteable strings intact in the PDF stream. This tool blacks out chosen areas or searched matches and re-encodes redacted pages so hidden characters cannot be selected or extracted.",
		features: [
			"Supports searching terms or redacting coordinates/pages permanently",
			"Flattens redacted pages so underlying text streams cannot be copied out",
			"Runs entirely offline on sensitive bank, legal, or medical statements",
		],
		howToUse: {
			name: "How to redact sensitive details from a PDF safely",
			steps: [
				{
					name: "Upload Private PDF",
					text: "Select the local PDF containing personal or financial text you want removed.",
				},
				{
					name: "Specify Terms or Regions",
					text: "Enter search terms or page options to target sensitive content for permanent blackout.",
				},
				{
					name: "Download Redacted PDF",
					text: "Save the flattened output and double-check that sensitive phrases are unselectable.",
				},
			],
		},
		faqs: [
			{
				question: "Why is raster flattening better than drawing black shapes in a PDF viewer?",
				answer: "Simple visual overlays leave original selectable text hidden underneath, whereas flattening replaces redacted regions completely.",
			},
		],
	},
	"image-layer-editor": {
		seoDescription: "Open layered PSD compositions or stack images with opacity, blend modes, alpha masks, and export flattened PNG or PSD locally.",
		whatItIs:
			"Image Layer Editor lets you open multi-layer Adobe `.psd` compositions or stack PNG, JPEG, WebP, and HEIC images inside the browser with opacity controls, Photoshop-style blend modes, reorderable stacks, and undo history.\n\n## Nondestructive Multi-Layer Composition\n\nInspect, hide, reorder, resize, mask, and export merged flattened PNGs or updated raster PSD files directly inside HTML5 Canvas without launching heavyweight desktop software.",
		features: [
			"Opens raster PSD documents and reads named layers, blend modes, and visibility states",
			"Supports stacking additional image layers and grayscale alpha masks",
			"Provides live canvas preview with undo/redo history",
			"Exports flattened high-resolution PNG or rebuilt `.psd` archives",
		],
		howToUse: {
			name: "How to edit layered images and PSD files online",
			steps: [
				{
					name: "Open Images or a `.psd` File",
					text: "Drop a layered `.psd` document or combine multiple still images into layers.",
				},
				{
					name: "Adjust Stack, Opacity & Blend Mode",
					text: "Reorder layers, toggle visibility, rename, apply masks, or set blending modes.",
				},
				{
					name: "Export PNG or PSD",
					text: "Download your composite image immediately without uploading layer files.",
				},
			],
		},
		faqs: [
			{
				question: "Can I export back to `.psd` as well as PNG?",
				answer: "Yes. You can download both flattened PNG composites and multi-layer raster `.psd` files.",
			},
		],
	},
	"csv-studio": {
		seoDescription: "Explore, filter, sort, profile columns, build charts, and clean RFC 4180 CSV or TSV spreadsheets locally in browser memory.",
		whatItIs:
			"CSV Studio is an interactive tabular spreadsheet workspace for exploring, cleaning, filtering, charting, and transforming CSV and TSV files directly in browser memory with PapaParse.\n\n## Clean, Sort, Profile, and Chart Large Tables\n\nDetect column delimiters automatically, search across rows, sort numerically, inspect missing cells and per-column statistics, generate bar/line/scatter charts, and export normalized RFC 4180 CSV or JSON arrays.",
		features: [
			"Parses auto-detected comma, tab, semicolon, or pipe delimiters cleanly",
			"Sorts columns numerically/alphabetically and filters visible rows instantaneously",
			"Profiles column data types, min/max values, duplicate rows, and empty cells",
			"Builds quick charts and exports clean CSV or typed JSON records",
		],
		howToUse: {
			name: "How to clean and analyze CSV tables in CSV Studio",
			steps: [
				{
					name: "Load CSV File or Paste Data",
					text: "Drop a `.csv` or `.tsv` spreadsheet or paste raw tabular text directly.",
				},
				{
					name: "Filter, Clean, and Profile Columns",
					text: "Search values, review summary statistics, strip duplicate rows, or generate charts.",
				},
				{
					name: "Export Clean Output",
					text: "Save normalized CSV or structured JSON objects in one click.",
				},
			],
		},
		faqs: [
			{
				question: "Does CSV Studio handle quoted commas and line breaks inside cells?",
				answer: "Yes. Full RFC 4180 parsing preserves multi-line quoted cells and exports formula-safe CSV.",
			},
		],
	},
};
