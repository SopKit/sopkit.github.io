"use client";

import { useCallback, useState } from "react";
import { SelectField } from "@/components/tools/developer/dev-ui";
import LiveText from "@/components/tools/text/LiveText";
import { DIALECTS, formatSql, type SqlOptions } from "@/lib/text/sql-format";

const SAMPLE = `select c.id, c.name, sum(o.total) as spent, count(*) filter (where o.status = 'open') as open_orders from customers c left join orders o on c.id = o.customer_id where o.created_at >= '2026-01-01' and (o.total > 100 or c.city in ('Pune','Delhi')) group by c.id, c.name having sum(o.total) > 500 order by spent desc limit 10;`;

export default function SQLFormatterTool() {
	const [dialect, setDialect] = useState<SqlOptions["dialect"]>("auto");
	const [indent, setIndent] = useState<"2" | "4" | "tab">("2");
	const [keywords, setKeywords] = useState<SqlOptions["keywords"]>("upper");
	const [logic, setLogic] = useState<SqlOptions["logic"]>("before");
	const convert = useCallback(
		async (text: string) => {
			const { text: result, read, guessed } = await formatSql(text, { dialect, indent: indent === "tab" ? "tab" : indent === "4" ? 4 : 2, keywords, logic });
			return { text: result, notes: guessed ? [`Read as ${read}. Choose the dialect yourself if that is wrong.`] : [] };
		},
		[dialect, indent, keywords, logic],
	);

	return (
		<LiveText
			sample={SAMPLE}
			inputLabel="SQL query"
			outputLabel="Formatted SQL"
			placeholder="Paste a query from a log, an ORM or a report"
			convert={convert}
			copyLabel="Copy SQL"
			saveAs="query.sql"
			mono
			start="Format SQL"
			file={{ title: "Open an SQL file", subtitle: "SQL or TXT, up to 20 MB", accept: ".sql,.ddl,.txt,text/plain" }}
			options={
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Dialect" value={dialect} onChange={setDialect} options={[{ value: "auto", label: "Detect" }, ...DIALECTS]} />
					<SelectField label="Indentation" value={indent} onChange={setIndent} options={[{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }, { value: "tab", label: "Tab" }]} />
					<SelectField label="Keywords" value={keywords} onChange={setKeywords} options={[{ value: "upper", label: "CAPITALS: SELECT" }, { value: "lower", label: "Small letters: select" }, { value: "preserve", label: "As typed" }]} />
					<SelectField label="AND and OR" value={logic} onChange={setLogic} options={[{ value: "before", label: "At the start of the line" }, { value: "after", label: "At the end of the line" }]} />
				</div>
			}
		/>
	);
}
