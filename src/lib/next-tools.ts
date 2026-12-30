/** What people usually do next with a finished file, most common first. Routes are checked by tests/unit/next-tools.test.ts. */
export interface NextTool {
	route: string;
	label: string;
}

export type FileKind = "pdf" | "image" | "audio" | "video" | "csv" | "json" | "xlsx";

const NEXT: Record<FileKind, NextTool[]> = {
	pdf: [
		{ route: "/pdf-compressor", label: "Compress" },
		{ route: "/pdf-merger", label: "Merge with another PDF" },
		{ route: "/pdf-organizer", label: "Reorder or delete pages" },
		{ route: "/pdf-page-numbers", label: "Add page numbers" },
		{ route: "/pdf-sign", label: "Sign" },
		{ route: "/pdf-protect", label: "Set a password" },
		{ route: "/pdf-to-jpg-converter", label: "Save pages as JPG" },
	],
	image: [
		{ route: "/image-compressor", label: "Compress" },
		{ route: "/image-resizer", label: "Resize" },
		{ route: "/background-remover", label: "Remove the background" },
		{ route: "/image-converter", label: "Change the format" },
		{ route: "/add-text-to-image", label: "Add text" },
		{ route: "/image-to-pdf", label: "Put into a PDF" },
	],
	audio: [
		{ route: "/audio-trimmer", label: "Trim" },
		{ route: "/audio-converter", label: "Change the format" },
		{ route: "/normalize-audio", label: "Even out the volume" },
		{ route: "/audio-joiner", label: "Join with another file" },
	],
	video: [
		{ route: "/video-trim", label: "Trim" },
		{ route: "/video-compress", label: "Compress" },
		{ route: "/video-resize", label: "Resize" },
		{ route: "/video-to-gif", label: "Make a GIF" },
		{ route: "/extract-audio", label: "Save the sound" },
	],
	csv: [
		{ route: "/csv-studio", label: "View as a table" },
		{ route: "/csv-to-xlsx", label: "Convert to Excel" },
		{ route: "/csv-to-json-converter", label: "Convert to JSON" },
	],
	json: [
		{ route: "/json-formatter", label: "Format" },
		{ route: "/json-to-csv-converter", label: "Convert to CSV" },
	],
	xlsx: [
		{ route: "/xlsx-to-csv", label: "Convert to CSV" },
		{ route: "/xlsx-to-pdf", label: "Convert to PDF" },
	],
};

export function kindOfFile(name: string, type = ""): FileKind | null {
	const mime = type.toLowerCase();
	const ending = /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase() ?? "";
	if (mime === "application/pdf" || ending === "pdf") return "pdf";
	// Pictures that the image tools cannot open again are left out.
	if (/^(png|jpe?g|webp|avif|gif|bmp)$/.test(ending) || /^image\/(png|jpeg|webp|avif|gif|bmp)$/.test(mime)) return "image";
	if (/^(mp3|wav|ogg|m4a|flac|opus|aac)$/.test(ending) || mime.startsWith("audio/")) return "audio";
	if (/^(mp4|webm|mov|mkv)$/.test(ending) || mime.startsWith("video/")) return "video";
	if (ending === "csv") return "csv";
	if (ending === "json") return "json";
	if (ending === "xlsx") return "xlsx";
	return null;
}

/** Suggestions for a finished file, without the tool the visitor is using. */
export function nextToolsFor(name: string, type: string | undefined, currentPath: string, limit = 6): NextTool[] {
	const kind = kindOfFile(name, type);
	const here = currentPath.replace(/\/+$/, "");
	return kind ? NEXT[kind].filter(({ route }) => route !== here).slice(0, limit) : [];
}

export const ALL_NEXT_TOOLS = NEXT;
