"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ColumnChecks, count, CsvInputPanel, SaveTable, TablePreview, Toggle, useCsvInput } from "@/components/tools/workspaces/csv/parts";
import { Button } from "@/components/ui/button";
import { columnLabels } from "@/lib/csv/table";

const EXAMPLE = `name,email,phone,zip,team
"Lovelace, Ada",ada@example.com,0207 946 0958,00501,Core
Linus Berg,linus@example.com,0207 946 0111,10001,Kernel
Grace Kim,grace@example.com,0207 946 0222,02139,Research
Linus Berg,linus@example.com,0207 946 0333,10001,Kernel`;

const EXAMPLE_SHAPE = ["name", "email", "phone", "zip", "team"].join("\u0000");

const range = (length: number) => Array.from({ length }, (_, i) => i);

export default function CsvColumnExtractorTool() {
	const input = useCsvInput(EXAMPLE, "contacts");
	const { table } = input;
	const [columns, setColumns] = useState<number[]>([1, 0, 3]);
	const [mode, setMode] = useState("keep");
	const [unique, setUnique] = useState(true);
	const [names, setNames] = useState(true);
	// A different table has different columns, so the choice starts over.
	useEffect(() => setColumns(input.shape === EXAMPLE_SHAPE ? [1, 0, 3] : []), [input.shape]);

	const labels = useMemo(() => (table ? columnLabels(table) : []), [table]);
	const chosen = useMemo(() => columns.filter((column) => column < labels.length), [columns, labels]);
	const picked = useMemo(() => (mode === "keep" ? chosen : range(labels.length).filter((column) => !chosen.includes(column))), [mode, chosen, labels]);

	const rows = useMemo(() => {
		if (!table || !picked.length) return [];
		const cut = table.rows.map((row) => picked.map((column) => row[column]));
		if (!unique) return cut;
		const seen = new Set<string>();
		return cut.filter((row) => {
			const key = JSON.stringify(row);
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		});
	}, [table, picked, unique]);

	// The boxes return the columns in file order; keep the order the visitor made and add new ones at the end.
	const choose = (next: number[]) => {
		setColumns((current) => [...current.filter((column) => next.includes(column)), ...next.filter((column) => !current.includes(column))]);
	};
	const move = (at: number, by: number) =>
		setColumns(() => {
			const next = [...chosen];
			[next[at], next[at + by]] = [next[at + by], next[at]];
			return next;
		});
	const repeated = table ? table.rows.length - rows.length : 0;

	return (
		<ToolShell>
			<CsvInputPanel input={input} title="Table" id="columns-input" />
			{table && (
				<ToolPanel>
					<ToolSectionTitle title="Columns" />
					<ToolModeTabs ariaLabel="What to do with the ticked columns" value={mode} onChange={setMode} tabs={[{ value: "keep", label: "Keep ticked columns" }, { value: "drop", label: "Remove ticked columns" }]} />
					<ColumnChecks id="columns-pick" legend={mode === "keep" ? "Columns to keep" : "Columns to remove"} labels={labels} chosen={chosen} onChange={choose} />
					<div className="flex flex-wrap gap-2">
						<Button type="button" size="sm" variant="outline" onClick={() => choose(range(labels.length))}>Tick all</Button>
						<Button type="button" size="sm" variant="outline" onClick={() => choose([])} disabled={!chosen.length}>Clear ticks</Button>
					</div>
					{mode === "keep" && chosen.length > 1 && (
						<div className="space-y-2">
							<p className="text-sm text-(--color-text-secondary)">Order in the new file</p>
							<ol className="divide-y divide-(--color-border)">
								{chosen.map((column, at) => (
									<li key={column} className="flex items-center justify-between gap-2 py-1">
										<span className="min-w-0 break-words text-sm text-(--color-text-primary)">{at + 1}. {labels[column]}</span>
										<span className="flex shrink-0 gap-1">
											<Button type="button" variant="ghost" size="icon" aria-label={`Move ${labels[column]} up`} disabled={at === 0} onClick={() => move(at, -1)}><ArrowUp aria-hidden="true" className="h-4 w-4" /></Button>
											<Button type="button" variant="ghost" size="icon" aria-label={`Move ${labels[column]} down`} disabled={at === chosen.length - 1} onClick={() => move(at, 1)}><ArrowDown aria-hidden="true" className="h-4 w-4" /></Button>
										</span>
									</li>
								))}
							</ol>
						</div>
					)}
					<div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
						<Toggle id="columns-unique" label="Remove repeated rows" checked={unique} onChange={setUnique} />
						{table.hasHeader && <Toggle id="columns-names" label="Write the column names" checked={names} onChange={setNames} />}
					</div>
				</ToolPanel>
			)}
			{table && (
				<ToolPanel>
					<ToolSectionTitle title="Result" />
					{picked.length ? (
						<>
							<p aria-live="polite" className="text-sm text-(--color-text-primary)">
								<strong>{count(rows.length, "row")}</strong> with {count(picked.length, "column")}.{repeated > 0 && ` ${count(repeated, "repeated row")} removed.`}
							</p>
							<TablePreview caption="Chosen columns" labels={picked.map((column) => labels[column])} rows={rows} />
							<SaveTable rows={() => (table.hasHeader && names ? [picked.map((column) => table.header[column]), ...rows] : rows)} style={table} name={`${input.name}-columns`} disabled={!rows.length} />
						</>
					) : (
						<p className="text-sm text-(--color-text-primary)">{mode === "keep" ? "Tick at least one column to keep." : "Every column is ticked, so nothing is left."}</p>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
