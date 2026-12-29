import { describe, expect, test } from "bun:test";
import { identifyFile } from "@/lib/files/file-type";
import { makeZip } from "@/lib/files/zip-write";

const bytes = (hex: string, length = 64) => {
	const data = new Uint8Array(length);
	data.set((hex.match(/../g) ?? []).map((pair) => Number.parseInt(pair, 16)));
	return data;
};
const file = (name: string, ...parts: BlobPart[]) => new File(parts, name);
const see = async (name: string, ...parts: BlobPart[]) => {
	const { kind, verdict } = await identifyFile(file(name, ...parts));
	return [kind?.mime ?? null, verdict];
};

/** Signatures as listed at https://en.wikipedia.org/wiki/List_of_file_signatures */
describe("signatures", () => {
	test.each([
		["photo.png", "89504e470d0a1a0a", "image/png"],
		["photo.jpeg", "ffd8ffe000104a464946", "image/jpeg"],
		["photo.gif", "474946383961", "image/gif"],
		["photo.webp", "524946460000000057454250", "image/webp"],
		["sound.wav", "524946460000000057415645", "audio/wav"],
		["scan.tif", "49492a00", "image/tiff"],
		["scan.tiff", "4d4d002a", "image/tiff"],
		["a.7z", "377abcaf271c", "application/x-7z-compressed"],
		["a.rar", "526172211a0700", "application/vnd.rar"],
		["a.gz", "1f8b08", "application/gzip"],
		["song.mp3", "494433", "audio/mpeg"],
		["song.mp3", "fffb9064", "audio/mpeg"],
		["font.ttf", "00010000000f0080", "font/ttf"],
		["clip.mp4", "00000018667479706d703432", "video/mp4"],
		["clip.mov", "0000001466747970717420200000", "video/quicktime"],
		["photo.heic", "0000001866747970686569630000", "image/heic"],
		["photo.avif", "0000001c6674797061766966", "image/avif"],
		["data.sqlite", "53514c69746520666f726d6174203300", "application/vnd.sqlite3"],
		["tool", "7f454c46", "application/x-elf"],
		["App.class", "cafebabe00000034", "application/java-vm"],
	])("%s", async (name, hex, mime) => {
		const { kind, verdict } = await identifyFile(file(name, bytes(hex)));
		expect(kind?.mime).toBe(mime);
		expect(verdict).toBe(name.includes(".") ? "match" : "no-ending");
	});

	test("PDF, tar and ISO marks that are not at the start", async () => {
		expect(await see("a.pdf", "\n\n%PDF-1.7\n")).toEqual(["application/pdf", "match"]);
		const tar = new Uint8Array(1024);
		tar.set(new TextEncoder().encode("ustar"), 257);
		expect(await see("a.tar", tar)).toEqual(["application/x-tar", "match"]);
		const iso = new Uint8Array(34_000);
		iso.set(new TextEncoder().encode("CD001"), 32_769);
		expect(await see("a.iso", iso)).toEqual(["application/x-iso9660-image", "match"]);
	});

	test("a Windows program and a library", async () => {
		const program = bytes("4d5a", 256);
		program[60] = 128;
		program.set([0x50, 0x45, 0, 0], 128);
		expect((await identifyFile(file("a.exe", program))).kind?.label).toBe("Windows program");
		program[128 + 23] = 0x20;
		expect((await identifyFile(file("a.dll", program))).kind?.label).toBe("Windows library (DLL)");
	});
});

describe("files inside a ZIP container", () => {
	const pack = (...paths: string[]) => makeZip(paths.map((path) => ({ path, file: new Blob(["x"]) })));
	test("Office, e-book, app and plain ZIP", async () => {
		expect((await identifyFile(file("a.docx", await pack("[Content_Types].xml", "word/document.xml")))).kind?.label).toBe("Word document");
		expect((await identifyFile(file("a.xlsx", await pack("[Content_Types].xml", "xl/workbook.xml")))).verdict).toBe("match");
		expect((await identifyFile(file("a.docx", await pack("[Content_Types].xml", "word/document.xml", "word/vbaProject.bin")))).verdict).toBe("mismatch");
		expect((await identifyFile(file("a.apk", await pack("AndroidManifest.xml", "classes.dex")))).kind?.label).toBe("Android app");
		expect((await identifyFile(file("a.zip", await pack("photo.jpg")))).kind?.label).toBe("ZIP archive");
	});
});

describe("text", () => {
	test("tells text formats apart", async () => {
		expect(await see("a.svg", '<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"/>')).toEqual(["image/svg+xml", "match"]);
		expect(await see("a.html", "<!DOCTYPE html><html></html>")).toEqual(["text/html", "match"]);
		expect(await see("a.json", '{"a": 1}')).toEqual(["application/json", "match"]);
		expect(await see("a.txt", "नमस्ते दुनिया")).toEqual(["text/plain", "match"]);
		expect(await see("a.csv", "a,b\n1,2")).toEqual(["text/plain", "match"]);
		expect(await see("latin1.txt", new Uint8Array([0x63, 0x61, 0x66, 0xe9]))).toEqual(["text/plain", "match"]);
		expect(await see("utf16.txt", new Uint8Array([0xff, 0xfe, 0x41, 0, 0x42, 0]))).toEqual(["text/plain", "match"]);
	});
});

describe("names that do not fit", () => {
	test("a renamed picture, a failed download and a disguised program", async () => {
		const png = await identifyFile(file("photo.jpg", bytes("89504e470d0a1a0a")));
		expect(png.verdict).toBe("mismatch");
		expect(png.message).toContain("Rename it to .png");
		const page = await identifyFile(file("invoice.pdf", "<!DOCTYPE html><title>404</title>"));
		expect(page.verdict).toBe("mismatch");
		expect(page.message).toContain("error or sign-in page");
		const program = bytes("4d5a", 256);
		program[60] = 128;
		program.set([0x50, 0x45, 0, 0], 128);
		expect((await identifyFile(file("invoice.pdf", program))).message).toContain("Do not open it");
	});
	test("no ending, unknown ending, unknown content, empty file", async () => {
		expect(await see("README", "hello")).toEqual(["text/plain", "no-ending"]);
		expect(await see("a.xyz", bytes("ffd8ff"))).toEqual(["image/jpeg", "other-ending"]);
		expect(await see("a.dat", new Uint8Array([1, 2, 3, 0, 5]))).toEqual([null, "unknown"]);
		expect(await see("a.txt")).toEqual([null, "empty"]);
	});
});
