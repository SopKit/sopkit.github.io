import { PdfFileError } from "./open-pdf";

/** Reads a Word file into simple HTML plus its pictures. */

export interface WordDocument {
	html: string;
	images: Map<string, Uint8Array>;
	title: string;
	author: string;
	/** Points, from the first section of the document. */
	page: { width: number; height: number; margin: number };
}

export const WORD_CSS = ".center{text-align:center}.right{text-align:right}.break{page-break-before:always}";

const xml = (text: string, name: string) =>
	(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`).exec(text)?.[1] ?? "").replace(/&(lt|gt|quot|apos|amp);/g, (_, key: string) => ({ lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" })[key] as string).trim();

/** Paper size and margins, written in twentieths of a point. */
export function pageOf(documentXml: string) {
	const section = /<w:sectPr[\s\S]*?<\/w:sectPr>/.exec(documentXml)?.[0] ?? "";
	const read = (tag: string, name: string) => Number(new RegExp(`<w:${tag}[^>]*\\sw:${name}="(-?\\d+)"`).exec(section)?.[1]) / 20;
	const [width, height] = [read("pgSz", "w"), read("pgSz", "h")];
	const margin = (read("pgMar", "left") + read("pgMar", "right")) / 2;
	return { width: width > 100 && width < 3000 ? width : 595.28, height: height > 100 && height < 3000 ? height : 841.89, margin: margin >= 0 && margin < width / 3 ? margin : 56.7 };
}

/** Widths in pixels at which Word shows the pictures, in reading order. */
export function pictureWidths(documentXml: string): number[] {
	const drawings = documentXml.replace(/<mc:Choice[\s\S]*?<\/mc:Choice>/g, "").match(/<w:drawing>[\s\S]*?<\/w:drawing>/g) ?? [];
	return drawings.flatMap((drawing) => {
		const width = Math.round(Number(/<wp:extent[^>]*\scx="(\d+)"/.exec(drawing)?.[1]) / 9525) || 0;
		return Array.from(drawing.matchAll(/<a:blip\b[^>]*r:(?:embed|link)=/g), () => width);
	});
}

export async function readWord(file: File): Promise<WordDocument> {
	const bytes = new Uint8Array(await file.arrayBuffer());
	if (bytes[0] === 0xd0 && bytes[1] === 0xcf) {
		throw new PdfFileError(`"${file.name}" is an old .doc file or is locked with a password. Open it in Word, remove the password if there is one, and save it as .docx.`);
	}
	if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new PdfFileError(`"${file.name}" is not a Word document inside, whatever its name says. Save it as .docx in Word or Google Docs.`);
	const [{ strFromU8, unzipSync }, mammoth] = await Promise.all([import("fflate"), import("mammoth")]);
	let parts: Record<string, Uint8Array>;
	try {
		parts = unzipSync(bytes, { filter: ({ name }) => name === "word/document.xml" || name === "docProps/core.xml" });
		if (!parts["word/document.xml"]) throw new Error("no document");
	} catch {
		throw new PdfFileError(`"${file.name}" is damaged or is not a Word document, so it cannot be read. Open it in Word and save a new copy.`);
	}
	const core = parts["docProps/core.xml"] ? strFromU8(parts["docProps/core.xml"]) : "";
	const images = new Map<string, Uint8Array>();
	const documentXml = strFromU8(parts["word/document.xml"]);
	const widths = pictureWidths(documentXml);
	const place = mammoth as unknown as { transforms: { paragraph: (change: (paragraph: Record<string, unknown>) => unknown) => unknown }; images: { imgElement: (read: (image: { read: () => Promise<ArrayBuffer | Uint8Array> }) => Promise<{ src: string; width: string }>) => unknown } };
	const { value } = await mammoth
		.convertToHtml(
			{ arrayBuffer: bytes.buffer as ArrayBuffer },
			{
				styleMap: ["p[style-name='sopkit center'] => p.center:fresh", "p[style-name='sopkit right'] => p.right:fresh", "br[type='page'] => p.break:fresh", "u => u", "p[style-name='Title'] => h1.center:fresh", "p[style-name='Subtitle'] => p.center:fresh > em"],
				convertImage: place.images.imgElement(async (image) => {
					const at = images.size;
					const name = `picture-${at}`;
					images.set(name, new Uint8Array());
					images.set(name, new Uint8Array(await image.read()));
					return { src: name, width: widths[at] ? String(widths[at]) : "" };
				}),
				transformDocument: place.transforms.paragraph((paragraph) => {
					const side = paragraph.alignment;
					const plain = !paragraph.styleName || /^(normal|body text)$/i.test(String(paragraph.styleName));
					return plain && !paragraph.numbering && (side === "center" || side === "right") ? { ...paragraph, styleId: `sopkit-${side}`, styleName: `sopkit ${side}` } : paragraph;
				}),
			} as never,
		)
		.catch(() => {
			throw new PdfFileError(`"${file.name}" could not be read. Open it in Word and save a new copy.`);
		});
	return { html: value, images, title: xml(core, "dc:title"), author: xml(core, "dc:creator"), page: pageOf(documentXml) };
}

/** The same document with its pictures written into the HTML. */
export async function withPictures({ html, images }: WordDocument): Promise<string> {
	const urls = new Map<string, string>();
	for (const [name, bytes] of images) {
		urls.set(
			name,
			await new Promise<string>((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = () => resolve(String(reader.result));
				reader.onerror = () => reject(reader.error);
				reader.readAsDataURL(new Blob([bytes as BlobPart], { type: bytes[0] === 0x89 ? "image/png" : bytes[0] === 0xff ? "image/jpeg" : "image/gif" }));
			}),
		);
	}
	return html.replace(/src="(picture-\d+)"/g, (whole, name: string) => (urls.has(name) ? `src="${urls.get(name)}"` : whole));
}
