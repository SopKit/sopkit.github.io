import { readZip } from "./zip-read";

/** Finds out what a file is from the bytes inside it, whatever its name says. */

export interface FileKind {
	label: string;
	mime: string;
	/** Usual endings, the most common one first. */
	endings: string[];
}

export type Verdict = "match" | "mismatch" | "no-ending" | "other-ending" | "unknown" | "empty";

export interface FileFinding {
	kind: FileKind | null;
	verdict: Verdict;
	/** One sentence for the visitor. */
	message: string;
	/** Ending of the name without the dot, lower case. */
	ending: string;
	/** First bytes, for the hex view. */
	head: Uint8Array;
}

type Row = [label: string, mime: string, endings: string, pattern: string, offset?: number];

/** `??` in a pattern stands for any byte. Longer and more telling patterns come first. */
const SIGNATURES: Row[] = [
	["PNG image", "image/png", "png apng", "89504e470d0a1a0a"],
	["JPEG image", "image/jpeg", "jpg jpeg jfif jpe", "ffd8ff"],
	["GIF image", "image/gif", "gif", "47494638"],
	["WebP image", "image/webp", "webp", "52494646????????57454250"],
	["WAV audio", "audio/wav", "wav", "52494646????????57415645"],
	["AVI video", "video/x-msvideo", "avi", "52494646????????41564920"],
	["Animated Windows cursor", "application/x-navi-animation", "ani", "52494646????????41434f4e"],
	["AIFF audio", "audio/aiff", "aiff aif aifc", "464f524d????????414946"],
	["JPEG XL image", "image/jxl", "jxl", "0000000c4a584c200d0a870a"],
	["JPEG 2000 image", "image/jp2", "jp2 jpx jpf", "0000000c6a5020200d0a870a"],
	["TIFF image", "image/tiff", "tif tiff dng nef arw cr2", "49492a00"],
	["TIFF image", "image/tiff", "tif tiff dng nef", "4d4d002a"],
	["Photoshop document", "image/vnd.adobe.photoshop", "psd psb", "38425053"],
	["GIMP image", "image/x-xcf", "xcf", "67696d7020786366"],
	["Windows icon", "image/x-icon", "ico", "00000100"],
	["Windows cursor", "image/x-icon", "cur", "00000200"],
	["7-Zip archive", "application/x-7z-compressed", "7z", "377abcaf271c"],
	["RAR archive", "application/vnd.rar", "rar cbr", "526172211a07"],
	["GZIP archive", "application/gzip", "gz tgz", "1f8b08"],
	["bzip2 archive", "application/x-bzip2", "bz2 tbz2", "425a68"],
	["XZ archive", "application/x-xz", "xz txz", "fd377a585a00"],
	["Zstandard archive", "application/zstd", "zst", "28b52ffd"],
	["Windows cabinet archive", "application/vnd.ms-cab-compressed", "cab", "4d534346"],
	["Tar archive", "application/x-tar", "tar", "7573746172", 257],
	["MP3 audio", "audio/mpeg", "mp3", "494433"],
	["FLAC audio", "audio/flac", "flac", "664c6143"],
	["MIDI music", "audio/midi", "mid midi", "4d546864"],
	["AMR voice recording", "audio/amr", "amr", "2321414d52"],
	["Windows Media file", "video/x-ms-asf", "wmv wma asf", "3026b2758e66cf11"],
	["Flash video", "video/x-flv", "flv", "464c5601"],
	["MPEG video", "video/mpeg", "mpg mpeg vob", "000001ba"],
	["MPEG video", "video/mpeg", "mpg mpeg m2v", "000001b3"],
	["SQLite database", "application/vnd.sqlite3", "sqlite db sqlite3 db3", "53514c69746520666f726d6174203300"],
	["Access database", "application/x-msaccess", "mdb", "000100005374616e64617264204a6574"],
	["Access database", "application/x-msaccess", "accdb", "000100005374616e6461726420414345"],
	["Linux program", "application/x-elf", "elf so o bin run", "7f454c46"],
	["Mac program", "application/x-mach-binary", "dylib o bundle", "cffaedfe"],
	["Mac program", "application/x-mach-binary", "dylib o bundle", "cefaedfe"],
	["WebAssembly module", "application/wasm", "wasm", "0061736d"],
	["Android app code", "application/octet-stream", "dex", "6465780a"],
	["Windows shortcut", "application/x-ms-shortcut", "lnk", "4c0000000114020000000000c0000000"],
	["WOFF font", "font/woff", "woff", "774f4646"],
	["WOFF2 font", "font/woff2", "woff2", "774f4632"],
	["OpenType font", "font/otf", "otf", "4f54544f"],
	["Font collection", "font/collection", "ttc", "74746366"],
	["TrueType font", "font/ttf", "ttf", "0001000000"],
	["PostScript document", "application/postscript", "ps eps ai", "25215053"],
	["Rich Text document", "application/rtf", "rtf", "7b5c727466"],
	["glTF 3D model", "model/gltf-binary", "glb", "676c5446"],
	["Blender file", "application/x-blender", "blend", "424c454e444552"],
	["AutoCAD drawing", "image/vnd.dwg", "dwg", "41433130"],
	["DICOM medical image", "application/dicom", "dcm dicom", "4449434d", 128],
	["ISO disc image", "application/x-iso9660-image", "iso", "4344303031", 32769],
	["Network capture", "application/vnd.tcpdump.pcap", "pcap", "d4c3b2a1"],
	["Network capture", "application/x-pcapng", "pcapng", "0a0d0d0a"],
	["Parquet table", "application/vnd.apache.parquet", "parquet", "50415231"],
	["Apple property list", "application/x-plist", "plist", "62706c697374"],
	["BitTorrent file", "application/x-bittorrent", "torrent", "64383a616e6e6f756e6365"],
];

const PATTERNS = SIGNATURES.map(([label, mime, endings, pattern, offset = 0]) => ({
	kind: { label, mime, endings: endings.split(" ") } as FileKind,
	offset,
	bytes: (pattern.match(/../g) ?? []).map((pair) => (pair === "??" ? -1 : Number.parseInt(pair, 16))),
}));

const kind = (label: string, mime: string, endings: string): FileKind => ({ label, mime, endings: endings.split(" ") });
const startsWith = (bytes: Uint8Array, expected: number[], offset = 0) => bytes.length >= offset + expected.length && expected.every((value, index) => value < 0 || bytes[offset + index] === value);
const ascii = (bytes: Uint8Array, from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
const u32 = (bytes: Uint8Array, at: number, little = false) => (bytes.length >= at + 4 ? new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(at, little) : 0);
const read = async (blob: Blob, start: number, end: number) => new Uint8Array(await blob.slice(start, end).arrayBuffer());

/** MP4 and its relatives name their flavour behind "ftyp". */
function mediaKind(bytes: Uint8Array): FileKind {
	const brand = ascii(bytes, 8, 12);
	const others = ascii(bytes, 16, Math.min(bytes.length, u32(bytes, 0), 80));
	if (brand === "avif" || brand === "avis") return kind("AVIF image", "image/avif", "avif");
	if (/^(heic|heix|hevc|hevx|heim|heis)$/.test(brand) || (/^(mif1|msf1)$/.test(brand) && /hei[cx]/.test(others))) return kind("HEIC photo", "image/heic", "heic heif");
	if (/^(mif1|msf1)$/.test(brand)) return others.includes("avif") ? kind("AVIF image", "image/avif", "avif") : kind("HEIF image", "image/heif", "heif heic");
	if (brand === "qt  ") return kind("QuickTime video", "video/quicktime", "mov qt");
	if (/^M4[AB] /.test(brand)) return kind("M4A audio", "audio/mp4", "m4a m4b");
	if (brand === "crx ") return kind("Canon raw photo", "image/x-canon-cr3", "cr3");
	if (/^3g/.test(brand)) return kind("3GP video", "video/3gpp", "3gp 3g2");
	return kind("MP4 video", "video/mp4", "mp4 m4v m4a mov");
}

const ZIP = kind("ZIP archive", "application/zip", "zip cbz");

/** Office documents, e-books and apps are ZIP archives. The names inside tell them apart. */
async function zipKind(blob: Blob, head: Uint8Array): Promise<FileKind> {
	// These store their type as the first, uncompressed entry.
	if (ascii(head, 30, 38) === "mimetype") {
		const type = ascii(head, 38, 38 + Math.min(90, u32(head, 18, true)));
		if (type.startsWith("application/epub+zip")) return kind("EPUB e-book", "application/epub+zip", "epub");
		if (type.startsWith("application/vnd.oasis.opendocument.text")) return kind("OpenDocument text", "application/vnd.oasis.opendocument.text", "odt ott");
		if (type.startsWith("application/vnd.oasis.opendocument.spreadsheet")) return kind("OpenDocument spreadsheet", "application/vnd.oasis.opendocument.spreadsheet", "ods ots");
		if (type.startsWith("application/vnd.oasis.opendocument.presentation")) return kind("OpenDocument presentation", "application/vnd.oasis.opendocument.presentation", "odp otp");
		if (type.startsWith("application/vnd.oasis.opendocument.graphics")) return kind("OpenDocument drawing", "application/vnd.oasis.opendocument.graphics", "odg");
	}
	let names: string[];
	try {
		names = (await readZip(blob)).entries.map((entry) => entry.path);
	} catch {
		return ZIP;
	}
	const has = (start: string) => names.some((name) => name.startsWith(start));
	const macros = names.some((name) => name.endsWith("vbaProject.bin"));
	const office = "application/vnd.openxmlformats-officedocument";
	if (has("[Content_Types].xml")) {
		if (has("word/")) return kind(macros ? "Word document with macros" : "Word document", `${office}.wordprocessingml.document`, macros ? "docm dotm" : "docx dotx");
		if (has("xl/")) return kind(macros ? "Excel workbook with macros" : "Excel workbook", `${office}.spreadsheetml.sheet`, macros ? "xlsm xltm" : "xlsx xltx xlsb");
		if (has("ppt/")) return kind(macros ? "PowerPoint with macros" : "PowerPoint presentation", `${office}.presentationml.presentation`, macros ? "pptm ppsm" : "pptx ppsx potx");
		if (has("visio/")) return kind("Visio drawing", "application/vnd.ms-visio.drawing", "vsdx");
		if (has("3D/")) return kind("3MF 3D model", "model/3mf", "3mf");
	}
	if (has("AndroidManifest.xml")) return kind("Android app", "application/vnd.android.package-archive", "apk");
	if (has("Payload/")) return kind("iPhone app", "application/octet-stream", "ipa");
	if (has("META-INF/MANIFEST.MF")) return kind("Java archive", "application/java-archive", "jar war ear");
	if (names.length > 0 && names.some((name) => /^[^/]+\.kml$/i.test(name))) return kind("Google Earth map", "application/vnd.google-earth.kmz", "kmz");
	return ZIP;
}

/** Old Office files share one container, whose list of parts holds names in UTF-16. */
async function oleKind(blob: Blob, head: Uint8Array): Promise<FileKind> {
	const sector = 2 ** (new DataView(head.buffer, head.byteOffset).getUint16(30, true) || 9);
	const at = (u32(head, 48, true) + 1) * sector;
	const names = new TextDecoder("utf-16le").decode(await read(blob, at, at + 8192));
	if (names.includes("WordDocument")) return kind("Word 97-2003 document", "application/msword", "doc dot");
	if (names.includes("Workbook") || names.includes("Book")) return kind("Excel 97-2003 workbook", "application/vnd.ms-excel", "xls xlt");
	if (names.includes("PowerPoint Document")) return kind("PowerPoint 97-2003 presentation", "application/vnd.ms-powerpoint", "ppt pps");
	if (names.includes("__substg1.0_") || names.includes("__nameid_version")) return kind("Outlook message", "application/vnd.ms-outlook", "msg");
	if (names.includes("VisioDocument")) return kind("Visio drawing", "application/vnd.visio", "vsd");
	return kind("Microsoft compound file", "application/x-ole-storage", "doc xls ppt msi msg");
}

const TEXT = kind("Plain text", "text/plain", "txt");
/** Endings of files that are ordinary text, so finding text in them is what one expects. */
const TEXT_ENDINGS = new Set(
	"txt text md markdown csv tsv tab log ini cfg conf toml yaml yml env properties json jsonl geojson js mjs cjs ts tsx jsx css scss less html htm xhtml xml svg rss atom kml gpx xsl xsd py rb php java c h cpp hpp cc cs go rs swift kt scala lua pl r sql sh bash zsh bat cmd ps1 vbs srt vtt ass sub ics vcf eml tex bib rtf ps eps asc pem crt cer key csr pub diff patch gitignore editorconfig lock map vue svelte astro graphql proto tf gradle make mk dockerfile obj mtl stl ply gcode dxf step stp iges cue m3u m3u8 pls nfo reg inf plist strings po pot opml".split(" "),
);

function textKind(bytes: Uint8Array, complete: boolean): FileKind | null {
	let text: string;
	if (startsWith(bytes, [0xff, 0xfe]) || startsWith(bytes, [0xfe, 0xff])) {
		text = new TextDecoder(bytes[0] === 0xff ? "utf-16le" : "utf-16be").decode(bytes);
		if (text.includes("\u0000")) return null;
	} else {
		try {
			// A cut in the middle of a character at the end of the sample is not an error.
			text = new TextDecoder("utf-8", { fatal: true }).decode(bytes, { stream: !complete });
		} catch {
			// Older Windows text: no zero bytes and hardly any control characters.
			if (bytes.includes(0) || bytes.reduce((sum, byte) => sum + (byte < 32 && ![9, 10, 12, 13, 27].includes(byte) ? 1 : 0), 0) > 0) return null;
			return kind("Plain text (not UTF-8)", "text/plain", "txt");
		}
		// biome-ignore lint/suspicious/noControlCharactersInRegex: these characters show that it is not text
		if (/[\u0000-\u0008\u000e-\u001a\u001c-\u001f]/.test(text)) return null;
	}
	const start = text.replace(/^\uFEFF/, "").trimStart().slice(0, 3000);
	if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(start)) return kind("SVG image", "image/svg+xml", "svg");
	if (/^(<!--[\s\S]*?-->\s*)*(<!DOCTYPE html|<html[\s>]|<head[\s>]|<body[\s>])/i.test(start) || /^<\?xml[\s\S]{0,400}<html[\s>]/i.test(start)) return kind("Web page (HTML)", "text/html", "html htm xhtml mhtml");
	if (start.startsWith("<?xml")) return kind("XML document", "application/xml", "xml rss atom kml gpx xsl xsd plist xhtml dae opml svg");
	if (start.startsWith("BEGIN:VCALENDAR")) return kind("Calendar file", "text/calendar", "ics ical");
	if (start.startsWith("BEGIN:VCARD")) return kind("Contact card", "text/vcard", "vcf vcard");
	if (start.startsWith("WEBVTT")) return kind("Web subtitles", "text/vtt", "vtt");
	if (/^\d+\r?\n\d\d:\d\d:\d\d,\d{3} --> /.test(start)) return kind("SubRip subtitles", "application/x-subrip", "srt");
	if (start.startsWith("%YAML")) return kind("YAML document", "application/yaml", "yaml yml");
	const pem = /^-----BEGIN ([A-Z0-9 ]+)-----/.exec(start)?.[1];
	if (pem) return kind(/PRIVATE KEY/.test(pem) ? "Private key (keep it secret)" : /CERTIFICATE/.test(pem) ? "Certificate" : "PEM text", "application/x-pem-file", "pem crt cer key pub csr asc txt");
	if (start.startsWith("#!")) return kind("Script", "text/x-shellscript", "sh py rb pl js bash zsh");
	if (/^[[{]/.test(start) && complete) {
		try {
			JSON.parse(text.replace(/^\uFEFF/, ""));
			return kind("JSON data", "application/json", "json geojson webmanifest map ipynb har jsonl");
		} catch {
			// Only looks like JSON.
		}
	}
	return TEXT;
}

async function findKind(blob: Blob): Promise<FileKind | null> {
	const head = await read(blob, 0, 512);
	if (startsWith(head, [0x50, 0x4b, 3, 4]) || startsWith(head, [0x50, 0x4b, 5, 6]) || startsWith(head, [0x50, 0x4b, 7, 8])) return zipKind(blob, head);
	if (startsWith(head, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return oleKind(blob, head);
	if (ascii(head, 4, 8) === "ftyp") return mediaKind(head);
	if (startsWith(head, [0x1a, 0x45, 0xdf, 0xa3])) return ascii(head, 0, 80).includes("webm") ? kind("WebM video", "video/webm", "webm weba") : kind("Matroska video", "video/x-matroska", "mkv mka mks");
	if (ascii(head, 0, 4) === "OggS") {
		const codec = ascii(head, 28, 60);
		return codec.includes("OpusHead") ? kind("Opus audio", "audio/ogg", "opus ogg oga") : codec.includes("theora") ? kind("Ogg video", "video/ogg", "ogv ogg") : kind("Ogg audio", "audio/ogg", "ogg oga opus spx");
	}
	if (startsWith(head, [0x4d, 0x5a]) && blob.size > 64) {
		const at = u32(head, 60, true);
		const start = await read(blob, at, at + 24);
		if (ascii(start, 0, 4) !== "PE\0\0") return kind("DOS program", "application/x-dosexec", "exe com");
		return start[23] & 0x20 ? kind("Windows library (DLL)", "application/vnd.microsoft.portable-executable", "dll sys ocx cpl") : kind("Windows program", "application/vnd.microsoft.portable-executable", "exe scr sys");
	}
	// Java classes and Mac programs for several processors begin with the same four bytes.
	if (startsWith(head, [0xca, 0xfe, 0xba, 0xbe])) return u32(head, 4) < 40 ? kind("Mac program", "application/x-mach-binary", "dylib bundle") : kind("Java class", "application/java-vm", "class");
	if (startsWith(head, [0x42, 0x4d]) && u32(head, 14, true) >= 12 && u32(head, 14, true) <= 124) return kind("BMP image", "image/bmp", "bmp dib");
	for (const pattern of PATTERNS) {
		if (pattern.offset + pattern.bytes.length <= head.length ? startsWith(head, pattern.bytes, pattern.offset) : blob.size > pattern.offset && startsWith(await read(blob, pattern.offset, pattern.offset + pattern.bytes.length), pattern.bytes)) return pattern.kind;
	}
	if (head[0] === 0xff && (head[1] === 0xf1 || head[1] === 0xf9)) return kind("AAC audio", "audio/aac", "aac");
	if (head[0] === 0xff && (head[1] & 0xe6) === 0xe2 && head[2] >> 4 !== 15 && ((head[2] >> 2) & 3) !== 3) return kind("MP3 audio", "audio/mpeg", "mp3");
	const start = await read(blob, 0, 1024);
	if (ascii(start, 0, start.length).includes("%PDF-")) return kind("PDF document", "application/pdf", "pdf ai");
	if (head[0] === 0x47 && blob.size > 376) {
		const packets = await read(blob, 0, 377);
		if (packets[188] === 0x47 && packets[376] === 0x47) return kind("MPEG transport stream", "video/mp2t", "ts mts m2ts");
	}
	if (blob.size > 512 && ascii(await read(blob, blob.size - 512, blob.size - 508), 0, 4) === "koly") return kind("Mac disk image", "application/x-apple-diskimage", "dmg");
	const sample = Math.min(blob.size, 2_000_000);
	return textKind(await read(blob, 0, sample), sample === blob.size);
}

export function endingOf(name: string): string {
	const dot = name.lastIndexOf(".");
	return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1).toLowerCase() : "";
}

/** Endings that some known format uses. Others, such as .dat or .bak, promise nothing. */
const CLAIMED = new Set([...SIGNATURES.flatMap(([, , endings]) => endings.split(" ")), ..."webm mkv ogg opus ogv exe dll class jar bmp aac mp3 ts dmg pdf zip docx xlsx pptx docm xlsm pptm doc xls ppt msg vsd epub odt ods odp apk ipa kmz 3mf avif heic heif mov m4a mp4 3gp svg html htm json".split(" ")].filter((ending) => !["bin", "db", "o", "run"].includes(ending)));

export async function identifyFile(file: Blob & { name?: string }): Promise<FileFinding> {
	const ending = endingOf(file.name ?? "");
	const head = await read(file, 0, 256);
	if (file.size === 0) return { kind: null, verdict: "empty", message: "The file is empty (0 bytes). There is nothing in it to recognise.", ending, head };
	const found = await findKind(file);
	const make = (verdict: Verdict, message: string): FileFinding => ({ kind: found, verdict, message, ending, head });
	if (!found) return make("unknown", ending ? `No known signature. The .${ending} ending cannot be confirmed from the content.` : "No known signature, and the name has no ending to go by.");
	const isText = found.mime === "text/plain" || TEXT_ENDINGS.has(found.endings[0]);
	const article = /^[AEIO]|^(XML|MP3|MP4|MPEG|M4A|XZ|SVG)/.test(found.label) ? "an" : "a";
	if (!ending) return make("no-ending", `The name has no ending. The content is ${found.label}, which normally ends in .${found.endings[0]}.`);
	if (found.endings.includes(ending)) return make("match", `The content fits the .${ending} ending.`);
	if (found.mime === "text/plain" && (TEXT_ENDINGS.has(ending) || !CLAIMED.has(ending))) return make("match", `The content is ordinary text, which fits the .${ending} ending.`);
	if (isText && TEXT_ENDINGS.has(ending) && !CLAIMED.has(ending)) return make("match", `The content is text in the form of ${article} ${found.label}, which fits the .${ending} ending.`);
	if (CLAIMED.has(ending) || TEXT_ENDINGS.has(ending)) {
		const hint = found.mime === "text/html" ? " A download often ends like this when the website sent an error or sign-in page instead of the file." : /^(Windows|Linux|Mac|DOS) (program|library)/.test(found.label) ? " Do not open it unless you know where it came from: programs are often disguised this way." : isText ? "" : ` Rename it to .${found.endings[0]} and it should open.`;
		return make("mismatch", `The name says .${ending}, but the content is ${article} ${found.label}.${hint}`);
	}
	return make("other-ending", `The content is ${article} ${found.label}. The .${ending} ending does not stand for a type this page knows.`);
}

export async function sha256(file: Blob, signal?: AbortSignal): Promise<string> {
	const { openFileHasher } = await import("@/lib/security/file-checksum");
	const hasher = openFileHasher(signal);
	try {
		return (await hasher.digest(file, ["SHA-256"]))["SHA-256"] ?? "";
	} finally {
		hasher.close();
	}
}
