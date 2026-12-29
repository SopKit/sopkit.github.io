"use client";

import { useMemo, useState } from "react";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { findMissing } from "@/lib/csv/operations";
import { columnLabels, withHeader } from "@/lib/csv/table";
import { count, CsvInputPanel, SaveTable, TablePreview, useCsvInput } from "./parts";

const EXAMPLE = `id,name,email,phone,age
001,Asha Rao,asha@example.com,,34
002,Ben Ito,,N/A,29
003,Carla Diaz,carla@example.com,555-0117,-
004,Dev Shah,dev@example.com,555-0142,0
005,,,,`;

const percent = (part: number, whole: number) => {
	const share = whole === 0 ? 0 : (part / whole) * 100;
	// A single gap in a large file must not look like none at all.
	return share > 0 && share < 0.1 ? "under 0.1%" : `${share.toFixed(1)}%`;
};

export default function CsvMissing() {
	const input = useCsvInput(EXAMPLE, "contacts");
	const { table } = input;
	const [standIns, setStandIns] = useState("N/A, NA, NULL, None, -");
	const [view, setView] = useState("columns");

	const labels = useMemo(() => (table ? columnLabels(table) : []), [table]);
	const result = useMemo(() => (table ? findMissing(table.rows, table.header.length, standIns.split(",")) : null), [table, standIns]);
	const complete = useMemo(() => {
		if (!table || !result) return [];
		const gaps = new Set(result.incomplete);
		return table.rows.flatMap((_, i) => (gaps.has(i) ? [] : [i]));
	}, [table, result]);

	const total = table?.rows.length ?? 0;
	const reportLabels = ["Column", "Empty", "Stand-ins", "Missing", "Filled"];
	const report = result?.columns.map(({ empty, standIn }, i) => [labels[i], String(empty), String(standIn), percent(empty + standIn, total), String(total - empty - standIn)]) ?? [];
	const cells = total * labels.length;
	const views = {
		columns: { labels: reportLabels, rows: report, all: () => [reportLabels, ...report], name: "missing-report", caption: "Missing values by column" },
		gaps: { labels: ["Row", ...labels], rows: result?.incomplete.map((i) => [String(table.numbers[i]), ...table.rows[i]]) ?? [], all: () => withHeader(table, result.incomplete.map((i) => table.rows[i])), name: "incomplete-rows", caption: "Rows with a missing value" },
		complete: { labels, rows: complete.map((i) => table.rows[i]), all: () => withHeader(table, complete.map((i) => table.rows[i])), name: "complete-rows", caption: "Rows without a missing value" },
	};
	const current = views[view as keyof typeof views] ?? views.columns;

	return (
		<ToolShell>
			<CsvInputPanel input={input} title="Table to check" id="missing-input" />
			{table && result && (
				<ToolPanel>
					<ToolSectionTitle title="Missing values" />
					<ToolField label="Also count as missing" htmlFor="missing-words" hint="Separate the words with commas. Upper and lower case make no difference. Clear the field to count only empty cells." value={standIns} onChange={(event) => setStandIns(event.target.value)} spellCheck={false} />
					<p aria-live="polite" className="text-sm text-(--color-text-primary)">
						<strong>{count(result.missingCells, "missing value")}</strong> in {count(cells, "cell")} ({percent(result.missingCells, cells)}). {count(complete.length, "row")} of {total.toLocaleString("en-US")} {complete.length === 1 ? "is" : "are"} complete.
					</p>
					<ToolModeTabs
						ariaLabel="What to show"
						value={view}
						onChange={setView}
						tabs={[
							{ value: "columns", label: "By column" },
							{ value: "gaps", label: `Rows with gaps (${result.incomplete.length.toLocaleString("en-US")})` },
							{ value: "complete", label: `Complete rows (${complete.length.toLocaleString("en-US")})` },
						]}
					/>
					<TablePreview caption={current.caption} labels={current.labels} rows={current.rows} empty="No rows here." />
					<SaveTable key={view} rows={current.all} style={table} name={`${input.name}-${current.name}`} disabled={current.rows.length === 0} />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
