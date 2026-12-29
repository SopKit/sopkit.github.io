import { parsePageList, PdfFileError, wholeNumber } from "./open-pdf";

/** Which pages go into which file when a PDF is split or joined. */

/** Page indexes in the order they were typed, each page once. Blank means every page. */
export function pagesAsTyped(input: string, pageCount: number): number[] {
	const tokens = input.split(/[\s,;]+/).filter(Boolean);
	return tokens.length ? [...new Set(tokens.flatMap((token) => parsePageList(token, pageCount)))] : parsePageList("", pageCount);
}

export interface SplitPart {
	/** Ends up in the file name, for example "pages-1-3". */
	label: string;
	pages: number[];
}

export type SplitMode = "ranges" | "every" | "single";

export interface SplitChoice {
	mode: SplitMode;
	ranges: string;
	/** With `ranges`: put everything into one file. */
	together: boolean;
	every: string;
}

const partLabel = (pages: number[], digits: number) => {
	const number = (index: number) => String(index + 1).padStart(digits, "0");
	return pages.length === 1 ? `page-${number(pages[0])}` : `pages-${number(pages[0])}-${number(pages[pages.length - 1])}`;
};

export function planSplit({ mode, ranges, together, every }: SplitChoice, pageCount: number): SplitPart[] {
	const digits = String(pageCount).length;
	if (mode === "ranges") {
		if (!ranges.trim()) throw new PdfFileError("Type the pages first, for example 1-3, 4-10.");
		if (together) return [{ label: "selected-pages", pages: parsePageList(ranges, pageCount) }];
		const parts = ranges
			.split(/[\s,;]+/)
			.filter(Boolean)
			.map((token) => {
				const pages = parsePageList(token, pageCount);
				return { label: partLabel(pages, digits), pages };
			});
		// The same range twice would give two files with one name.
		const used = new Map<string, number>();
		return parts.map((part) => {
			const seen = (used.get(part.label) ?? 0) + 1;
			used.set(part.label, seen);
			return seen === 1 ? part : { ...part, label: `${part.label}-${seen}` };
		});
	}
	if (pageCount < 2) throw new PdfFileError("This PDF has only one page, so there is nothing to split.");
	const size = mode === "single" ? 1 : wholeNumber(every, "Pages per file", 1, 100000);
	if (size >= pageCount) throw new PdfFileError(`This PDF has ${pageCount} pages. Choose fewer than ${pageCount} pages per file.`);
	const parts: SplitPart[] = [];
	for (let first = 0; first < pageCount; first += size) {
		const pages = Array.from({ length: Math.min(size, pageCount - first) }, (_, i) => first + i);
		parts.push({ label: partLabel(pages, digits), pages });
	}
	return parts;
}
