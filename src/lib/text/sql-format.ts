import type { FormatOptionsWithLanguage, SqlLanguage } from "sql-formatter";

export const DIALECTS: { value: SqlLanguage; label: string }[] = [
	{ value: "sql", label: "Standard SQL" },
	{ value: "mysql", label: "MySQL" },
	{ value: "postgresql", label: "PostgreSQL" },
	{ value: "sqlite", label: "SQLite" },
	{ value: "mariadb", label: "MariaDB" },
	{ value: "transactsql", label: "SQL Server (T-SQL)" },
	{ value: "plsql", label: "Oracle PL/SQL" },
	{ value: "bigquery", label: "BigQuery" },
	{ value: "snowflake", label: "Snowflake" },
	{ value: "redshift", label: "Amazon Redshift" },
	{ value: "spark", label: "Spark SQL" },
	{ value: "hive", label: "Hive" },
	{ value: "trino", label: "Trino and Presto" },
	{ value: "db2", label: "IBM Db2" },
];

/** Tried in this order when the dialect is not given. */
const GUESSES: SqlLanguage[] = ["sql", "postgresql", "mysql", "transactsql", "bigquery", "plsql", "snowflake", "spark"];

/** Words that only one family of databases uses. */
const SIGNS: [RegExp, SqlLanguage][] = [
	[/^\s*GO\s*$|\bselect\s+(?:distinct\s+)?top\s*\(?\d|\bnolock\b|\[[\w ]+\]\.\[|\bnvarchar\b/im, "transactsql"],
	[/\breturning\b|\bilike\b|::\s*\w|\$\$|\b(?:big)?serial\b/i, "postgresql"],
	[/\bauto_increment\b|\bengine\s*=|\bon\s+duplicate\s+key\b/i, "mysql"],
	[/\bvarchar2\b|\brownum\b|\bnvl\s*\(/i, "plsql"],
];

export interface SqlOptions {
	dialect: SqlLanguage | "auto";
	indent: 2 | 4 | "tab";
	keywords: "upper" | "lower" | "preserve";
	/** AND and OR at the start or the end of a line. */
	logic: "before" | "after";
}

const nameOf = (value: SqlLanguage) => DIALECTS.find((dialect) => dialect.value === value)?.label ?? value;

/** Placeholders of templates and drivers, which are not SQL: {{ ref('x') }}, {% if %}, ${id}, %(name)s, :id, @id. */
const PLACEHOLDERS = { custom: [{ regex: String.raw`\{\{[\s\S]*?\}\}` }, { regex: String.raw`\{%[\s\S]*?%\}` }, { regex: String.raw`\$\{[^}]*\}` }, { regex: String.raw`%\(\w+\)s` }, { regex: String.raw`#\{[^}]*\}` }], named: [":", "@", "$"] as (":" | "@" | "$")[], numbered: ["?", "$", ":"] as ("?" | "$" | ":")[], positional: true };

/** Some dialects of the formatter do not know KEY or REFERENCES and leave them in small letters next to capitals. */
function evenKeywords(sql: string, keywords: SqlOptions["keywords"]): string {
	if (keywords === "preserve") return sql;
	return sql.replace(/'(?:[^'\\]|\\.|'')*'|"[^"]*"|`[^`]*`|--.*|#.*|\/\*[\s\S]*?\*\/|\b(?:primary|foreign|unique)\s+key\b|\breferences(?=\s+[\w"`[])/gi, (piece) =>
		/^[pfur]/i.test(piece) ? (keywords === "upper" ? piece.toUpperCase() : piece.toLowerCase()) : piece,
	);
}

const DELIMITER_LINE = /^[ \t]*delimiter[ \t]+(\S+)[ \t]*$/i;

/**
 * Scripts for the mysql program change the end mark with DELIMITER lines. That command is not SQL, and a formatter
 * would write its // as / /, so such a script is laid out piece by piece and the marks stay as they are.
 */
async function formatClientScript(source: string, options: SqlOptions): Promise<{ text: string; read: string; guessed: boolean }> {
	const output: string[] = [];
	let mark = ";";
	let body: string[] = [];
	let read = "";
	const flush = async () => {
		const pieces = mark === ";" ? [body.join("\n")] : body.join("\n").split(mark);
		body = [];
		for (const piece of pieces) {
			if (!piece.trim()) continue;
			const done = await formatSql(piece.trim(), options);
			read = done.read;
			output.push(mark === ";" ? done.text : `${done.text}${mark === "//" || mark === "$$" ? " " : ""}${mark}`);
		}
	};
	for (const line of source.split(/\r?\n/)) {
		const change = DELIMITER_LINE.exec(line);
		if (!change) {
			body.push(line);
			continue;
		}
		await flush();
		mark = change[1];
		output.push(`DELIMITER ${mark}`);
	}
	await flush();
	return { text: output.join("\n\n"), read: read || nameOf("mysql"), guessed: false };
}

export async function formatSql(source: string, options: SqlOptions): Promise<{ text: string; read: string; guessed: boolean }> {
	if (source.split("\n").some((line) => DELIMITER_LINE.test(line.replace(/\r$/, "")))) return formatClientScript(source.replace(/^\ufeff/, ""), options.dialect === "auto" ? { ...options, dialect: "mysql" } : options);
	const { dialect, indent, keywords, logic } = options;
	const { format } = await import("sql-formatter");
	const base: Omit<FormatOptionsWithLanguage, "language"> = { tabWidth: indent === "tab" ? 4 : indent, useTabs: indent === "tab", keywordCase: keywords, dataTypeCase: keywords, functionCase: "preserve", logicalOperatorNewline: logic, linesBetweenQueries: 1 };
	let first: unknown;
	const hint = SIGNS.find(([pattern]) => pattern.test(source))?.[1];
	const languages = dialect !== "auto" ? [dialect] : hint ? [hint, ...GUESSES.filter((guess) => guess !== hint)] : GUESSES;
	for (const language of languages) {
		for (const extra of [{}, { paramTypes: PLACEHOLDERS }]) {
			try {
				return { text: evenKeywords(format(source, { ...base, ...extra, language }), keywords), read: nameOf(language), guessed: dialect === "auto" && language !== "sql" };
			} catch (error) {
				// The second run reads template marks as well, so its error points to the real fault and not to a {{ }}.
				if (language === languages[0]) first = error;
			}
		}
	}
	const message = first instanceof Error ? first.message.split("\n")[0] : String(first);
	const place = /line (\d+),? column (\d+)/i.exec(message);
	if (/EOF/.test(message)) throw new Error("The query ends too early. An opening bracket is never closed.");
	const reason = message.replace(/^Parse error(?: at)?:?\s*/i, "").replace(/\s*(?:at|:)?\s*line \d+,? column \d+\.?/i, "").replace(/^token:?\s*/i, "");
	throw new Error(`${place ? `Line ${place[1]}, column ${place[2]}: ` : ""}${reason || "this SQL could not be read"}${/[.?!]$/.test(reason) ? "" : "."} Look for a missing quote or bracket just before this place${dialect === "auto" ? "" : `, or choose another dialect than ${nameOf(dialect)}`}.`);
}
