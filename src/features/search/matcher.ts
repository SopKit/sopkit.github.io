import type { ToolDefinition } from "../tools/types";

export interface SearchableTool {
	id: string;
	name: string;
	description: string;
	route: string;
	category: string;
	categoryName?: string;
	popular?: boolean;
	keywords?: string[];
	executionType?: string;
	isClientOnly?: boolean;
}

export interface SearchCategoryMeta {
	id: string;
	slug: string;
	name: string;
	route: string;
	count: number;
	accent: string;
}

export interface SearchIndexPayload {
	generatedAt: string;
	totalTools: number;
	categories: SearchCategoryMeta[];
	tools: SearchableTool[];
}

export interface SearchResult {
	tool: ToolDefinition & { categoryName?: string; keywords?: string[] };
	score: number;
	matchType: "exact" | "intent" | "prefix" | "token" | "fuzzy";
	explanation?: string;
}

interface IntentRule {
	triggers: string[];
	targetSlugs: string[];
	explanation: string;
}

export const INTENT_MAP: IntentRule[] = [
	{
		triggers: [
			"make photo smaller",
			"reduce image size",
			"shrink image",
			"compress photo",
			"photo size reduce",
			"kb kam",
			"optimize png",
		],
		targetSlugs: [
			"image-compressor",
			"png-lossless-optimizer",
			"mozjpeg-optimizer",
			"compress-image-to-20kb",
		],
		explanation: "Best match for reducing image file size",
	},
	{
		triggers: ["combine pdf", "join pdf", "merge files", "put pdfs together", "pdf merge"],
		targetSlugs: ["pdf-merger", "pdf-interleave", "pdf-duplex-collate"],
		explanation: "Best match for combining multiple PDF documents",
	},
	{
		triggers: ["split pdf", "extract pages", "remove pdf pages", "separate pdf", "cut pdf"],
		targetSlugs: ["pdf-splitter", "pdf-extract", "remove-pages-from-pdf"],
		explanation: "Best match for separating PDF pages into independent files",
	},
	{
		triggers: ["format json", "prettify json", "validate json", "clean json", "beautify json", "json lint", "fix json"],
		targetSlugs: ["json-formatter", "json-validator", "json-repair", "json-to-csv-converter"],
		explanation: "Best match for inspecting, validating, and beautifying JSON data",
	},
	{
		triggers: ["remove background", "transparent background", "cutout image", "erase background", "green screen"],
		targetSlugs: ["background-remover", "image-color-background-remover", "remove-white-background", "green-screen-remover"],
		explanation: "Best match for isolating subjects and creating transparent backgrounds",
	},
	{
		triggers: ["calculate gpa", "gpa converter", "grade calculator", "cgpa calculate", "percentage to cgpa"],
		targetSlugs: ["cgpa-calculator", "gpa-to-4-scale-converter", "grade-calculator"],
		explanation: "Best match for calculating semester GPA and cumulative CGPA",
	},
	{
		triggers: ["create qr code", "wifi qr", "vcard qr", "make barcode", "scan qr"],
		targetSlugs: ["qr-code-generator", "wifi-qr", "vcard-qr", "barcode-generator", "qr-code-reader"],
		explanation: "Best match for generating customizable QR codes and barcodes",
	},
	{
		triggers: ["word count", "character count", "reading time", "letter counter"],
		targetSlugs: ["word-counter", "character-counter", "reading-time", "text-analyzer"],
		explanation: "Best match for real-time word and character counting metrics",
	},
	{
		triggers: ["strong password", "generate password", "random password", "passphrase", "encrypt file", "encrypt text"],
		targetSlugs: ["password-generator", "passphrase-generator", "aes-encrypt", "encrypt-file"],
		explanation: "Best match for cryptographic passwords and encryption",
	},
	{
		triggers: ["ocr", "extract text from image", "scan text", "scanned pdf to text", "searchable pdf"],
		targetSlugs: ["image-ocr", "pdf-ocr-to-text", "pdf-ocr-searchable"],
		explanation: "Best match for local optical character recognition",
	},
	{
		triggers: ["resize image", "passport size", "exam photo", "crop image", "change pixels"],
		targetSlugs: ["image-resizer", "passport-photo-maker", "image-crop", "circular-image-crop"],
		explanation: "Best match for image dimension scaling and cropping",
	},
	{
		triggers: ["base64 encode", "base64 decode", "image to base64"],
		targetSlugs: ["base64-tool", "image-to-base64", "base64-to-pdf"],
		explanation: "Best match for Base64 encoding and decoding",
	},
	{
		triggers: ["compare text", "text difference", "diff check", "compare files", "compare csv"],
		targetSlugs: ["text-compare", "json-diff-checker", "file-compare", "pdf-compare"],
		explanation: "Best match for comparing text, code, data, and files",
	},
	{
		triggers: ["markdown to html", "render markdown", "markdown preview", "html to markdown"],
		targetSlugs: ["markdown-editor", "markdown-to-html", "html-to-markdown"],
		explanation: "Best match for Markdown editing and HTML conversion",
	},
	{
		triggers: ["word to pdf", "pdf to word", "docx converter", "powerpoint to pdf", "excel to csv"],
		targetSlugs: ["word-to-pdf", "pdf-to-word", "pptx-to-pdf", "xlsx-to-csv", "csv-to-xlsx"],
		explanation: "Best match for Office document and spreadsheet conversion",
	},
	{
		triggers: ["sqlite", "sql database", "query db", "run sql", "csv studio"],
		targetSlugs: ["sqlite-playground", "sqlite-viewer", "csv-studio"],
		explanation: "Best match for local SQLite database and CSV inspection",
	},
	{
		triggers: ["mermaid", "flowchart", "sequence diagram", "3d model", "glb viewer", "stl viewer"],
		targetSlugs: ["mermaid-diagram-editor", "sequence-diagram-generator", "3d-model-viewer"],
		explanation: "Best match for local diagramming and 3D model inspection",
	},
	{
		triggers: ["heic to jpg", "heic converter", "tiff to png", "avif converter"],
		targetSlugs: ["heic-converter", "tiff-converter", "avif-to-png", "image-converter"],
		explanation: "Best match for modern image format conversion",
	},
];

export function levenshtein(a: string, b: string): number {
	const matrix: number[][] = [];
	for (let i = 0; i <= b.length; i++) matrix[i] = [i];
	for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

	for (let i = 1; i <= b.length; i++) {
		for (let j = 1; j <= a.length; j++) {
			if (b.charAt(i - 1) === a.charAt(j - 1)) {
				matrix[i][j] = matrix[i - 1][j - 1];
			} else {
				matrix[i][j] = Math.min(
					matrix[i - 1][j - 1] + 1,
					matrix[i][j - 1] + 1,
					matrix[i - 1][j] + 1,
				);
			}
		}
	}
	return matrix[b.length][a.length];
}

export function searchToolsInPool(
	query: string,
	pool: SearchableTool[],
	options?: { limit?: number; category?: string },
): SearchResult[] {
	const limit = options?.limit ?? 20;
	const categoryFilter = options?.category?.trim().toLowerCase() || "";
	const cleanQ = query.trim().toLowerCase();

	const scoped = categoryFilter && categoryFilter !== "all"
		? pool.filter(
				(t) =>
					t.category.toLowerCase() === categoryFilter ||
					t.category.toLowerCase().replace(/-tools$/, "") === categoryFilter.replace(/-tools$/, ""),
			)
		: pool;

	if (!cleanQ) return [];

	const tokens = cleanQ.split(/\s+/).filter(Boolean);
	const intentMatches = new Map<string, IntentRule>();
	for (const intent of INTENT_MAP) {
		const isTriggered = intent.triggers.some(
			(t) => cleanQ.includes(t) || t.includes(cleanQ),
		);
		if (isTriggered) {
			for (const slug of intent.targetSlugs) {
				intentMatches.set(slug, intent);
			}
		}
	}

	const results: SearchResult[] = [];

	for (const tool of scoped) {
		const idLower = tool.id.toLowerCase();
		const nameLower = tool.name.toLowerCase();
		const descLower = (tool.description || "").toLowerCase();
		const catLower = (tool.category || "").toLowerCase();
		const kwText = Array.isArray(tool.keywords) ? tool.keywords.join(" ").toLowerCase() : "";
		const cleanSlug = (tool.route || tool.id).replace(/^\//, "").toLowerCase();

		if (nameLower === cleanQ || idLower === cleanQ || cleanSlug === cleanQ) {
			results.push({
				tool: tool as ToolDefinition,
				score: 1000,
				matchType: "exact",
				explanation: "Exact title match",
			});
			continue;
		}

		if (nameLower.startsWith(cleanQ) || idLower.startsWith(cleanQ)) {
			results.push({
				tool: tool as ToolDefinition,
				score: 750 + (tool.popular ? 30 : 0),
				matchType: "prefix",
				explanation: "Title starts with search term",
			});
			continue;
		}

		const matchedIntent = intentMatches.get(cleanSlug) || intentMatches.get(idLower);
		if (matchedIntent) {
			const priorityIdx = matchedIntent.targetSlugs.indexOf(idLower);
			const slugIdx = matchedIntent.targetSlugs.indexOf(cleanSlug);
			const rank = priorityIdx !== -1 ? priorityIdx : slugIdx !== -1 ? slugIdx : 5;
			results.push({
				tool: tool as ToolDefinition,
				score: 620 - rank * 25,
				matchType: "intent",
				explanation: matchedIntent.explanation,
			});
			continue;
		}

		let tokenScore = 0;
		let allTokensMatch = true;
		for (const token of tokens) {
			if (nameLower.includes(token)) {
				tokenScore += 95;
			} else if (idLower.includes(token) || kwText.includes(token)) {
				tokenScore += 65;
			} else if (catLower.includes(token)) {
				tokenScore += 40;
			} else if (descLower.includes(token)) {
				tokenScore += 32;
			} else {
				const nameWords = nameLower.split(/[\s-]+/);
				const kwWords = kwText.split(/[\s,-]+/).filter(Boolean);
				const allWords = nameWords.concat(kwWords);
				let bestDist = Infinity;
				for (const w of allWords) {
					if (w.length < 3 || token.length < 3) continue;
					const dist = levenshtein(token, w);
					if (dist <= 2 && dist < bestDist) bestDist = dist;
				}
				if (bestDist === 1) {
					tokenScore += 42;
				} else if (bestDist === 2 && token.length >= 5) {
					tokenScore += 20;
				} else {
					allTokensMatch = false;
				}
			}
		}

		if (tokenScore > 0) {
			const finalScore = (allTokensMatch ? tokenScore + 120 : tokenScore) + (tool.popular ? 25 : 0);
			results.push({
				tool: tool as ToolDefinition,
				score: finalScore,
				matchType: allTokensMatch ? "token" : "fuzzy",
				explanation: catLower.includes(cleanQ) ? `Matches ${tool.category} category` : undefined,
			});
		}
	}

	return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
