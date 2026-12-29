/**
 * Reads the parts of an EPUB that describe the book: container.xml, the package
 * document (OPF), encryption.xml and the table of contents (EPUB 3 nav or EPUB 2 NCX).
 */
import { EpubArchive, EpubError, LIMITS, fragmentOf, resolvePath } from "./archive";
import { attr, childElements, decodeText, descendants, localName, parseXhtml, parseXml, textOf, type DomParserLike } from "./dom";

export interface ManifestItem {
	path: string;
	mediaType: string;
	properties: string[];
}

export interface TocEntry {
	title: string;
	/** File inside the archive, or null for a heading without a link. */
	path: string | null;
	fragment: string;
	children: TocEntry[];
}

export interface EpubPackage {
	version: string;
	title: string;
	authors: string[];
	language: string;
	/** Content files in reading order. */
	spine: string[];
	manifest: Map<string, ManifestItem>;
	coverImage: string | null;
	fixedLayout: boolean;
	toc: TocEntry[];
	tocSource: "nav" | "ncx" | "none";
}

const FONT_OBFUSCATION = new Set(["http://www.idpf.org/2008/embedding", "http://ns.adobe.com/pdf/enc#RC"]);
const FONT_FILE = /\.(ttf|otf|ttc|woff2?|dfont)$/i;

async function readText(archive: EpubArchive, path: string): Promise<string | null> {
	const bytes = await archive.read(path, LIMITS.textBytes);
	return bytes ? decodeText(bytes) : null;
}

/**
 * Refuses copy-protected books. Scrambled fonts are normal in unprotected
 * EPUBs, so only encryption of anything other than a font counts.
 */
export async function assertNoDrm(archive: EpubArchive, parser: DomParserLike): Promise<void> {
	const path = archive.find("META-INF/encryption.xml");
	if (!path) return;
	const source = await readText(archive, path);
	const doc = source ? parseXml(parser, source) : null;
	if (!doc) return;
	for (const data of descendants(doc, "EncryptedData")) {
		const algorithm = attr(descendants(data, "EncryptionMethod")[0] ?? data, "Algorithm");
		const uri = attr(descendants(data, "CipherReference")[0] ?? data, "URI");
		const target = resolvePath("", uri.replace(/^\/+/, "")) ?? uri;
		if (FONT_OBFUSCATION.has(algorithm) && !/\.(x?html?|xml|opf|ncx|svg|css|jpe?g|png|gif|webp)$/i.test(target)) continue;
		if (FONT_FILE.test(target)) continue;
		throw new EpubError(
			"drm",
			"This EPUB is protected with DRM: its pages are encrypted for one account or app, so it cannot be converted here. Nothing was changed. Use the app or shop you got it from to read or print it, or ask the seller for a DRM-free copy.",
		);
	}
}

async function findPackagePath(archive: EpubArchive, parser: DomParserLike): Promise<string> {
	const container = archive.find("META-INF/container.xml");
	if (container) {
		const source = await readText(archive, container);
		const doc = source ? parseXml(parser, source) : null;
		for (const root of doc ? descendants(doc, "rootfile") : []) {
			const found = archive.find(resolvePath("", attr(root, "full-path")));
			if (found) return found;
		}
	}
	const opf = archive.paths().find((p) => /\.opf$/i.test(p));
	if (opf) return opf;
	const names = archive.paths();
	if (names.some((n) => n.startsWith("word/"))) throw new EpubError("not-epub", "This is a Word document (.docx), not an EPUB.");
	throw new EpubError("not-epub", "This ZIP file is not an EPUB: it has no package document that lists the chapters.");
}

function readNavList(list: Element, navPath: string, depth: number, budget: { left: number }): TocEntry[] {
	const out: TocEntry[] = [];
	for (const li of childElements(list, "li")) {
		if (budget.left-- <= 0) break;
		const label = childElements(li).find((c) => localName(c) !== "ol" && localName(c) !== "ul");
		const link = label && (localName(label) === "a" ? label : descendants(label, "a")[0]);
		const href = link ? attr(link, "href") : "";
		const nested = childElements(li).find((c) => localName(c) === "ol" || localName(c) === "ul");
		out.push({
			title: textOf(label),
			path: href ? resolvePath(navPath, href) : null,
			fragment: fragmentOf(href),
			children: nested && depth < 8 ? readNavList(nested, navPath, depth + 1, budget) : [],
		});
	}
	return out;
}

/** EPUB 3 navigation document. */
export function parseNav(parser: DomParserLike, source: string, navPath: string): TocEntry[] {
	const doc = parseXhtml(parser, source);
	if (!doc) return [];
	const navs = descendants(doc, "nav");
	const nav = navs.find((n) => attr(n, "epub:type").split(/\s+/).includes("toc")) ?? navs.find((n) => attr(n, "role") === "doc-toc") ?? navs[0];
	const list = nav && (descendants(nav, "ol")[0] ?? descendants(nav, "ul")[0]);
	return list ? readNavList(list, navPath, 0, { left: 5000 }) : [];
}

/** EPUB 2 NCX table of contents. */
export function parseNcx(parser: DomParserLike, source: string, ncxPath: string): TocEntry[] {
	const doc = parseXml(parser, source);
	const map = doc && descendants(doc, "navMap")[0];
	if (!map) return [];
	const budget = { left: 5000 };
	const read = (parent: Element, depth: number): TocEntry[] => {
		const out: TocEntry[] = [];
		for (const point of childElements(parent, "navpoint")) {
			if (budget.left-- <= 0) break;
			const src = attr(childElements(point, "content")[0] ?? point, "src");
			out.push({
				title: textOf(childElements(point, "navlabel")[0]),
				path: src ? resolvePath(ncxPath, src) : null,
				fragment: fragmentOf(src),
				children: depth < 8 ? read(point, depth + 1) : [],
			});
		}
		return out;
	};
	return read(map, 0);
}

export async function readPackage(archive: EpubArchive, parser: DomParserLike): Promise<EpubPackage> {
	const opfPath = await findPackagePath(archive, parser);
	const source = await readText(archive, opfPath);
	const doc = source ? parseXml(parser, source) : null;
	if (!doc) throw new EpubError("damaged", "This EPUB is damaged: the list of its chapters (the OPF file) cannot be read.");

	const manifest = new Map<string, ManifestItem>();
	const manifestEl = descendants(doc, "manifest")[0];
	for (const item of manifestEl ? childElements(manifestEl, "item") : []) {
		const path = archive.find(resolvePath(opfPath, attr(item, "href")));
		if (path) {
			manifest.set(attr(item, "id"), {
				path,
				mediaType: attr(item, "media-type").toLowerCase(),
				properties: attr(item, "properties").split(/\s+/).filter(Boolean),
			});
		}
	}

	const spineEl = descendants(doc, "spine")[0];
	const spine: string[] = [];
	for (const ref of spineEl ? childElements(spineEl, "itemref") : []) {
		const item = manifest.get(attr(ref, "idref"));
		if (item && !spine.includes(item.path)) spine.push(item.path);
	}
	if (spine.length === 0) throw new EpubError("damaged", "This EPUB is damaged: none of the chapters it lists are in the file.");

	const metadata = descendants(doc, "metadata")[0];
	const meta = (name: string) => (metadata ? descendants(metadata, name) : []);
	const creators = meta("creator").filter((c) => textOf(c));
	const authors = creators.filter((c) => ["", "aut"].includes(attr(c, "opf:role")));
	const metas = meta("meta");
	const coverId = metas.find((m) => attr(m, "name").toLowerCase() === "cover");
	const cover =
		[...manifest.values()].find((i) => i.properties.includes("cover-image")) ??
		(coverId ? manifest.get(attr(coverId, "content")) : undefined);

	const pkg: EpubPackage = {
		version: attr(doc.documentElement, "version") || "2.0",
		title: meta("title").map((t) => textOf(t)).find(Boolean) ?? "",
		authors: (authors.length ? authors : creators).map((c) => textOf(c)),
		language: textOf(meta("language")[0]),
		spine,
		manifest,
		coverImage: cover && /^image\//.test(cover.mediaType) ? cover.path : null,
		fixedLayout: metas.some((m) => attr(m, "property") === "rendition:layout" && textOf(m) === "pre-paginated"),
		toc: [],
		tocSource: "none",
	};

	const nav = [...manifest.values()].find((i) => i.properties.includes("nav"));
	if (nav) {
		const text = await readText(archive, nav.path);
		pkg.toc = text ? parseNav(parser, text, nav.path) : [];
		if (pkg.toc.length) pkg.tocSource = "nav";
	}
	if (pkg.toc.length === 0) {
		const ncx =
			manifest.get(spineEl ? attr(spineEl, "toc") : "") ??
			[...manifest.values()].find((i) => i.mediaType === "application/x-dtbncx+xml" || /\.ncx$/i.test(i.path));
		const text = ncx ? await readText(archive, ncx.path) : null;
		pkg.toc = text ? parseNcx(parser, text, ncx.path) : [];
		if (pkg.toc.length) pkg.tocSource = "ncx";
	}
	return pkg;
}
