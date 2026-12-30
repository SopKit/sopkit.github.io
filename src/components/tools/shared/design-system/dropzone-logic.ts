import { describeAccept, matchesAccept } from "./accept";

/** Decisions of ToolDropzone, kept free of React so they can be tested. */

const tokensOf = (accept?: string) =>
	(accept ?? "")
		.split(",")
		.map((token) => token.trim().toLowerCase())
		.filter(Boolean);

/** The tool takes PDFs and nothing else, so a locked one is opened before the tool sees it. */
export function takesOnlyPdf(accept?: string): boolean {
	const tokens = tokensOf(accept);
	return tokens.length > 0 && tokens.every((token) => token === ".pdf" || token === "application/pdf");
}

/**
 * Titles are written for a mouse ("Drop a PDF here or click to choose"). A
 * phone has nothing to drop and nothing to click.
 */
export function touchTitle(title: string): string {
	const drop = /^(Or )?(?:drop|drag) (.+?)(?: here| in)?,? or (?:click|tap) to (?:choose|browse|select|pick|upload|open)(?: (?:it|them|one))?$/i.exec(title);
	if (drop) return `${drop[1] ?? ""}${drop[1] ? "choose" : "Choose"} ${drop[2]}`;
	const both = /^(Or )?(?:choose or drop|drop or choose|click or drag) (.+?)(?: here)?$/i.exec(title);
	if (both) return `${both[1] ?? ""}${both[1] ? "choose" : "Choose"} ${both[2]}`;
	return title.replace(/,? or (?:drop|drag) (?:it|them|one|files?) here$/i, "").replace(/^Drop (.+?)(?: here)?$/i, "Choose $1");
}

/** A supporting line that only makes sense with a mouse is left out on a phone. */
export const touchSubtitle = (subtitle?: string) => subtitle?.replace(/^Drop (?:a file|a \.?\w+ file|it) here,? or (?:select|choose) one\.?\s*/i, "") || undefined;

/** Heading of the small zone that is left once files are chosen. A title the tool changed itself is kept. */
export function compactTitle(title: string, titleAtChoice: string | null, multiple: boolean): string {
	if (titleAtChoice !== null && title !== titleAtChoice) return title;
	return multiple ? "Add more files" : "Choose another file";
}

/** Kinds where a wrong file is certain to fail. Text and unknown kinds are left for the tool to judge. */
const CLOSED = /^(?:image|audio|video|font)\/|^application\/pdf$|^\.(?:pdf|png|jpe?g|webp|gif|bmp|svg|heic|heif|avif|tiff?|ico|mp3|wav|m4a|ogg|flac|aac|opus|mp4|mov|webm|mkv|avi|ttf|otf|woff2?)$/;

/**
 * Splits dropped or pasted files into usable ones and ones of the wrong kind.
 * A file picker filters by itself; dropping and pasting do not.
 */
export function sortByKind(files: File[], accept?: string): { usable: File[]; refused: File[] } {
	const tokens = tokensOf(accept);
	if (!tokens.length || !tokens.every((token) => CLOSED.test(token))) return { usable: files, refused: [] };
	const families = new Set(tokens.filter((token) => token.includes("/") && token !== "application/pdf").map((token) => token.split("/")[0]));
	const usable: File[] = [];
	const refused: File[] = [];
	for (const file of files) {
		const type = file.type.toLowerCase();
		// Phones and some systems give no type. A sibling format (a TIFF for a PNG tool) gets the tool's own message.
		const isPossible = !type || matchesAccept(file, accept) || families.has(type.split("/")[0]);
		(isPossible ? usable : refused).push(file);
	}
	return { usable, refused };
}

export function refusedText(refused: File[], accept?: string): string {
	if (!refused.length) return "";
	const names = refused.length === 1 ? `"${refused[0].name}" is another kind of file.` : `${refused.length} files are of another kind and were left out.`;
	return `${names} This tool takes ${describeAccept(accept)}.`;
}
