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

export async function formatSql(source: string, { dialect, indent, keywords, logic }: SqlOptions): Promise<{ text: string; read: string; guessed: boolean }> {
	const { format } = await import("sql-formatter");
	const base: Omit<FormatOptionsWithLanguage, "language"> = { tabWidth: indent === "tab" ? 4 : indent, useTabs: indent === "tab", keywordCase: keywords, dataTypeCase: keywords, functionCase: "preserve", logicalOperatorNewline: logic, linesBetweenQueries: 1 };
	let first: unknown;
	const hint = SIGNS.find(([pattern]) => pattern.test(source))?.[1];
	for (const language of dialect !== "auto" ? [dialect] : hint ? [hint, ...GUESSES.filter((guess) => guess !== hint)] : GUESSES) {
		for (const extra of [{}, { paramTypes: PLACEHOLDERS }]) {
			try {
				return { text: format(source, { ...base, ...extra, language }), read: nameOf(language), guessed: dialect === "auto" && language !== "sql" };
			} catch (error) {
				first ??= error;
			}
		}
	}
	const message = first instanceof Error ? first.message.split("\n")[0] : String(first);
	const place = /line (\d+),? column (\d+)/i.exec(message);
	if (/EOF/.test(message)) throw new Error("The query ends too early. An opening bracket is never closed.");
	const reason = message.replace(/^Parse error(?: at)?:?\s*/i, "").replace(/\s*(?:at|:)?\s*line \d+,? column \d+\.?/i, "").replace(/^token:?\s*/i, "");
	throw new Error(`${place ? `Line ${place[1]}, column ${place[2]}: ` : ""}${reason || "this SQL could not be read"}${/[.?!]$/.test(reason) ? "" : "."} Look for a missing quote or bracket just before this place${dialect === "auto" ? "" : `, or choose another dialect than ${nameOf(dialect)}`}.`);
}
