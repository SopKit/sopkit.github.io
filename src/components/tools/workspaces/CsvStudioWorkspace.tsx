"use client";

import { ArrowDown, ArrowUp, Download, Plus, Trash2, Undo2 } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ErrorNote, SaveButton, saveFile, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type ChartKind, drawChart } from "@/lib/csv/chart";
import { describeColumn, profileColumns } from "@/lib/csv/profile";
import { addColumn, addRow, chartColumns, chartInput, exportCsv, removeColumn, removeRow, renameColumn, setCell, shownRows, type Sort, tidy } from "@/lib/csv/studio";
import { columnLabels, type CsvTable, decodeCsv, DELIMITER_NAMES, readCsv, type Source, withHeader, writeCsv } from "@/lib/csv/table";
import { toObjects } from "@/lib/csv/typed";

export interface CsvStudioWorkspaceProps {
	initialRaw?: string;
}

type View = "table" | "columns" | "chart" | "text";

const SAMPLE = `date,city,visitors,rain_mm
2026-03-02,Pune,412,0
2026-03-03,Pune,388,2.5
2026-03-04,Delhi,951,0
2026-03-05,Delhi,1020,0
2026-03-06,Mumbai,1304,11.2
2026-03-07,Mumbai,,18
2026-03-08,Kochi,276,4.5`;

const PAGE = 50;
const UNDO_STEPS = 30;
const VIEWS = [
	{ value: "table", label: "Table" },
	{ value: "columns", label: "Columns" },
	{ value: "chart", label: "Chart" },
	{ value: "text", label: "Text" },
];
const DELIMITERS = [
	{ value: "", label: "Detect" },
	{ value: ",", label: "Comma" },
	{ value: ";", label: "Semicolon" },
	{ value: "\t", label: "Tab" },
	{ value: "|", label: "Pipe" },
];
const KINDS: ChartKind[] = ["Bar", "Line", "Pie", "Scatter", "Histogram"];
const CELL = "block min-h-9 w-full max-w-72 truncate px-3 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-accent)";

const count = (value: number, word: string) => `${value.toLocaleString("en-US")} ${word}${value === 1 ? "" : "s"}`;
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

async function svgToPng(svg: string): Promise<Blob> {
	const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
	try {
		const image = new Image();
		image.src = url;
		await image.decode();
		const canvas = document.createElement("canvas");
		canvas.width = image.naturalWidth * 2;
		canvas.height = image.naturalHeight * 2;
		canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
		return await new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be made."))), "image/png"));
	} finally {
		URL.revokeObjectURL(url);
	}
}

export function CsvStudioWorkspace({ initialRaw }: CsvStudioWorkspaceProps) {
	const [source, setSource] = useState<Source>(() => ({ text: initialRaw || SAMPLE, encoding: "UTF-8", bom: false }));
	const [file, setFile] = useState("");
	const [delimiter, setDelimiter] = useState("");
	const [hasHeader, setHasHeader] = useState(true);
	const [table, setTable] = useState<CsvTable>(() => readCsv(initialRaw || SAMPLE));
	const [past, setPast] = useState<CsvTable[]>([]);
	const [view, setView] = useState<View>("table");
	const [query, setQuery] = useState("");
	const [sort, setSort] = useState<Sort | null>(null);
	const [page, setPage] = useState(0);
	const [editing, setEditing] = useState<{ row: number; column: number; value: string } | null>(null);
	const [draft, setDraft] = useState<string | null>(null);
	const [problem, setProblem] = useState("");
	const [notice, setNotice] = useState("");
	const [kind, setKind] = useState<ChartKind>("Bar");
	const [axes, setAxes] = useState(() => chartColumns(table));

	const labels = columnLabels(table);
	const settledQuery = useDeferredValue(query);
	const shown = useMemo(() => shownRows(table, settledQuery, sort), [table, settledQuery, sort]);
	const pages = Math.max(1, Math.ceil(shown.length / PAGE));
	const at = Math.min(page, pages - 1);
	const visible = shown.slice(at * PAGE, (at + 1) * PAGE);

	const start = (next: CsvTable) => {
		setTable(next);
		setPast([]);
		setSort(null);
		setQuery("");
		setPage(0);
		setEditing(null);
		setAxes(chartColumns(next));
	};

	const open = (next: Source, settings: { delimiter: string; hasHeader: boolean }) => {
		setProblem("");
		setNotice("");
		setDraft(null);
		try {
			start(readCsv(next, settings));
			setSource(next);
			return true;
		} catch (error) {
			setProblem(message(error));
			return false;
		}
	};

	const openFile = async ([picked]: File[]) => {
		if (!picked) return;
		try {
			const next = decodeCsv(new Uint8Array(await picked.arrayBuffer()));
			setDelimiter("");
			if (open(next, { delimiter: "", hasHeader })) {
				setFile(picked.name);
				setView("table");
			}
		} catch (error) {
			setProblem(message(error));
		}
	};

	const edit = (next: CsvTable, text = "") => {
		setPast((current) => [...current.slice(1 - UNDO_STEPS), table]);
		setTable(next);
		setDraft(null);
		setProblem("");
		setNotice(text);
	};

	const undo = () => {
		const before = past[past.length - 1];
		if (!before) return;
		setPast(past.slice(0, -1));
		setTable(before);
		setDraft(null);
		setEditing(null);
		setNotice("The last change is undone.");
	};

	const save = () => {
		if (!editing) return;
		if (editing.row < 0) {
			if (editing.value !== table.header[editing.column]) edit(renameColumn(table, editing.column, editing.value));
		} else if (editing.value !== table.rows[editing.row][editing.column]) edit(setCell(table, editing.row, editing.column, editing.value));
		setEditing(null);
	};

	const change = (settings: Partial<{ delimiter: string; hasHeader: boolean }>) => {
		const next = { delimiter, hasHeader, ...settings };
		setDelimiter(next.delimiter);
		setHasHeader(next.hasHeader);
		// Edits are kept: the table as it stands is read again.
		open(past.length > 0 ? { ...source, text: writeCsv(withHeader(table, table.rows), table) } : source, past.length > 0 && settings.delimiter === undefined ? { ...next, delimiter: table.delimiter } : next);
	};

	const typed = (text: string) => {
		setDraft(text);
		setNotice("");
		try {
			const next = readCsv({ ...source, text }, { delimiter, hasHeader });
			setTable(next);
			setPast((current) => [...current.slice(1 - UNDO_STEPS), table]);
			setAxes((current) => (current.x < next.header.length && current.y < next.header.length ? current : chartColumns(next)));
			setProblem("");
		} catch (error) {
			setProblem(message(error));
		}
	};

	const baseName = file.replace(/\.\w+$/, "") || "table";
	const text = view === "text" ? (draft ?? writeCsv(withHeader(table, table.rows), { ...table, bom: false })) : "";
	const profiles = useMemo(() => (view === "columns" ? profileColumns(table, true) : []), [view, table]);

	const x = Math.min(axes.x, table.header.length - 1);
	const y = Math.min(axes.y, table.header.length - 1);
	const chart = useMemo(() => {
		if (view !== "chart") return null;
		try {
			const { input, note } = chartInput(table, shown, kind, x, y);
			return { svg: drawChart(input), note };
		} catch (error) {
			return { problem: message(error) };
		}
	}, [view, table, shown, kind, x, y]);

	useEffect(() => {
		if (editing) document.getElementById("csv-cell")?.focus();
	}, [editing?.row, editing?.column]);

	const summary = [
		count(table.rows.length, "row"),
		count(table.header.length, "column"),
		`separated by ${DELIMITER_NAMES[table.delimiter] ?? table.delimiter}`,
		table.encoding,
		shown.length < table.rows.length ? `${count(shown.length, "row")} found` : "",
	].filter(Boolean).join(", ");

	const cell = (row: number, column: number, value: string, label: string) =>
		editing && editing.row === row && editing.column === column ? (
			<input
				id="csv-cell"
				aria-label={label}
				value={editing.value}
				onChange={(event) => setEditing({ ...editing, value: event.target.value })}
				onBlur={save}
				onKeyDown={(event) => {
					if (event.key === "Enter") save();
					if (event.key === "Escape") setEditing(null);
				}}
				className="h-9 w-full min-w-32 rounded-(--radius-element) border border-(--color-accent) bg-(--color-background-surface) px-2 text-base text-(--color-text-primary) sm:text-sm"
			/>
		) : (
			<button type="button" className={CELL} title={value.length > 30 ? value : undefined} aria-label={`${label}: ${value || "empty"}. Edit`} onClick={() => setEditing({ row, column, value })}>
				{value || <span aria-hidden="true">&nbsp;</span>}
			</button>
		);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolDropzone title="Drop a CSV or TSV file here, or click to choose" subtitle="It is opened in this tab and not uploaded" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain" className="p-5" onFiles={(files) => void openFile(files)} />
				<div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
					<SelectField label="Separator" value={delimiter} onChange={(value) => change({ delimiter: value })} options={DELIMITERS} />
					<SwitchRow id="csv-header" label="First row holds the column names" checked={hasHeader} onChange={(value) => change({ hasHeader: value })} />
				</div>
				{problem && <ErrorNote>{problem}</ErrorNote>}
				<div role="status" className="text-sm text-(--color-text-secondary)">
					{file && <strong className="font-medium text-(--color-text-primary)">{file}: </strong>}
					{summary}
					{table.uneven.length > 0 && `. Rows with more or fewer values than the first row: ${table.uneven.slice(0, 8).join(", ")}${table.uneven.length > 8 ? "…" : ""}`}
					{notice && <span className="block text-(--color-text-primary)">{notice}</span>}
				</div>
			</ToolPanel>

			<ToolPanel>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<ToolModeTabs ariaLabel="View" value={view} onValueChange={(value) => setView(value as View)} tabs={VIEWS} />
					<div className="flex flex-wrap items-center gap-2">
						<Button type="button" size="sm" variant="outline" disabled={past.length === 0} onClick={undo}>
							<Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
							Undo
						</Button>
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={() => {
								const { table: next, trimmed, empty, repeated } = tidy(table);
								if (trimmed + empty + repeated === 0) setNotice("Nothing to tidy: no extra spaces, empty rows or repeated rows.");
								else edit(next, `Tidied: spaces removed from ${count(trimmed, "cell")}, ${count(empty, "empty row")} and ${count(repeated, "repeated row")} removed.`);
							}}
						>
							Tidy up
						</Button>
					</div>
				</div>

				{(view === "table" || view === "chart") && (
					<ToolField label="Search all cells" fieldId="csv-search">
						<Input
							id="csv-search"
							type="search"
							value={query}
							placeholder="Show only rows that contain…"
							onChange={(event) => {
								setQuery(event.target.value);
								setPage(0);
							}}
						/>
					</ToolField>
				)}

				{view === "table" && (
					<>
						<div className="max-h-[32rem] overflow-auto rounded-(--radius-container) border border-(--color-border)">
							<table className="w-full border-collapse text-sm text-(--color-text-primary)">
								<thead className="sticky top-0 z-10 bg-(--color-background-muted)">
									<tr>
										<th scope="col" className="px-3 py-2 text-left text-xs font-normal text-(--color-text-secondary)">
											Row
										</th>
										{labels.map((label, column) => (
											<th key={column} scope="col" aria-sort={sort?.column === column ? (sort.descending ? "descending" : "ascending") : "none"} className="text-left font-semibold">
												<button
													type="button"
													className={`${CELL} flex items-center gap-1`}
													title="Sort"
													onClick={() => {
														setPage(0);
														setSort(sort?.column !== column ? { column, descending: false } : sort.descending ? null : { column, descending: true });
													}}
												>
													{label}
													{sort?.column === column && (sort.descending ? <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />)}
												</button>
											</th>
										))}
										<th scope="col">
											<span className="sr-only">Delete</span>
										</th>
									</tr>
								</thead>
								<tbody>
									{visible.map((row) => (
										<tr key={row} className="border-t border-(--color-border)">
											<td className="px-3 py-2 text-xs tabular-nums text-(--color-text-secondary)">{table.numbers[row]}</td>
											{table.rows[row].slice(0, table.header.length).map((value, column) => (
												<td key={column} className="p-0">
													{cell(row, column, value, `${labels[column]}, row ${table.numbers[row]}`)}
												</td>
											))}
											<td className="p-0 text-right">
												<Button type="button" size="sm" variant="ghost" aria-label={`Delete row ${table.numbers[row]}`} onClick={() => edit(removeRow(table, row), `Row ${table.numbers[row]} is deleted.`)}>
													<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
												</Button>
											</td>
										</tr>
									))}
									{visible.length === 0 && (
										<tr>
											<td colSpan={table.header.length + 2} className="px-3 py-6 text-center text-(--color-text-secondary)">
												{table.rows.length === 0 ? "The table has no rows." : "No row contains this text."}
											</td>
										</tr>
									)}
								</tbody>
							</table>
						</div>
						<div className="flex flex-wrap items-center justify-between gap-3 text-sm text-(--color-text-secondary)">
							<Button
								type="button"
								size="sm"
								variant="outline"
								onClick={() => {
									edit(addRow(table), "An empty row was added at the end.");
									setQuery("");
									setSort(null);
									setPage(Math.floor(table.rows.length / PAGE));
									setEditing({ row: table.rows.length, column: 0, value: "" });
								}}
							>
								<Plus className="h-3.5 w-3.5" aria-hidden="true" />
								Add a row
							</Button>
							{pages > 1 && (
								<div className="flex items-center gap-2">
									<Button type="button" size="sm" variant="outline" disabled={at === 0} onClick={() => setPage(at - 1)}>
										Previous
									</Button>
									<span className="tabular-nums">
										Page {at + 1} of {pages.toLocaleString("en-US")}
									</span>
									<Button type="button" size="sm" variant="outline" disabled={at === pages - 1} onClick={() => setPage(at + 1)}>
										Next
									</Button>
								</div>
							)}
						</div>
					</>
				)}

				{view === "columns" && (
					<>
						<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
							{profiles.map((profile, column) => (
								<li key={column} className="min-w-0 rounded-(--radius-container) border border-(--color-border) p-3">
									<div className="flex items-center justify-between gap-2 font-semibold text-(--color-text-primary)">
										<div className="min-w-0 flex-1 text-sm">{cell(-1, column, table.header[column] || (editing?.row === -1 ? "" : profile.name), `Name of column ${column + 1}`)}</div>
										<Button type="button" size="sm" variant="ghost" disabled={table.header.length === 1} aria-label={`Delete column ${profile.name}`} onClick={() => edit(removeColumn(table, column), `The column ${profile.name} is deleted.`)}>
											<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
										</Button>
									</div>
									<div className="whitespace-pre-line break-words px-3 text-sm text-(--color-text-secondary)">{describeColumn(profile)}</div>
								</li>
							))}
						</ul>
						<Button type="button" size="sm" variant="outline" onClick={() => edit(addColumn(table, `column_${table.header.length + 1}`), "An empty column was added.")}>
							<Plus className="h-3.5 w-3.5" aria-hidden="true" />
							Add a column
						</Button>
					</>
				)}

				{view === "chart" && chart && (
					<>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
							<SelectField label="Chart" value={kind} onChange={setKind} options={KINDS.map((value) => ({ value, label: value }))} />
							{kind !== "Histogram" && <SelectField label={kind === "Scatter" ? "Left to right" : "Labels"} value={String(x)} onChange={(value) => setAxes({ x: Number(value), y })} options={labels.map((label, index) => ({ value: String(index), label }))} />}
							<SelectField label="Numbers" value={String(y)} onChange={(value) => setAxes({ x, y: Number(value) })} options={labels.map((label, index) => ({ value: String(index), label }))} />
						</div>
						{chart.problem !== undefined ? (
							<ErrorNote>{chart.problem}</ErrorNote>
						) : (
							<>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={`data:image/svg+xml,${encodeURIComponent(chart.svg)}`} alt={`${kind} chart of ${labels[y]}${kind === "Histogram" ? "" : ` by ${labels[x]}`}`} className="w-full rounded-(--radius-container) border border-(--color-border) bg-white" />
								<div className="text-sm text-(--color-text-secondary)">{chart.note}</div>
								<div className="flex flex-wrap gap-2">
									<Button type="button" size="sm" variant="outline" onClick={() => svgToPng(chart.svg).then((blob) => saveFile(blob, `${baseName}-chart.png`, "image/png"), (error) => setProblem(message(error)))}>
										<Download className="h-3.5 w-3.5" aria-hidden="true" />
										Download PNG
									</Button>
									<SaveButton content={chart.svg} name={`${baseName}-chart.svg`} type="image/svg+xml" label="Download SVG" />
								</div>
							</>
						)}
					</>
				)}

				{view === "text" && (
					<ToolField label="CSV text" fieldId="csv-text" hint="Paste or change the data here. The other views follow.">
						<Textarea id="csv-text" rows={14} spellCheck={false} autoCapitalize="off" value={text} onChange={(event) => typed(event.target.value)} className="font-mono text-sm" />
					</ToolField>
				)}
			</ToolPanel>

			<ToolPanel>
				<div className="flex flex-wrap items-center gap-2">
					<Button type="button" size="sm" onClick={() => saveFile(exportCsv(table, shown), `${baseName}-edited.csv`, "text/csv;charset=utf-8")}>
						<Download className="h-3.5 w-3.5" aria-hidden="true" />
						Download CSV
					</Button>
					<Button type="button" size="sm" variant="outline" onClick={() => saveFile(exportCsv(table, shown, { delimiter: "\t", newline: "\n", bom: false }), `${baseName}-edited.tsv`, "text/tab-separated-values;charset=utf-8")}>
						TSV
					</Button>
					<Button type="button" size="sm" variant="outline" onClick={() => saveFile(JSON.stringify(toObjects(table.header, shown.map((index) => table.rows[index]), false), null, 2), `${baseName}.json`, "application/json")}>
						JSON
					</Button>
				</div>
				<div className="text-sm text-(--color-text-secondary)">
					{shown.length < table.rows.length ? `Only the ${count(shown.length, "row")} found by the search ${shown.length === 1 ? "is" : "are"} saved` : `${count(shown.length, "row")} will be saved`}
					{sort ? `, sorted by ${labels[sort.column]}` : ""}. Values are written exactly as they are; numbers and zeros at the start stay unchanged.
				</div>
			</ToolPanel>
		</ToolShell>
	);
}

export default CsvStudioWorkspace;
