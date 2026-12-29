import { beforeAll, expect, test } from "bun:test";
import * as asn1js from "asn1js";
import { PDFDocument, PDFHexString, PDFName, PDFString } from "pdf-lib";
import { AttributeTypeAndValue, Certificate, ContentInfo, EncapsulatedContentInfo, getCrypto, IssuerAndSerialNumber, SignedData, SignerInfo } from "pkijs";
import { pdf as engine } from "@/lib/engines/pdf.js";
import { pdfFile, secretDocument } from "./pdf-fixtures";

const ROOM = 6000;
let signed: Buffer;

/** A one-page PDF signed the way Adobe Acrobat does it, with a certificate made here. */
async function sign(): Promise<Buffer> {
	const pdf = await PDFDocument.create();
	const page = pdf.addPage([400, 300]);
	const { context } = pdf;
	const signature = context.register(
		context.obj({ Type: "Sig", Filter: "Adobe.PPKLite", SubFilter: "adbe.pkcs7.detached", ByteRange: [0, 9999999999, 9999999999, 9999999999], Contents: PDFHexString.of("0".repeat(ROOM)), M: PDFString.of("D:20261230101500+05'30'") }),
	);
	const field = context.register(context.obj({ Type: "Annot", Subtype: "Widget", FT: "Sig", T: PDFString.of("Approval"), V: signature, Rect: [0, 0, 0, 0], F: 132, P: page.ref }));
	page.node.addAnnot(field);
	pdf.catalog.set(PDFName.of("AcroForm"), context.obj({ SigFlags: 3, Fields: [field] }));
	let text = Buffer.from(await pdf.save({ useObjectStreams: false })).toString("latin1");
	const start = text.indexOf(`<${"0".repeat(ROOM)}>`);
	const end = start + ROOM + 2;
	text = text.replace(/\[ 0 9999999999 9999999999 9999999999 \]/, (old) => `${`[ 0 ${start} ${end} ${text.length - end}`.padEnd(old.length - 1)}]`);
	const bytes = Buffer.from(text, "latin1");

	const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };
	const { publicKey, privateKey } = await crypto.subtle.generateKey(algorithm, true, ["sign", "verify"]);
	const certificate = new Certificate();
	certificate.version = 2;
	certificate.serialNumber = new asn1js.Integer({ value: 1 });
	for (const name of [certificate.subject, certificate.issuer]) name.typesAndValues.push(new AttributeTypeAndValue({ type: "2.5.4.3", value: new asn1js.Utf8String({ value: "Test Signer" }) }));
	certificate.notBefore.value = new Date("2020-01-01");
	certificate.notAfter.value = new Date("2021-01-01");
	await certificate.subjectPublicKeyInfo.importKey(publicKey, getCrypto(true));
	await certificate.sign(privateKey, "SHA-256");
	const data = new SignedData({
		encapContentInfo: new EncapsulatedContentInfo({ eContentType: "1.2.840.113549.1.7.1" }),
		signerInfos: [new SignerInfo({ sid: new IssuerAndSerialNumber({ issuer: certificate.issuer, serialNumber: certificate.serialNumber }) })],
		certificates: [certificate],
	});
	await data.sign(privateKey, 0, "SHA-256", new Uint8Array(Buffer.concat([bytes.subarray(0, start), bytes.subarray(end)])));
	const der = Buffer.from(new ContentInfo({ contentType: "1.2.840.113549.1.7.2", content: data.toSchema(true) }).toSchema().toBER());
	bytes.write(der.toString("hex"), start + 1, "latin1");
	return bytes;
}

const check = async (bytes: Uint8Array) => {
	const [{ text }] = await (engine as unknown as Record<string, { run: (values: unknown) => Promise<{ text: string }[]> }>)["pdf-verify-signatures"].run({ files: [pdfFile(bytes)] });
	return text;
};

beforeAll(async () => {
	signed = await sign();
});

test("an untouched file matches, and the certificate is not called trusted", async () => {
	const text = await check(signed);
	expect(text).toContain("1. Approval: signed content is unchanged");
	expect(text).toContain("Covers the whole file.");
	expect(text).toContain("2026-12-30 10:15 (UTC+05:30)");
	expect(text).toContain("CN=Test Signer");
	expect(text).toContain("itself (self-signed)");
	expect(text).toContain("2020-01-01 to 2021-01-01, now expired");
	expect(text).toContain("Not checked (certificate chain)");
	expect(text).toContain("Not checked (revocation)");
	expect(text).not.toMatch(/\bvalid signature|trusted certificate/i);
});

test("one changed byte is noticed", async () => {
	const changed = Buffer.from(signed);
	changed.write("900", changed.indexOf("400 300"), "latin1");
	expect(await check(changed)).toContain("1. Approval: DOES NOT MATCH");
});

test("something added after signing is reported, though the signed part still matches", async () => {
	const text = signed.toString("latin1");
	const root = /\/Root (\d+) 0 R/.exec(text)?.[1];
	const size = Number(/\/Size (\d+)/.exec(text)?.[1]);
	const before = /startxref\s+(\d+)/.exec(text)?.[1];
	const added = `\n${size} 0 obj\n<</Type/Note>>\nendobj\n`;
	const later = `${text}${added}xref\n${size} 1\n${String(text.length + 1).padStart(10, "0")} 00000 n \ntrailer\n<</Size ${size + 1}/Root ${root} 0 R/Prev ${before}>>\nstartxref\n${text.length + added.length}\n%%EOF\n`;
	const report = await check(Buffer.from(later, "latin1"));
	expect(report).toContain("signed content is unchanged");
	expect(report).toContain("Something was added or changed after signing");
});

test("a file without a digital signature says so", async () => {
	expect(await check(await secretDocument())).toContain("No digital signature was found");
});
