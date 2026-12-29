import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFObjectCopier, PDFPage, type PDFPageLeaf, PDFRef, PDFString, type PDFObject } from "pdf-lib";
import { dropHiddenPages, reachableFrom } from "./drop-hidden-pages";
import { PdfFileError } from "./open-pdf";

/**
 * Builds a new PDF from chosen pages of one or more files.
 *
 * Starting from an empty file means nothing of the left-out pages can come
 * along by accident. What belongs to the kept pages is carried over on purpose:
 * bookmarks and links that lead to them, form fields and layer settings.
 */

const N = PDFName.of;

type Target = { page: number; view: PDFObject[] };

/** Follows a destination, given directly or by name, to a page index. */
function targetFinder(source: PDFDocument): (destination: PDFObject | undefined) => Target | null {
	const { context, catalog } = source;
	const indexes = new Map<PDFObject, number>();
	source.getPages().forEach((page, index) => {
		if (!indexes.has(page.ref)) indexes.set(page.ref, index);
	});
	let named: Map<string, PDFObject> | null = null;
	const readNames = () => {
		const names = new Map<string, PDFObject>();
		const old = catalog.lookup(N("Dests"));
		if (old instanceof PDFDict) for (const [key, value] of old.entries()) names.set(key.decodeText(), value);
		const root = catalog.lookup(N("Names"));
		const queue: PDFObject[] = [];
		const tree = root instanceof PDFDict ? root.lookup(N("Dests")) : undefined;
		if (tree) queue.push(tree);
		const seen = new Set<PDFObject>();
		while (queue.length) {
			const node = queue.pop() as PDFObject;
			if (!(node instanceof PDFDict) || seen.has(node)) continue;
			seen.add(node);
			const kids = node.lookup(N("Kids"));
			if (kids instanceof PDFArray) for (let i = 0; i < kids.size(); i++) queue.push(kids.lookup(i));
			const pairs = node.lookup(N("Names"));
			if (!(pairs instanceof PDFArray)) continue;
			for (let i = 0; i + 1 < pairs.size(); i += 2) {
				const key = pairs.lookup(i);
				if (key instanceof PDFString || key instanceof PDFHexString) names.set(key.decodeText(), pairs.get(i + 1));
			}
		}
		return names;
	};
	const find = (value: PDFObject | undefined, depth = 0): Target | null => {
		const destination = value instanceof PDFRef ? context.lookup(value) : value;
		if (depth > 3 || !destination) return null;
		if (destination instanceof PDFArray) {
			const page = indexes.get(destination.get(0));
			return page === undefined ? null : { page, view: destination.asArray().slice(1) };
		}
		if (destination instanceof PDFDict) return find(destination.get(N("D")), depth + 1);
		if (destination instanceof PDFName || destination instanceof PDFString || destination instanceof PDFHexString) {
			named ??= readNames();
			return find(named.get(destination.decodeText()), depth + 1);
		}
		return null;
	};
	return find;
}

/** The destination of a link or bookmark, from its own entry or its "go to" action. */
function destinationOf(holder: PDFDict): PDFObject | undefined {
	const own = holder.get(N("Dest"));
	if (own) return own;
	const action = holder.lookup(N("A"));
	return action instanceof PDFDict && action.lookup(N("S")) === N("GoTo") ? action.get(N("D")) : undefined;
}

/** Links by name need the name list of the old file. Write the page into the link itself instead. */
function spellOutLinks(source: PDFDocument, find: ReturnType<typeof targetFinder>) {
	const pages = source.getPages();
	for (const page of pages) {
		const list = page.node.lookup(N("Annots"));
		if (!(list instanceof PDFArray)) continue;
		for (let i = 0; i < list.size(); i++) {
			const link = list.lookup(i);
			if (!(link instanceof PDFDict) || link.lookup(N("Subtype")) !== N("Link")) continue;
			const destination = destinationOf(link);
			if (!destination || (destination instanceof PDFRef ? source.context.lookup(destination) : destination) instanceof PDFArray) continue;
			const target = find(destination);
			if (!target) continue;
			link.delete(N("A"));
			link.set(N("Dest"), source.context.obj([pages[target.page].ref, ...target.view]));
		}
	}
}

interface Bookmark {
	title: PDFObject;
	target: Target | null;
	children: Bookmark[];
}

function readBookmarks(source: PDFDocument, find: ReturnType<typeof targetFinder>): Bookmark[] {
	const seen = new Set<PDFDict>();
	const walk = (parent: PDFDict, depth: number): Bookmark[] => {
		const items: Bookmark[] = [];
		let item = parent.lookup(N("First"));
		while (item instanceof PDFDict && !seen.has(item) && depth < 64) {
			seen.add(item);
			const title = item.lookup(N("Title"));
			if (title) items.push({ title, target: find(destinationOf(item)), children: walk(item, depth + 1) });
			item = item.lookup(N("Next"));
		}
		return items;
	};
	const root = source.catalog.lookup(N("Outlines"));
	return root instanceof PDFDict ? walk(root, 0) : [];
}

function writeBookmarks(output: PDFDocument, bookmarks: Bookmark[], pageRef: (page: number) => PDFRef | undefined) {
	const { context } = output;
	/** A heading whose own page was left out says something about that page, so only its kept children stay. */
	const kept = (items: Bookmark[]): Bookmark[] =>
		items.flatMap((item) => {
			const children = kept(item.children);
			return item.target && pageRef(item.target.page) ? [{ ...item, children }] : children;
		});
	const wanted = kept(bookmarks);
	if (!wanted.length) return;
	let root = output.catalog.lookup(N("Outlines"));
	let rootRef = output.catalog.get(N("Outlines")) as PDFRef;
	if (!(root instanceof PDFDict)) {
		root = context.obj({ Type: "Outlines" });
		rootRef = context.register(root);
		output.catalog.set(N("Outlines"), rootRef);
	}
	const write = (items: Bookmark[], parent: PDFDict, parentRef: PDFRef) => {
		const nodes = items.map((item) => {
			const { page, view } = item.target as Target;
			const dict = context.obj({ Title: item.title.clone(context), Parent: parentRef, Dest: [pageRef(page) as PDFRef, ...view.map((part) => part.clone(context))] });
			return { dict, ref: context.register(dict), children: item.children };
		});
		let previous = parent.get(N("Last")) as PDFRef | undefined;
		for (const node of nodes) {
			if (previous) {
				node.dict.set(N("Prev"), previous);
				context.lookup(previous, PDFDict).set(N("Next"), node.ref);
			} else parent.set(N("First"), node.ref);
			previous = node.ref;
			if (node.children.length) {
				write(node.children, node.dict, node.ref);
				// A negative count shows the entry closed.
				node.dict.set(N("Count"), context.obj(-node.children.length));
			}
		}
		if (previous) parent.set(N("Last"), previous);
	};
	const before = Number(root instanceof PDFDict ? (root.get(N("Count"))?.toString() ?? 0) : 0);
	write(wanted, root as PDFDict, rootRef);
	(root as PDFDict).set(N("Count"), context.obj(before + wanted.length));
}

/** Copies the show/hide settings of layers, so content that was switched off does not appear. */
function carryLayers(output: PDFDocument, source: PDFDocument, copier: PDFObjectCopier) {
	const settings = source.catalog.get(N("OCProperties"));
	if (!settings) return;
	const copied = copier.copy(settings);
	const layers = copied instanceof PDFRef ? output.context.lookup(copied) : copied;
	if (!(layers instanceof PDFDict)) return;
	const used = reachableFrom(output.context, output.getPages().map((page) => page.ref));
	const prune = (object: PDFObject | undefined) => {
		const value = object instanceof PDFRef ? output.context.lookup(object) : object;
		if (value instanceof PDFArray) {
			for (let i = value.size() - 1; i >= 0; i--) {
				const item = value.get(i);
				const layer = item instanceof PDFRef ? output.context.lookup(item) : undefined;
				if (layer instanceof PDFDict && layer.lookup(N("Type")) === N("OCG") && !used.has(item as PDFRef)) value.remove(i);
				else prune(item);
			}
		} else if (value instanceof PDFDict && value.lookup(N("Type")) !== N("OCG")) {
			for (const item of value.values()) prune(item);
		}
	};
	prune(layers);
	const existing = output.catalog.lookup(N("OCProperties"));
	if (!(existing instanceof PDFDict)) {
		if ((layers.lookup(N("OCGs")) as PDFArray | undefined)?.size?.()) output.catalog.set(N("OCProperties"), layers);
		return;
	}
	const join = (into: PDFDict | undefined, from: PDFDict | undefined, key: string) => {
		const more = from?.lookup(N(key));
		if (!into || !(more instanceof PDFArray)) return;
		const list = into.lookup(N(key));
		if (list instanceof PDFArray) for (const item of more.asArray()) list.push(item);
		else into.set(N(key), more);
	};
	join(existing, layers, "OCGs");
	const [a, b] = [existing, layers].map((entry) => entry.lookup(N("D")) as PDFDict | undefined);
	for (const key of ["OFF", "ON", "Order", "AS", "RBGroups", "Locked"]) join(a, b, key);
}

const isField = (dict: PDFDict) => dict.lookup(N("Subtype")) === N("Widget");

/** Lists the form fields of the kept pages again, so they can still be filled in. */
function carryForm(output: PDFDocument, parts: { source: PDFDocument; copier: PDFObjectCopier; pages: PDFPage[] }[]) {
	const { context } = output;
	const roots = context.obj([]);
	const form = context.obj({});
	const names = new Set<string>();
	for (const { source, copier, pages } of parts) {
		const old = source.catalog.lookup(N("AcroForm"));
		if (!(old instanceof PDFDict)) continue;
		const own = new Set<PDFRef>();
		for (const page of pages) {
			const list = page.node.lookup(N("Annots"));
			if (!(list instanceof PDFArray)) continue;
			for (let i = 0; i < list.size(); i++) {
				let ref = list.get(i);
				const widget = list.lookup(i);
				if (!(ref instanceof PDFRef) || !(widget instanceof PDFDict) || !isField(widget)) continue;
				let field: PDFDict = widget;
				let kind = field.lookup(N("FT"));
				for (let depth = 0; depth < 32; depth++) {
					const parentRef = field.get(N("Parent"));
					const parent = field.lookup(N("Parent"));
					if (!(parentRef instanceof PDFRef) || !(parent instanceof PDFDict)) break;
					ref = parentRef;
					field = parent;
					kind ??= field.lookup(N("FT"));
				}
				// A signature covers the old file and can only be shown as a picture here.
				if (kind === N("Sig") || own.has(ref as PDFRef)) continue;
				own.add(ref as PDFRef);
				const title = field.lookup(N("T"));
				const name = title instanceof PDFString || title instanceof PDFHexString ? title.decodeText() : "";
				let unique = name;
				// Two files can use the same field name; one name means one value, so tell them apart.
				for (let n = 2; names.has(unique); n++) unique = `${name}_${n}`;
				if (unique !== name) field.set(N("T"), PDFHexString.fromText(unique));
				names.add(unique);
				roots.push(ref as PDFRef);
			}
		}
		if (!own.size) continue;
		for (const key of ["DR", "DA", "Q", "NeedAppearances"]) {
			const value = old.get(N(key));
			if (value && !form.has(N(key))) form.set(N(key), copier.copy(value));
		}
	}
	if (!roots.size()) return;
	form.set(N("Fields"), roots);
	output.catalog.set(N("AcroForm"), context.register(form));
}

/** Work that is the same for every group of pages taken from one file. */
const prepared = new WeakMap<PDFDocument, Bookmark[]>();
function prepare(source: PDFDocument): Bookmark[] {
	let bookmarks = prepared.get(source);
	if (!bookmarks) {
		const find = targetFinder(source);
		bookmarks = readBookmarks(source, find);
		spellOutLinks(source, find);
		prepared.set(source, bookmarks);
	}
	return bookmarks;
}

export interface PagePart {
	source: PDFDocument;
	/** Zero-based page indexes, in output order. */
	pages: number[];
}

/** Puts chosen pages of several files into one new file. */
export async function joinPages(parts: PagePart[]): Promise<PDFDocument> {
	if (!parts.some((part) => part.pages.length)) throw new PdfFileError("No page would be left. Keep at least one page.");
	const output = await PDFDocument.create();
	const copied: { source: PDFDocument; copier: PDFObjectCopier; pages: PDFPage[] }[] = [];
	for (const { source, pages } of parts) {
		if (!pages.length) continue;
		await source.flush();
		const bookmarks = prepare(source);
		const sourcePages = source.getPages();
		// Like pdf-lib's copyPages, but copying the page object itself, so links between kept pages still meet.
		const copier = PDFObjectCopier.for(source.context, output.context);
		const used = new Set<PDFRef>();
		const added = pages.map((index) => {
			const ref = copier.copy(sourcePages[index].ref);
			const node = output.context.lookup(ref) as PDFPageLeaf;
			if (!used.has(ref)) {
				used.add(ref);
				return output.addPage(PDFPage.of(node, ref, output));
			}
			const again = node.clone(output.context);
			return output.addPage(PDFPage.of(again, output.context.register(again), output));
		});
		carryLayers(output, source, copier);
		const refs = new Map<number, PDFRef>();
		pages.forEach((index, position) => {
			if (!refs.has(index)) refs.set(index, added[position].ref);
		});
		writeBookmarks(output, bookmarks, (page) => refs.get(page));
		copied.push({ source, copier, pages: added });
	}
	carryForm(output, copied);
	await dropHiddenPages(output);
	return output;
}

/** A new file with only these pages of `source`, in this order. */
export const keepPages = (source: PDFDocument, pages: number[]) => joinPages([{ source, pages }]);

/** Title, author and language, for tools that change a document instead of taking a piece out of it. */
export function copyDetails(from: PDFDocument, to: PDFDocument): PDFDocument {
	const text = (read: () => string | undefined) => {
		try {
			return read();
		} catch {
			return undefined;
		}
	};
	const [title, author, subject, keywords, creator] = [() => from.getTitle(), () => from.getAuthor(), () => from.getSubject(), () => from.getKeywords(), () => from.getCreator()].map(text);
	if (title) to.setTitle(title);
	if (author) to.setAuthor(author);
	if (subject) to.setSubject(subject);
	if (keywords) to.setKeywords([keywords]);
	if (creator) to.setCreator(creator);
	const language = from.catalog.lookup(N("Lang"));
	if (language) to.catalog.set(N("Lang"), language.clone(to.context));
	return to;
}
