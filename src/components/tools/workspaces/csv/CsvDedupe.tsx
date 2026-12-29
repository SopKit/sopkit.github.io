"use client";

import { useEffect, useMemo, useState } from "react";
import { ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { dedupe } from "@/lib/csv/operations";
import { columnLabels, withHeader } from "@/lib/csv/table";
import { ColumnChecks, count, CsvInputPanel, Pick, SaveTable, TablePreview, Toggle, useCsvInput } from "./parts";

const EXAMPLE = `email,order,name,total
asha@example.com,0101,Asha Rao,450.00
ben@example.com,0102,Ben Ito,120.00
Asha@Example.com ,0103,Asha Rao,75.50
,0104,Walk-in,20.00
,0105,Walk-in,35.00
ben@example.com,0106,Ben Ito,120.00`;

export default function CsvDedupe() {
	const input = useCsvInput(EXAMPLE, "customers");
	const { table } = input;
	const [columns, setColumns] = useState<number[]>([0]);
	const [keep, setKeep] = useState("first");
	const [ignoreCase, setIgnoreCase] = useState(true);
	const [ignoreSpaces, setIgnoreSpaces] = useState(true);
	const [keepEmpty, setKeepEmpty] = useState(true);
	const [view, setView] = useState("kept");
	// A different table has different columns, so the choice starts over at the first one.
	useEffect(() => setColumns([0]), [input.shape]);

	const labels = useMemo(() => (table ? columnLabels(table) : []), [table]);
	const chosen = useMemo(() => columns.filter((c) => c < labels.length), [columns, labels]);
	const result = useMemo(
		() => (table && chosen.length > 0 ? dedupe(table.rows, { columns: chosen, keep: keep === "last" ? "last" : "first", ignoreCase, ignoreSpaces, keepEmpty }) : null),
		[table, chosen, keep, ignoreCase, ignoreSpaces, keepEmpty],
	);
	const shown = result ? (view === "removed" ? result.removed : result.kept) : [];
	const rows = () => shown.map((i) => table.rows[i]);

	return (
		<ToolShell>
			<CsvInputPanel input={input} title="Table" id="dedupe-input" />
			{table && (
				<ToolPanel>
					<ToolSectionTitle title="What counts as a duplicate" />
					<ColumnChecks id="dedupe-column" legend="Rows are duplicates when these columns match" labels={labels} chosen={chosen} onChange={setColumns} />
					<div className="grid grid-cols-1 items-end gap-x-4 gap-y-1 sm:grid-cols-2">
						<Pick id="dedupe-keep" label="Row to keep" value={keep} onChange={setKeep} options={[["first", "The first one"], ["last", "The last one"]]} />
						<Toggle id="dedupe-case" label="Ignore upper and lower case" checked={ignoreCase} onChange={setIgnoreCase} />
						<Toggle id="dedupe-spaces" label="Ignore extra spaces" checked={ignoreSpaces} onChange={setIgnoreSpaces} />
						<Toggle id="dedupe-empty" label="Keep rows where these columns are empty" checked={keepEmpty} onChange={setKeepEmpty} />
					</div>
				</ToolPanel>
			)}
			{table && (
				<ToolPanel>
					<ToolSectionTitle title="Result" />
					{result ? (
						<>
							<p aria-live="polite" className="text-sm text-(--color-text-primary)">
								<strong>{count(result.removed.length, "duplicate row")}</strong> removed, {count(result.kept.length, "row")} kept.
								{result.repeatedKeys > 0 && ` ${count(result.repeatedKeys, "value")} occurred more than once.`}
								{keepEmpty && result.emptyKeys > 0 && ` ${count(result.emptyKeys, "row")} with nothing to compare ${result.emptyKeys === 1 ? "was" : "were"} kept.`}
							</p>
							<ToolModeTabs ariaLabel="Rows to show" value={view} onChange={setView} tabs={[{ value: "kept", label: `Kept (${result.kept.length.toLocaleString("en-US")})` }, { value: "removed", label: `Removed (${result.removed.length.toLocaleString("en-US")})` }]} />
							<TablePreview caption={view === "removed" ? "Removed rows" : "Kept rows"} labels={labels} rows={rows()} empty="No rows here." />
							<SaveTable rows={() => withHeader(table, rows())} style={table} name={`${input.name}-${view === "removed" ? "duplicates" : "deduplicated"}`} disabled={shown.length === 0} />
						</>
					) : (
						<p className="text-sm text-(--color-text-primary)">Tick at least one column to compare.</p>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
