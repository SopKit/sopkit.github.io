/**
 * @file src/lib/exam/check-file.ts
 * @description Compares a file with the rules of one upload box. Looks at the
 * first bytes of the file, not at its name, because a renamed PNG or HEIC is
 * one of the commonest reasons an upload fails. No DOM access.
 */

import type { UploadRule } from "./exam-rules";

export type FileFormat = "jpeg" | "png" | "webp" | "gif" | "bmp" | "tiff" | "heic" | "avif" | "pdf";

export const FORMAT_NAMES: Record<FileFormat, string> = {
	jpeg: "JPEG",
	png: "PNG",
	webp: "WebP",
	gif: "GIF",
	bmp: "BMP",
	tiff: "TIFF",
	heic: "HEIC",
	avif: "AVIF",
	pdf: "PDF",
};

/** What the file really is, read from its first bytes. */
export function sniffFormat(bytes: Uint8Array): FileFormat | null {
	const text = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
	if (bytes[0] === 0x89 && text(1, 4) === "PNG") return "png";
	if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
	if (text(0, 4) === "GIF8") return "gif";
	if (text(0, 2) === "BM") return "bmp";
	if (text(0, 4) === "II*\0" || text(0, 4) === "MM\0*") return "tiff";
	if (text(4, 8) === "ftyp") {
		const brand = text(8, 12);
		if (brand === "avif" || brand === "avis") return "avif";
		if (/^(hei|hev|mif1|msf1)/.test(brand)) return "heic";
	}
	if (text(0, 1024).includes("%PDF-")) return "pdf";
	return null;
}

/** False when a JPEG stops before its end mark, as after an interrupted copy or download. */
export function jpegIsComplete(bytes: Uint8Array): boolean {
	let at = 2;
	// Step over the headers first: a preview picture inside them has an end mark of its own.
	while (at + 4 <= bytes.length && bytes[at] === 0xff && bytes[at + 1] !== 0xda) at += 2 + bytes[at + 2] * 256 + bytes[at + 3];
	for (let i = at; i + 1 < bytes.length; i++) if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) return true;
	return false;
}

export type Verdict = "pass" | "fail" | "look";

export interface Finding {
	label: string;
	found: string;
	verdict: Verdict;
	advice?: string;
}

const EXTENSIONS: Record<FileFormat, string[]> = {
	jpeg: ["jpg", "jpeg", "jfif"],
	png: ["png"],
	webp: ["webp"],
	gif: ["gif"],
	bmp: ["bmp"],
	tiff: ["tif", "tiff"],
	heic: ["heic", "heif"],
	avif: ["avif"],
	pdf: ["pdf"],
};

export function checkFormat(format: FileFormat | null, wanted: FileFormat, name: string): Finding {
	const label = "File type";
	if (!format) return { label, found: "Not recognized", verdict: "fail", advice: `The form needs a ${FORMAT_NAMES[wanted]} file. This one may be damaged.` };
	const extension = name.includes(".") ? (name.split(".").pop()?.toLowerCase() ?? "") : "";
	if (format !== wanted) {
		const disguised = EXTENSIONS[wanted].includes(extension);
		return {
			label,
			found: FORMAT_NAMES[format],
			verdict: "fail",
			advice: disguised
				? `The name ends in .${extension}, but the file inside is ${FORMAT_NAMES[format]}. Renaming does not convert it. Save it again as ${FORMAT_NAMES[wanted]}.`
				: `The form needs ${FORMAT_NAMES[wanted]}. Convert the file; renaming it is not enough.`,
		};
	}
	if (!EXTENSIONS[format].includes(extension)) {
		return {
			label,
			found: FORMAT_NAMES[format],
			verdict: "look",
			advice: `The file is a real ${FORMAT_NAMES[format]}, but its name does not end in .${EXTENSIONS[format][0]}. Add that ending before you upload it.`,
		};
	}
	return { label, found: FORMAT_NAMES[format], verdict: "pass" };
}

/** Passes only when the size is inside the range whether a KB is 1,000 or 1,024 bytes. */
export function checkSize(bytes: number, minKb: number, maxKb: number, wanted: FileFormat = "jpeg"): Finding {
	const label = "File size";
	const found = `${(bytes / 1024).toFixed(1)} KB (${bytes.toLocaleString("en-US")} bytes)`;
	if (bytes > maxKb * 1024) {
		const times = bytes / 1024 / maxKb;
		const extra = ((times - 1) * 100).toFixed(0);
		const howMuch = times > 2 ? `about ${times.toFixed(times < 10 ? 1 : 0)} times the limit of` : extra === "0" ? "just over" : `${extra}% over`;
		return { label, found, verdict: "fail", advice: `Too large: ${howMuch} ${maxKb} KB.` };
	}
	if (bytes < minKb * 1000) {
		return { label, found, verdict: "fail", advice: `Too small: the minimum is ${minKb} KB. ${wanted === "pdf" ? "Scan the page again at a higher resolution, or use the Minimum box of the PDF compressor to fill the file up." : "Save the picture again at a higher quality or a larger size."}` };
	}
	if (bytes > maxKb * 1000 || bytes < minKb * 1024) {
		return { label, found, verdict: "look", advice: "Right at the edge. It passes if the portal counts a KB as 1,024 bytes one way and fails the other way. Aim a little inside the range." };
	}
	return { label, found, verdict: "pass" };
}

export function checkPixels(rule: Pick<UploadRule, "pixels">, width: number, height: number): Finding {
	const label = "Pixels";
	const found = `${width} × ${height}`;
	const want = rule.pixels;
	if (!want) return { label, found, verdict: "pass", advice: "The official document gives no pixel size, so any is allowed." };
	if (want.type === "range") {
		const ok = Math.min(width, height) >= want.min && Math.max(width, height) <= want.max;
		return { label, found, verdict: ok ? "pass" : "fail", advice: ok ? undefined : `Both sides must be ${want.min} to ${want.max} pixels.` };
	}
	if (want.type === "minimum") {
		const ok = width >= want.width && height >= want.height;
		return { label, found, verdict: ok ? "pass" : "fail", advice: ok ? undefined : `The smallest size allowed is ${want.width} × ${want.height} pixels.` };
	}
	const same = width === want.width && height === want.height;
	if (want.type === "exact") return { label, found, verdict: same ? "pass" : "fail", advice: same ? undefined : `The size asked for is ${want.width} × ${want.height} pixels.` };
	return {
		label,
		found,
		verdict: same ? "pass" : "look",
		advice: same ? undefined : `${want.width} × ${want.height} pixels is preferred, not compulsory.`,
	};
}

/** Checks the name when the portal accepts one exact name only. */
export function checkName(name: string, allowed: string[], ending: string): Finding {
	const wanted = allowed.map((entry) => `${entry}.${ending}`);
	const ok = wanted.includes(name);
	return {
		label: "File name",
		found: name,
		verdict: ok ? "pass" : "fail",
		advice: ok ? undefined : `This portal accepts only fixed names. Rename the file to ${wanted.length === 1 ? wanted[0] : `the right one of: ${wanted.join(", ")}`}.`,
	};
}

export const overall = (findings: Finding[]): Verdict =>
	findings.some((finding) => finding.verdict === "fail") ? "fail" : findings.some((finding) => finding.verdict === "look") ? "look" : "pass";
