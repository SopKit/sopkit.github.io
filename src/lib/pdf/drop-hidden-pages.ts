import { decodePDFRawStream, PDFArray, PDFContentStream, PDFDict, type PDFContext, PDFName, PDFRawStream, PDFRef, PDFStream, type PDFDocument, type PDFObject, type PDFPage } from "pdf-lib";

const N = PDFName.of;

/** Every indirect object that can be reached from the given starting points. */
export function reachableFrom(context: PDFContext, start: (PDFObject | undefined)[]): Set<PDFRef> {
	const reached = new Set<PDFRef>();
	const queue = [...start];
	while (queue.length) {
		const object = queue.pop();
		if (object instanceof PDFRef) {
			if (reached.has(object)) continue;
			reached.add(object);
			queue.push(context.lookup(object));
		} else if (object instanceof PDFArray) {
			for (const item of object.asArray()) queue.push(item);
		} else if (object instanceof PDFDict) {
			for (const item of object.values()) queue.push(item);
		} else if (object instanceof PDFStream) {
			for (const item of object.dict.values()) queue.push(item);
		}
	}
	return reached;
}

/**
 * Deletes everything that no longer belongs to the document. pdf-lib writes
 * every object it ever read, so text, pictures, notes and details that were
 * only unlinked would otherwise still be in the saved file.
 */
export async function dropOrphans(document: PDFDocument): Promise<number> {
	await document.flush();
	const { context } = document;
	const { Root, Info, ID } = context.trailerInfo;
	const reached = reachableFrom(context, [Root, Info, ID]);
	let removed = 0;
	for (const [ref] of context.enumerateIndirectObjects()) {
		if (reached.has(ref)) continue;
		context.delete(ref);
		removed++;
	}
	return removed;
}

/** Points references at another object, in every object of the file. */
function redirect(context: PDFContext, moved: Map<PDFRef, PDFRef>) {
	const seen = new Set<PDFObject>();
	const queue: PDFObject[] = context.enumerateIndirectObjects().map(([, object]) => object);
	while (queue.length) {
		const object = queue.pop() as PDFObject;
		const holder = object instanceof PDFStream ? object.dict : object;
		if (seen.has(holder)) continue;
		seen.add(holder);
		if (holder instanceof PDFArray) {
			holder.asArray().forEach((item, index) => {
				const target = item instanceof PDFRef && moved.get(item);
				if (target) holder.set(index, target);
				else queue.push(item);
			});
		} else if (holder instanceof PDFDict) {
			for (const [key, item] of holder.entries()) {
				const target = item instanceof PDFRef && moved.get(item);
				if (target) holder.set(key, target);
				else queue.push(item);
			}
		}
	}
}

function streamText(stream: unknown): string {
	if (stream instanceof PDFRawStream) return new TextDecoder("latin1").decode(decodePDFRawStream(stream).decode());
	if (stream instanceof PDFContentStream) return new TextDecoder("latin1").decode(stream.getUnencodedContents());
	throw new Error("Unknown stream");
}

/** Every /Name written in a piece of page content. Strings can add false hits, which only keeps more. */
const namesIn = (content: string) => (content.match(/\/[^\s()<>[\]{}/%]+/g) ?? []).map((name) => PDFName.of(name.slice(1)));

/**
 * Many programs give all pages one shared list of pictures, so a single
 * extracted page would carry the pictures of the whole document. This leaves
 * only the ones the page draws. When the content cannot be read, all stay.
 */
function dropUnusedPictures(context: PDFContext, page: PDFPage) {
	const resources = page.node.Resources();
	const pictures = resources?.lookupMaybe(N("XObject"), PDFDict);
	if (!resources || !pictures?.keys().length) return;
	const used = new Set<PDFName>();
	try {
		const contents = page.node.Contents();
		const streams = contents instanceof PDFArray ? contents.asArray().map((item) => context.lookup(item)) : contents ? [contents] : [];
		const queue = streams.length ? [streams.map(streamText).join("\n")] : [];
		while (queue.length) {
			for (const name of namesIn(queue.pop() as string)) {
				if (used.has(name) || !pictures.has(name)) continue;
				used.add(name);
				// An old-style form without its own resources uses those of the page.
				const form = pictures.lookup(name);
				if (form instanceof PDFStream && form.dict.get(N("Subtype")) === N("Form") && !form.dict.has(N("Resources"))) queue.push(streamText(form));
			}
		}
	} catch {
		return;
	}
	const unused = pictures.keys().filter((name) => !used.has(name));
	if (!unused.length) return;
	// The lists can be shared with other pages, so change a copy.
	const ownPictures = pictures.clone(context);
	for (const name of unused) ownPictures.delete(name);
	const own = resources.clone(context);
	own.set(N("XObject"), ownPictures);
	page.node.set(N("Resources"), own);
}

const annotationsOf = (page: PDFDict) => {
	const list = page.lookup(N("Annots"));
	return list instanceof PDFArray ? list : undefined;
};

/** The same content, notes and size mean the same page. Pages without content cannot be told apart. */
const pageKey = (page: PDFDict) => (page.has(N("Contents")) ? ["Contents", "Annots", "MediaBox", "Rotate"].map((name) => String(page.get(N(name)))).join("|") : "");

/** The page a link or bookmark goes to, when it is written as a direct destination. */
function linkTarget(annotation: PDFDict): PDFObject | undefined {
	const action = annotation.lookup(N("A"));
	const destination = annotation.lookup(N("Dest")) ?? (action instanceof PDFDict ? action.lookup(N("D")) : undefined);
	return destination instanceof PDFArray ? destination.get(0) : undefined;
}

/**
 * Removes pages that are stored in a document but are not part of it.
 *
 * pdf-lib's copyPages follows links and form fields. When a kept page links to
 * a page the visitor removed, the removed page travels along unseen, and anyone
 * who looks inside the file can read it. The same happens to form answers and
 * to pictures in a list that all pages share. Call this just before saving.
 * Returns the number of hidden pages that were found.
 */
export async function dropHiddenPages(document: PDFDocument): Promise<number> {
	await document.flush();
	const { context } = document;
	const pages = document.getPages();
	const visible = new Set(pages.map((page) => page.ref));
	const shownAs = new Map<string, PDFRef>();
	for (const page of pages) {
		const key = pageKey(page.node);
		if (key && !shownAs.has(key)) shownAs.set(key, page.ref);
	}

	const hidden: PDFDict[] = [];
	const deleted = new Set<PDFRef>();
	// copyPages gives a page that is linked to a second entry. The link should lead to the page that is shown.
	const moved = new Map<PDFRef, PDFRef>();
	for (const [ref, object] of context.enumerateIndirectObjects()) {
		if (visible.has(ref) || !(object instanceof PDFDict)) continue;
		if (object.get(N("Type")) !== N("Page")) continue;
		const shown = shownAs.get(pageKey(object));
		if (shown) moved.set(ref, shown);
		else {
			hidden.push(object);
			deleted.add(ref);
		}
		context.delete(ref);
	}
	if (moved.size) redirect(context, moved);

	// Annotations of the pages that stay, with the form fields they belong to.
	const live = new Set<PDFObject>();
	const parents = new Set<PDFDict>();
	for (const page of pages) {
		const list = annotationsOf(page.node);
		if (!list) continue;
		for (let i = list.size() - 1; i >= 0; i--) {
			const annotation = list.lookup(i);
			if (!(annotation instanceof PDFDict)) continue;
			const target = linkTarget(annotation);
			if (target instanceof PDFRef && deleted.has(target)) {
				// The page it led to is gone, so the link would do nothing.
				list.remove(i);
				continue;
			}
			live.add(list.get(i));
			let node: PDFDict = annotation;
			for (;;) {
				const parentRef = node.get(N("Parent"));
				const parent = node.lookup(N("Parent"));
				if (!(parentRef instanceof PDFRef) || !(parent instanceof PDFDict) || live.has(parentRef)) break;
				live.add(parentRef);
				parents.add(parent);
				node = parent;
			}
		}
	}
	for (const page of hidden) {
		for (const entry of annotationsOf(page)?.asArray() ?? []) if (entry instanceof PDFRef && !live.has(entry)) context.delete(entry);
	}
	const prune = (holder: PDFDict, key: string) => {
		const list = holder.lookup(N(key));
		if (!(list instanceof PDFArray)) return;
		for (let i = list.size() - 1; i >= 0; i--) if (list.get(i) instanceof PDFRef && !live.has(list.get(i))) list.remove(i);
	};
	for (const parent of parents) prune(parent, "Kids");
	const form = document.catalog.lookup(N("AcroForm"));
	if (hidden.length && form instanceof PDFDict) prune(form, "Fields");

	for (const page of pages) {
		// Article threads run through all pages and mean nothing without them.
		page.node.delete(N("B"));
		dropUnusedPictures(context, page);
	}
	await dropOrphans(document);
	return hidden.length;
}
