/**
 * Looks in the metadata of a picture for marks that AI programs leave: C2PA Content Credentials, the IPTC
 * "digital source type", and the settings that Stable Diffusion programs write into PNG files.
 * It does not look at the picture itself, and it does not verify C2PA signatures.
 */

export interface MetadataPart {
	where: string;
	kind: "xmp" | "exif" | "text" | "c2pa" | "comment";
	key: string;
	bytes: Uint8Array;
}

const latin = (bytes: Uint8Array) => {
	let out = "";
	for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192));
	return out;
};
const utf8 = (bytes: Uint8Array) => new TextDecoder("utf-8").decode(bytes);
const starts = (bytes: Uint8Array, text: string, at = 0) => [...text].every((ch, i) => bytes[at + i] === ch.charCodeAt(0));

export type ImageFormat = "JPEG" | "PNG" | "WebP" | "AVIF or HEIC" | "GIF" | "unknown";

export function formatOf(b: Uint8Array): ImageFormat {
	if (b[0] === 0xff && b[1] === 0xd8) return "JPEG";
	if (b[0] === 0x89 && starts(b, "PNG", 1)) return "PNG";
	if (starts(b, "RIFF") && starts(b, "WEBP", 8)) return "WebP";
	if (starts(b, "ftyp", 4)) return "AVIF or HEIC";
	if (starts(b, "GIF8")) return "GIF";
	return "unknown";
}

function jpegParts(b: Uint8Array): MetadataPart[] {
	const parts: MetadataPart[] = [];
	const jumbf: Uint8Array[] = [];
	for (let i = 2; i + 4 <= b.length && b[i] === 0xff; ) {
		const marker = b[i + 1];
		if (marker === 0xff) {
			i++;
			continue;
		}
		if (marker === 0xda || marker === 0xd9) break;
		const length = (b[i + 2] << 8) | b[i + 3];
		const data = b.subarray(i + 4, i + 2 + length);
		if (marker === 0xe1 && starts(data, "Exif")) parts.push({ where: "EXIF", kind: "exif", key: "", bytes: data.subarray(6) });
		else if (marker === 0xe1 && starts(data, "http://ns.adobe.com/x")) parts.push({ where: "XMP", kind: "xmp", key: "", bytes: data });
		else if (marker === 0xeb && starts(data, "JP")) jumbf.push(data.subarray(8));
		else if (marker === 0xed) parts.push({ where: "IPTC", kind: "text", key: "IPTC", bytes: data });
		else if (marker === 0xfe) parts.push({ where: "JPEG comment", kind: "comment", key: "", bytes: data });
		if (length < 2) break;
		i += 2 + length;
	}
	if (jumbf.length > 0) {
		const joined = new Uint8Array(jumbf.reduce((n, p) => n + p.length, 0));
		let at = 0;
		for (const p of jumbf) {
			joined.set(p, at);
			at += p.length;
		}
		if (latin(joined.subarray(0, 4096)).includes("c2pa")) parts.push({ where: "JPEG APP11", kind: "c2pa", key: "", bytes: joined });
	}
	return parts;
}

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
	const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate"));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function pngParts(b: Uint8Array): Promise<MetadataPart[]> {
	const parts: MetadataPart[] = [];
	const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
	for (let i = 8; i + 12 <= b.length; ) {
		const length = view.getUint32(i);
		const type = latin(b.subarray(i + 4, i + 8));
		const data = b.subarray(i + 8, Math.min(b.length, i + 8 + length));
		if (type === "caBX") parts.push({ where: "PNG caBX chunk", kind: "c2pa", key: "", bytes: data });
		else if (type === "eXIf") parts.push({ where: "EXIF", kind: "exif", key: "", bytes: data });
		else if (type === "tEXt" || type === "zTXt" || type === "iTXt") {
			const end = data.indexOf(0);
			const key = latin(data.subarray(0, Math.max(0, end)));
			let bytes = data.subarray(end + 1);
			try {
				if (type === "zTXt") bytes = await inflate(bytes.subarray(1));
				if (type === "iTXt") {
					const packed = bytes[0] === 1;
					let at = 2;
					at = bytes.indexOf(0, at) + 1;
					at = bytes.indexOf(0, at) + 1;
					bytes = packed ? await inflate(bytes.subarray(at)) : bytes.subarray(at);
				}
			} catch {
				bytes = new Uint8Array();
			}
			parts.push({ where: `PNG text "${key}"`, kind: key.startsWith("XML:com.adobe.xmp") ? "xmp" : "text", key, bytes });
		}
		if (type === "IEND") break;
		i += 12 + length;
	}
	return parts;
}

function webpParts(b: Uint8Array): MetadataPart[] {
	const parts: MetadataPart[] = [];
	const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
	for (let i = 12; i + 8 <= b.length; ) {
		const type = latin(b.subarray(i, i + 4));
		const length = view.getUint32(i + 4, true);
		const data = b.subarray(i + 8, Math.min(b.length, i + 8 + length));
		if (type === "XMP ") parts.push({ where: "XMP", kind: "xmp", key: "", bytes: data });
		else if (type === "EXIF") parts.push({ where: "EXIF", kind: "exif", key: "", bytes: data });
		else if (type === "C2PA") parts.push({ where: "WebP C2PA chunk", kind: "c2pa", key: "", bytes: data });
		i += 8 + length + (length % 2);
	}
	return parts;
}

/** AVIF and HEIC keep these in boxes that can sit in many places, so the known marks are searched for. */
function boxParts(b: Uint8Array): MetadataPart[] {
	const text = latin(b);
	const parts: MetadataPart[] = [];
	const xmp = text.indexOf("<x:xmpmeta");
	const end = text.indexOf("</x:xmpmeta>", xmp);
	if (xmp >= 0 && end > 0) parts.push({ where: "XMP", kind: "xmp", key: "", bytes: b.subarray(xmp, end + 12) });
	const jumb = text.indexOf("jumdc2pa");
	if (jumb >= 0) parts.push({ where: "C2PA box", kind: "c2pa", key: "", bytes: b.subarray(Math.max(0, jumb - 8), Math.min(b.length, jumb + 400_000)) });
	return parts;
}

export async function readParts(b: Uint8Array): Promise<MetadataPart[]> {
	switch (formatOf(b)) {
		case "JPEG":
			return jpegParts(b);
		case "PNG":
			return pngParts(b);
		case "WebP":
			return webpParts(b);
		case "AVIF or HEIC":
			return boxParts(b);
		default:
			return [];
	}
}

/** Terms of the IPTC list cv.iptc.org/newscodes/digitalsourcetype that speak about AI or capture. */
const SOURCE_TYPES: Record<string, { ai: "made" | "partly" | "no"; words: string }> = {
	trainedAlgorithmicMedia: { ai: "made", words: "made with a trained AI model" },
	compositeWithTrainedAlgorithmicMedia: { ai: "partly", words: "edited or combined with AI, such as inpainting" },
	compositeSynthetic: { ai: "partly", words: "a mix that has at least one synthetic part" },
	algorithmicMedia: { ai: "no", words: "made by a program that is not a trained AI model" },
	digitalCapture: { ai: "no", words: "taken with a digital camera" },
	computationalCapture: { ai: "no", words: "taken with a camera that combines several shots" },
	humanEdits: { ai: "no", words: "edited by a person with ordinary tools" },
	digitalCreation: { ai: "no", words: "drawn by a person with a program" },
};

/** Matched as written, because some of these are ordinary words in other languages. */
const GENERATORS = ["Midjourney", "DALL-E", "DALL·E", "Stable Diffusion", "Adobe Firefly", "GPT-4o", "ChatGPT", "gpt-image", "Google AI", "Google Generative AI", "NovelAI", "ComfyUI", "InvokeAI", "Leonardo.Ai", "Ideogram", "Bing Image Creator"];

export interface Finding {
	strength: "says-ai" | "says-partly" | "camera" | "info";
	title: string;
	detail: string;
	quote?: string;
}

const short = (text: string, n = 600) => {
	const clean = text.replace(/[\x00-\x08\x0b-\x1f\x7f]/g, " ").trim();
	return clean.length > n ? `${clean.slice(0, n)}…` : clean;
};

/** Text value that follows a key in CBOR data, as C2PA stores it. */
function cborText(data: string, key: string): string {
	const at = data.indexOf(key);
	if (at < 0) return "";
	const p = at + key.length;
	const head = data.charCodeAt(p);
	if (head >= 0x60 && head <= 0x77) return data.substr(p + 1, head - 0x60);
	if (head === 0x78) return data.substr(p + 2, data.charCodeAt(p + 1));
	return "";
}

export function judge(parts: MetadataPart[]): Finding[] {
	const findings: Finding[] = [];
	const sources = new Set<string>();
	for (const part of parts) {
		const text = part.kind === "c2pa" ? latin(part.bytes) : utf8(part.bytes);
		for (const m of text.matchAll(/digitalsourcetype\/([A-Za-z]+)/g)) {
			const type = SOURCE_TYPES[m[1]];
			if (!type || sources.has(m[1])) continue;
			sources.add(m[1]);
			findings.push({
				strength: type.ai === "made" ? "says-ai" : type.ai === "partly" ? "says-partly" : m[1].endsWith("Capture") ? "camera" : "info",
				title: `Labelled as ${type.words}`,
				detail: `The ${part.kind === "c2pa" ? "Content Credentials name" : `${part.where} data names`} the IPTC source type "${m[1]}".`,
			});
		}
		if (part.kind === "c2pa") {
			const tool = cborText(text, "claim_generator") || cborText(text, "claim_generator_infodname") || cborText(text, "dname");
			const names = [...new Set(GENERATORS.filter((g) => text.includes(g)))];
			findings.push({
				strength: "info",
				title: "Content Credentials (C2PA) are attached",
				detail: `${tool ? `Written by ${short(tool, 120)}. ` : ""}${names.length ? `The record mentions ${names.join(", ")}. ` : ""}This page reads the record and does not verify its signature. contentcredentials.org/verify does that.`,
			});
		}
		if (part.kind === "text" && /^parameters$/i.test(part.key) && /Steps:\s*\d+/.test(text)) {
			findings.push({ strength: "says-ai", title: "Stable Diffusion settings are stored in the file", detail: "Programs such as AUTOMATIC1111 and Forge write the prompt and settings into the picture.", quote: short(text) });
		} else if (part.kind === "text" && /^(?:prompt|workflow)$/i.test(part.key) && /class_type|"nodes"/.test(text)) {
			if (!findings.some((f) => f.title.startsWith("ComfyUI"))) findings.push({ strength: "says-ai", title: "ComfyUI workflow is stored in the file", detail: "ComfyUI writes the graph that made the picture into it.", quote: short(text, 300) });
		} else if (part.kind === "text" && /^(?:invokeai_metadata|sd-metadata|dream|generation_data)$/i.test(part.key)) {
			findings.push({ strength: "says-ai", title: `AI settings are stored under "${part.key}"`, detail: "InvokeAI and related programs write this.", quote: short(text) });
		} else if (part.kind !== "c2pa") {
			const name = GENERATORS.find((g) => text.includes(g));
			const at = name ? text.indexOf(name) : -1;
			if (name) findings.push({ strength: "says-ai", title: `The ${part.where} data names ${name}`, detail: "A program or person wrote this name into the file. It is a claim, not proof.", quote: short(text.slice(Math.max(0, at - 60), at + 160), 220) });
		}
	}
	const order = { "says-ai": 0, "says-partly": 1, camera: 2, info: 3 };
	return findings.sort((a, b) => order[a.strength] - order[b.strength]);
}

/** Camera make and model from the EXIF block (tags 0x010F, 0x0110 and Software 0x0131 in the first directory). */
export function readCamera(parts: MetadataPart[]): { make: string; model: string; software: string } {
	const out = { make: "", model: "", software: "" };
	const b = parts.find((p) => p.kind === "exif")?.bytes;
	if (!b || b.length < 14) return out;
	const skip = starts(b, "Exif") ? 6 : 0;
	const d = b.subarray(skip);
	const view = new DataView(d.buffer, d.byteOffset, d.byteLength);
	const little = starts(d, "II");
	if (!little && !starts(d, "MM")) return out;
	try {
		const ifd = view.getUint32(4, little);
		const count = view.getUint16(ifd, little);
		for (let i = 0; i < count; i++) {
			const at = ifd + 2 + i * 12;
			const tag = view.getUint16(at, little);
			const name = tag === 0x010f ? "make" : tag === 0x0110 ? "model" : tag === 0x0131 ? "software" : null;
			if (!name || view.getUint16(at + 2, little) !== 2) continue;
			const length = view.getUint32(at + 4, little);
			const from = length <= 4 ? at + 8 : view.getUint32(at + 8, little);
			out[name] = utf8(d.subarray(from, from + length)).replace(/\0.*$/s, "").trim();
		}
	} catch {
		// A damaged directory: keep what was read.
	}
	return out;
}
