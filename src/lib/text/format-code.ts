/** One formatter for the common languages of web work. Prettier and the SQL formatter load only when they are needed. */
import { readJson, reprint } from "./json-doc";
import { parseXml, printXml } from "./xml-doc";

export type CodeLanguage = "json" | "html" | "css" | "javascript" | "typescript" | "sql" | "xml" | "yaml" | "markdown";
export type CodeIndent = "2" | "4" | "tab";

export const LANGUAGES: { value: CodeLanguage; label: string; extension: string }[] = [
	{ value: "json", label: "JSON", extension: "json" },
	{ value: "html", label: "HTML", extension: "html" },
	{ value: "css", label: "CSS, SCSS, Less", extension: "css" },
	{ value: "javascript", label: "JavaScript, JSX", extension: "js" },
	{ value: "typescript", label: "TypeScript, TSX", extension: "ts" },
	{ value: "sql", label: "SQL", extension: "sql" },
	{ value: "xml", label: "XML, SVG", extension: "xml" },
	{ value: "yaml", label: "YAML", extension: "yaml" },
	{ value: "markdown", label: "Markdown", extension: "md" },
];

/** A guess from the first characters and a few typical signs. */
export function guessLanguage(source: string): CodeLanguage {
	const text = source.trim();
	if (/^[[{"\d-]|^(?:true|false|null)$/.test(text)) {
		try {
			readJson(text);
			return "json";
		} catch {
			// Not JSON, or JSON with a mistake: the first sign after the bracket decides.
			if (/^(?:\{\s*"[^"]*"\s*:|\[\s*[[{"\d])/.test(text)) return "json";
		}
	}
	if (text.startsWith("<")) return /^<(?:!doctype html|html|head|body|div|p|h\d|a|ul|ol|table|span|section|main|nav|form|img|button|script|style|header|footer)\b/i.test(text) ? "html" : "xml";
	const code = text.replace(/^(?:\s*(?:--[^\n]*|\/\*[\s\S]*?\*\/|\/\/[^\n]*)\n?)+/, "").trim();
	if (/^(?:select|insert\s+into|update\s+\S+\s+set|delete\s+from|create\s+(?:or\s+replace\s+)?(?:table|view|index|function)|alter\s+table|with\s+\w+\s+as\s*\()/i.test(code)) return "sql";
	if (/^(?:interface|type|enum|declare|namespace|abstract)\s+\w+|:\s*(?:string|number|boolean|void|unknown|any)\b\s*[;,)=\]{]/m.test(code)) return "typescript";
	if (/^(?:import|export|const|let|var|function|class|async|if|for|return|\(|['"]use )\b|=>|\bfunction\s*\w*\(|\w+\.\w+\(/m.test(code)) return "javascript";
	if (/^\$[\w-]+\s*:/m.test(code) || (/^[@.#*:\w[&][^{};]*[{,]/m.test(code) && /[{;]\s*(?:--)?[\w-]+\s*:/.test(code))) return "css";
	if (/^(?:#{1,6} |[-*] (?!\w+:)|> |```)/m.test(code)) return "markdown";
	if (/^(?:---|[\w"'-]+:(?:\s|$)|- )/m.test(code)) return "yaml";
	return "javascript";
}

export async function formatCode(source: string, language: CodeLanguage, indent: CodeIndent): Promise<string> {
	const unit = indent === "tab" ? "\t" : " ".repeat(Number(indent));
	if (language === "json") {
		readJson(source);
		return reprint(source, unit);
	}
	if (language === "xml") return printXml(parseXml(source), { indent: unit });
	if (language === "sql") {
		const { formatSql } = await import("./sql-format");
		return (await formatSql(source, { dialect: "auto", indent: indent === "tab" ? "tab" : indent === "4" ? 4 : 2, keywords: "upper", logic: "before" })).text;
	}
	const { format } = await import("prettier/standalone");
	const plugin = {
		html: async () => [await import("prettier/plugins/html"), await import("prettier/plugins/postcss"), await import("prettier/plugins/babel"), await import("prettier/plugins/estree")],
		css: async () => [await import("prettier/plugins/postcss")],
		javascript: async () => [await import("prettier/plugins/babel"), await import("prettier/plugins/estree")],
		typescript: async () => [await import("prettier/plugins/typescript"), await import("prettier/plugins/estree")],
		yaml: async () => [await import("prettier/plugins/yaml")],
		markdown: async () => [await import("prettier/plugins/markdown")],
	};
	const parser = { html: "html", css: "scss", javascript: "babel", typescript: "typescript", yaml: "yaml", markdown: "markdown" }[language];
	try {
		return await format(source, { parser, plugins: (await plugin[language]()) as never[], tabWidth: indent === "4" ? 4 : 2, useTabs: indent === "tab" && language !== "yaml" });
	} catch (error) {
		const message = (error instanceof Error ? error.message : String(error)).split("\n")[0].replace(/^SyntaxError:\s*/, "");
		const place = /\((\d+):(\d+)\)\s*$/.exec(message);
		throw new Error(place ? `Line ${place[1]}, column ${place[2]}: ${message.slice(0, place.index).trim()}` : message);
	}
}
