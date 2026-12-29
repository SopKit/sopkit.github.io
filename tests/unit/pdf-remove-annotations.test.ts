import { expect, test } from "bun:test";
import { unzipSync } from "fflate";
import { PDFDocument } from "pdf-lib";
import { pdf as engine } from "@/lib/engines/pdf.js";
import { pdfFile, SECRET, secretDocument, storedText } from "./pdf-fixtures";
import { awkwardPages, seen } from "./pdf-seen";
import { addAnnotations } from "@/lib/pdf/annotate";

type Output = { name: string; blob: Blob; text?: string };
const run = async (tool: string, bytes: Uint8Array, values: Record<string, unknown> = {}) => {
	const [output] = await (engine as unknown as Record<string, { run: (values: unknown) => Promise<Output[]> }>)[tool].run({ files: [pdfFile(bytes)], ...values });
	return { ...output, bytes: new Uint8Array(await output.blob.arrayBuffer()) };
};

async function commented() {
	const pdf = await awkwardPages();
	const mark = { color: "#d92020", areas: [{ x: 10, y: 10, width: 50, height: 20 }] };
	addAnnotations(pdf, [
		{ ...mark, kind: "note", page: 1, comment: "PRIVATENOTE" },
		{ ...mark, kind: "highlight", page: 2 },
	]);
	pdf.getPage(0).node.addAnnot(pdf.context.register(pdf.context.obj({ Type: "Annot", Subtype: "Link", Rect: [10, 10, 40, 40] })));
	return pdf.save();
}

test("comments go, links stay, and the words of the comment are no longer stored", async () => {
	const source = await commented();
	expect(await storedText(source)).toContain("PRIVATENOTE");
	const { bytes, text } = await run("pdf-remove-annotations", source, { pages: "", types: "Comments and marks" });
	expect(text).toBe("Removed: 1 × note, 1 × highlight\nKept: 1 × link");
	expect(await storedText(bytes)).not.toContain("PRIVATENOTE");
	expect((await seen(bytes)).flatMap(({ marks }) => marks.map(({ kind }) => kind))).toEqual(["Link"]);
});

test("form fields are never removed", async () => {
	const { bytes, text } = await run("pdf-remove-annotations", await secretDocument(), { pages: "", types: "Comments, marks and links" });
	expect(text).toBe("Removed: 3 × link, 1 × note\nKept: 2 × form field");
	expect((await PDFDocument.load(bytes)).getForm().getFields().length).toBe(2);
});

test("says so when there is nothing to remove", async () => {
	await expect(run("pdf-remove-annotations", await commented(), { pages: "3", types: "Links" })).rejects.toThrow(/Nothing of this kind/);
});

test("split by bookmark: one file per chapter, each without the pages of the others", async () => {
	const { bytes, text } = await run("pdf-split-by-bookmark", await secretDocument(), { level: "Top-level bookmarks" });
	expect(text?.split("\n")).toEqual(["001-Start.pdf: page 1", `002-${SECRET} chapter.pdf: page 2`, "003-Third.pdf: pages 3-4"]);
	const parts = unzipSync(bytes);
	expect(await Promise.all(Object.values(parts).map(async (part) => (await storedText(part)).includes(SECRET)))).toEqual([false, true, false]);
	await expect(run("pdf-split-by-bookmark", await (await awkwardPages()).save())).rejects.toThrow(/has no bookmarks/);
});
