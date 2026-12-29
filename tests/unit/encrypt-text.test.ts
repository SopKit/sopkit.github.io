import { describe, expect, test } from "bun:test";
import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from "node:crypto";
import { decryptFile, encryptFile, FILE_LIMIT } from "@/lib/security/file-cipher";
import { decryptText, encryptText, fromBase64 } from "@/lib/security/text-cipher";

/** Written with Node's crypto module only, to check the format from the outside. */
function openOutside(packed: Buffer, password: string, iterations: number): string {
	const key = pbkdf2Sync(password, packed.subarray(1, 17), iterations, 32, "sha256");
	const decipher = createDecipheriv("aes-256-gcm", key, packed.subarray(17, 29));
	decipher.setAuthTag(packed.subarray(-16));
	return Buffer.concat([decipher.update(packed.subarray(29, -16)), decipher.final()]).toString("utf8");
}

function sealOutside(text: string, password: string, iterations: number, additional?: string) {
	const [salt, iv] = [randomBytes(16), randomBytes(12)];
	const cipher = createCipheriv("aes-256-gcm", pbkdf2Sync(password, salt, iterations, 32, "sha256"), iv);
	if (additional) cipher.setAAD(Buffer.from(additional));
	return { salt, iv, data: Buffer.concat([cipher.update(text, "utf8"), cipher.final(), cipher.getAuthTag()]) };
}

const TEXT = "Meet at 7 pm, gate B. कल 🙂\nSecond line";
const PASSWORD = "correct horse कमल";

describe("text", () => {
	test("an independent program opens it with 600,000 iterations", async () => {
		const sealed = Buffer.from(await encryptText(TEXT, PASSWORD), "base64");
		expect(sealed[0]).toBe(2);
		expect(openOutside(sealed, PASSWORD, 600_000)).toBe(TEXT);
	});

	test("salt and IV are new each time", async () => {
		const [first, second] = await Promise.all([encryptText("a", "b"), encryptText("a", "b")]);
		expect(first.slice(0, 40)).not.toBe(second.slice(0, 40));
	});

	test("text from the old AES page (version 1) and the old JSON format still opens", async () => {
		const { salt, iv, data } = sealOutside(TEXT, PASSWORD, 120_000);
		expect(await decryptText(Buffer.concat([Buffer.from([1]), salt, iv, data]).toString("base64"), PASSWORD)).toBe(TEXT);
		for (const format of ["SOPKIT-AES-GCM-1", "JELLYKIT-COMMUNITY-AES-GCM-1", "JELLYKIT-AES-GCM-1"]) {
			const old = sealOutside(TEXT, PASSWORD, 600_000, '{"kind":"text"}');
			const [s, i, c] = [old.salt, old.iv, old.data].map((part) => part.toString("base64"));
			const json = JSON.stringify({ format, salt: s, iv: i, metadata: { kind: "text" }, ciphertext: c });
			expect(await decryptText(json, PASSWORD)).toBe(TEXT);
			// Curly quotes from a phone keyboard and a line break from a mail program.
			expect(await decryptText(json.replaceAll('"', "”").replace("ciphertext", "cipher\ntext"), PASSWORD)).toBe(TEXT);
		}
	});

	test("results made by the live pages in December 2026 open", async () => {
		const text = "Meet at 7 pm, gate B — कल";
		expect(await decryptText("Aeyfk/lJQOre0Oa/mU1kAPrV33ULDW1XCzZ3wlKyS0Ytk01/atzaeFKIrueEgW//OoLgg46cCPBJ0XImaKd91UfHLjYVAsv50vTJpA==", "tiger-lamp-42")).toBe(text);
		expect(
			await decryptText(
				'{"format":"SOPKIT-AES-GCM-1","salt":"3v6Sgv0S6DGlPqqcBZuA4w==","iv":"/3F1NPsSDH3tKR9i","metadata":{"kind":"text"},"ciphertext":"Y34S5oOH9PtM14ibE9QHWGO8oT+ByKnpPyxl2PyV/p6q+iiEdlzB4cCvA6YCfSM="}',
				"tiger-lamp-42",
			),
		).toBe(text);
	});

	test("line breaks, spaces and invisible characters inside the block do not matter", async () => {
		const sealed = await encryptText(TEXT, PASSWORD);
		expect(await decryptText(`  ${sealed.replace(/(.{40})/g, "$1\r\n")}\u200b `, PASSWORD)).toBe(TEXT);
	});

	test("a wrong password or any changed byte is refused", async () => {
		const sealed = await encryptText("short", PASSWORD);
		expect(decryptText(sealed, "correct horse")).rejects.toThrow("password is wrong, or the encrypted data was changed");
		const bytes = Buffer.from(sealed, "base64");
		for (const at of [1, 17, 29, bytes.length - 1]) {
			const changed = Buffer.from(bytes);
			changed[at] ^= 1;
			expect(decryptText(changed.toString("base64"), PASSWORD)).rejects.toThrow("Could not decrypt");
		}
		expect(decryptText(bytes.subarray(0, -1).toString("base64"), PASSWORD)).rejects.toThrow("Could not decrypt");
	});

	test("other text and empty fields get their own message", async () => {
		for (const wrong of ["hello", '{"format":"other"}', "U2FsdGVkX1+abc=", "नमस्ते"]) {
			expect(decryptText(wrong, "x")).rejects.toThrow("not text encrypted on SopKit");
		}
		expect(encryptText("", "x")).rejects.toThrow("Enter the text");
		expect(encryptText("x", "")).rejects.toThrow("Enter a password");
	});
});

describe("files", () => {
	test("round trip keeps bytes and name, and the envelope is the old one", async () => {
		// Not a multiple of 3, and long enough for more than one Base64 piece.
		const bytes = new Uint8Array(randomBytes(3 * 2 ** 18 + 100_001));
		const sealed = await encryptFile(new File([bytes], 'Ada "2026".pdf', { type: "application/pdf" }), PASSWORD, PASSWORD);
		expect(sealed.name).toBe('Ada "2026".pdf.encrypted.json');
		const envelope = JSON.parse(await sealed.blob.text());
		expect(Object.keys(envelope)).toEqual(["format", "salt", "iv", "metadata", "ciphertext"]);
		expect(envelope.format).toBe("SOPKIT-AES-GCM-1");

		// The way the engine opened files before: standard Base64 and the metadata as additional data.
		const data = Buffer.from(envelope.ciphertext, "base64");
		const decipher = createDecipheriv("aes-256-gcm", pbkdf2Sync(PASSWORD, Buffer.from(envelope.salt, "base64"), 600_000, 32, "sha256"), Buffer.from(envelope.iv, "base64"));
		decipher.setAAD(Buffer.from(JSON.stringify(envelope.metadata)));
		decipher.setAuthTag(data.subarray(-16));
		expect(Buffer.compare(Buffer.concat([decipher.update(data.subarray(0, -16)), decipher.final()]), Buffer.from(bytes))).toBe(0);

		const opened = await decryptFile(new File([sealed.blob], sealed.name), PASSWORD);
		expect(opened.name).toBe('Ada "2026".pdf');
		expect(Buffer.compare(Buffer.from(await opened.blob.arrayBuffer()), Buffer.from(bytes))).toBe(0);
	});

	test("a changed name, a typing mistake and a wrong file are refused", async () => {
		const sealed = await encryptFile(new File(["x"], "a.txt"), "p", "p");
		const renamed = (await sealed.blob.text()).replace('"name":"a.txt"', '"name":"b.txt"');
		expect(decryptFile(new File([renamed], "x"), "p")).rejects.toThrow("Could not decrypt");
		expect(encryptFile(new File(["x"], "a.txt"), "secret", "secert")).rejects.toThrow("two passwords are different");
		expect(decryptFile(new File(["plain"], "a.txt"), "p")).rejects.toThrow("not encrypted with Encrypt File");
		expect(encryptFile(undefined, "p", "p")).rejects.toThrow("Choose a file first.");
		const huge = { size: FILE_LIMIT + 1, name: "big" } as File;
		expect(encryptFile(huge, "p", "p")).rejects.toThrow("The limit is 250 MB");
	});

	test("Base64 in pieces decodes to the same bytes", () => {
		const bytes = randomBytes(2 ** 20 + 5);
		expect(Buffer.compare(Buffer.from(fromBase64(bytes.toString("base64"))), bytes)).toBe(0);
	});
});
