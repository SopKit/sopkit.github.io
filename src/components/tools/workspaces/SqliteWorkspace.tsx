"use client";

import { ChevronLeft, ChevronRight, Database, Download, Loader2, Play, Plus, Square, Trash2, X } from "lucide-react";
import Papa from "papaparse";
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { ErrorNote, PRE_CLASS, ResultHeader, SaveButton, SelectField, saveFile } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolFileBar, ToolModeTabs, ToolPanel } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Cell = string | number | null | { blob: number; start: string };

interface Column {
	name: string;
	type: string;
	notNull: boolean;
	key: boolean;
	computed: boolean;
}

interface SchemaItem {
	type: "table" | "view" | "index" | "trigger";
	name: string;
	table: string;
	sql: string | null;
	count: number | null;
	columns: Column[];
	editable: boolean;
	problem: string;
}

interface Page {
	columns: Column[];
	total: number;
	ids: (string | number)[] | null;
	rows: Cell[][];
}

interface ResultSet {
	columns: string[];
	rows: Cell[][];
	isCut: boolean;
}

interface Answer {
	resultSets: ResultSet[];
	statements: number;
	changes: number;
	ms: number;
}

type View = "browse" | "sql" | "structure" | "import";

const PAGE_ROWS = 50;
const RESULT_PAGE = 200;
const FILE_TYPES = ".db,.sqlite,.sqlite3,.db3,.sl3,.s3db,application/vnd.sqlite3,application/x-sqlite3";
const VIEWS = [
	{ value: "browse", label: "Browse" },
	{ value: "sql", label: "SQL" },
	{ value: "structure", label: "Structure" },
	{ value: "import", label: "Import CSV" },
];

const size = (bytes: number) => (bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`);
const quote = (name: string) => (/^[a-z_][\w]*$/i.test(name) ? name : `"${name.replace(/"/g, '""')}"`);
const plain = (cell: Cell) => (cell !== null && typeof cell === "object" ? `[${cell.blob} bytes]` : cell);

function CellText({ cell }: { cell: Cell }) {
	if (cell === null) return <span className="italic text-(--color-text-secondary)">NULL</span>;
	if (typeof cell === "object") return <span className="text-(--color-text-secondary)">{`BLOB, ${cell.blob.toLocaleString()} bytes`}</span>;
	const text = String(cell);
	return <>{text === "" ? <span className="italic text-(--color-text-secondary)">empty text</span> : text.length > 200 ? `${text.slice(0, 200)}…` : text}</>;
}

/** Talks to the worker that holds the database. `stop` ends the worker with whatever it is doing. */
function useDatabase() {
	const worker = useRef<Worker | null>(null);
	const waiting = useRef(new Map<number, { resolve: (value: never) => void; reject: (error: Error) => void }>());
	const count = useRef(0);

	const stop = useCallback(() => {
		worker.current?.terminate();
		worker.current = null;
		for (const { reject } of waiting.current.values()) reject(new DOMException("Stopped", "AbortError"));
		waiting.current.clear();
	}, []);
	useEffect(() => stop, [stop]);

	const call = useCallback(<T,>(action: string, values: Record<string, unknown> = {}, transfer: Transferable[] = []) => {
		if (!worker.current) {
			const started = new Worker(new URL("../../../lib/engines/sqlite-worker.js", import.meta.url));
			started.onmessage = ({ data }) => {
				const request = waiting.current.get(data.id);
				waiting.current.delete(data.id);
				if (data.error) request?.reject(new Error(data.error));
				else request?.resolve(data.result as never);
			};
			started.onerror = (event) => {
				for (const { reject } of waiting.current.values()) reject(new Error(event.message || "The SQLite engine could not be started. Reload the page and try again."));
				waiting.current.clear();
			};
			worker.current = started;
		}
		const id = ++count.current;
		return new Promise<T>((resolve, reject) => {
			waiting.current.set(id, { resolve: resolve as (value: never) => void, reject });
			worker.current?.postMessage({ id, action, values }, transfer);
		});
	}, []);

	return { call, stop };
}

function Grid({ columns, rows, onSort, sort, onCell, selected, label }: { columns: { name: string; note?: string }[]; rows: Cell[][]; onSort?: (name: string) => void; sort?: { name: string; descending: boolean } | null; onCell?: (row: number, column: number) => void; selected?: { row: number; column: number } | null; label: string }) {
	return (
		<section className="max-h-[32rem] overflow-auto rounded-(--radius-container) border border-(--color-border) focus-visible:outline-2 focus-visible:outline-(--color-accent)" aria-label={label} tabIndex={0}>
			<table className="w-full border-collapse text-left text-xs">
				<thead className="sticky top-0 z-10 bg-(--color-background-muted)">
					<tr>
						{columns.map((column, index) => (
							<th key={`${column.name}-${index}`} scope="col" aria-sort={onSort ? (sort?.name === column.name ? (sort.descending ? "descending" : "ascending") : "none") : undefined} className="whitespace-nowrap border-b border-(--color-border) px-1 py-1 align-top font-semibold text-(--color-text-primary)">
								{onSort ? (
									<button type="button" onClick={() => onSort(column.name)} className="w-full cursor-pointer rounded-(--radius-element) px-2 py-1 text-left hover:bg-(--color-background-surface) focus-visible:outline-2 focus-visible:outline-(--color-accent)">
										{column.name}
										{sort?.name === column.name ? (sort.descending ? " ↓" : " ↑") : ""}
										{column.note && <span className="block font-mono text-[11px] font-normal text-(--color-text-secondary)">{column.note}</span>}
									</button>
								) : (
									<span className="block px-2 py-1">{column.name}</span>
								)}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row, rowIndex) => (
						<tr key={rowIndex} className="border-b border-(--color-border) last:border-b-0">
							{row.map((cell, columnIndex) => {
								const isSelected = selected?.row === rowIndex && selected.column === columnIndex;
								return (
									<td key={columnIndex} className={cn("max-w-72 whitespace-pre-wrap break-words px-1 py-0.5 align-top font-mono text-(--color-text-primary)", isSelected && "bg-(--color-background-muted) outline-2 outline-(--color-accent)")}>
										{onCell ? (
											<button type="button" onClick={() => onCell(rowIndex, columnIndex)} aria-label={`Edit ${columns[columnIndex].name}: ${plain(cell) ?? "NULL"}`} className="min-h-7 w-full cursor-pointer rounded-(--radius-element) px-2 py-1 text-left hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent)">
												<CellText cell={cell} />
											</button>
										) : (
											<span className="block px-2 py-1">
												<CellText cell={cell} />
											</span>
										)}
									</td>
								);
							})}
						</tr>
					))}
				</tbody>
			</table>
			{rows.length === 0 && <p className="p-4 text-sm text-(--color-text-secondary)">No rows.</p>}
		</section>
	);
}

function Result({ set, index }: { set: ResultSet; index: number }) {
	const [page, setPage] = useState(0);
	const last = Math.max(0, Math.ceil(set.rows.length / RESULT_PAGE) - 1);
	const csv = () => Papa.unparse([set.columns, ...set.rows.map((row) => row.map(plain))]);
	return (
		<ToolPanel>
			<ResultHeader title={`Result ${index + 1}: ${set.rows.length.toLocaleString()} ${set.rows.length === 1 ? "row" : "rows"}`}>
				<Button type="button" size="sm" variant="outline" onClick={() => saveFile(csv(), `result-${index + 1}.csv`, "text/csv;charset=utf-8")}>
					<Download className="h-3.5 w-3.5" aria-hidden="true" /> CSV
				</Button>
				<Button type="button" size="sm" variant="outline" onClick={() => saveFile(JSON.stringify(set.rows.map((row) => Object.fromEntries(row.map((cell, at) => [set.columns[at], plain(cell)]))), null, 2), `result-${index + 1}.json`, "application/json")}>
					<Download className="h-3.5 w-3.5" aria-hidden="true" /> JSON
				</Button>
			</ResultHeader>
			{set.isCut && <p className="text-sm text-(--color-text-secondary)">Only the first {set.rows.length.toLocaleString()} rows are shown and saved. Add a WHERE or LIMIT to choose others.</p>}
			<Grid label={`Result ${index + 1}`} columns={set.columns.map((name) => ({ name }))} rows={set.rows.slice(page * RESULT_PAGE, (page + 1) * RESULT_PAGE)} />
			{last > 0 && <Pager page={page} last={last} onChange={setPage} />}
		</ToolPanel>
	);
}

function Pager({ page, last, onChange, disabled }: { page: number; last: number; onChange: (page: number) => void; disabled?: boolean }) {
	return (
		<div className="flex items-center justify-between gap-2 text-sm text-(--color-text-secondary)">
			<Button type="button" size="sm" variant="outline" disabled={disabled || page === 0} onClick={() => onChange(page - 1)}>
				<ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
			</Button>
			<span>
				Page {(page + 1).toLocaleString()} of {(last + 1).toLocaleString()}
			</span>
			<Button type="button" size="sm" variant="outline" disabled={disabled || page >= last} onClick={() => onChange(page + 1)}>
				Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
			</Button>
		</div>
	);
}

export default function SqliteWorkspace() {
	const { call, stop } = useDatabase();
	const [name, setName] = useState("");
	const [bytes, setBytes] = useState(0);
	const [schema, setSchema] = useState<SchemaItem[] | null>(null);
	const [view, setView] = useState<View>("browse");
	const [busy, setBusy] = useState("");
	const [error, setError] = useState("");
	const [note, setNote] = useState("");
	const [isChanged, setIsChanged] = useState(false);

	const [table, setTable] = useState("");
	const [pageNumber, setPageNumber] = useState(0);
	const [sort, setSort] = useState<{ name: string; descending: boolean } | null>(null);
	const [search, setSearch] = useState("");
	const [page, setPage] = useState<Page | null>(null);
	const [edit, setEdit] = useState<{ row: number; column: number; value: string } | null>(null);

	const [sql, setSql] = useState("");
	const [answer, setAnswer] = useState<Answer | null>(null);
	/** The file as it was before the running SQL, to go back to when the visitor stops it. */
	const saved = useRef<Uint8Array | null>(null);
	const isSavedStale = useRef(true);

	const report = useCallback((issue: unknown) => {
		if (issue instanceof DOMException && issue.name === "AbortError") return;
		setError(issue instanceof Error ? issue.message : String(issue));
	}, []);

	const markChanged = () => {
		setIsChanged(true);
		isSavedStale.current = true;
	};

	const showTable = useCallback(
		async (next: { table: string; type?: string; page?: number; sort?: { name: string; descending: boolean } | null; search?: string }) => {
			setEdit(null);
			const order = next.sort ?? null;
			const result = await call<Page>("rows", { table: next.table, type: next.type, offset: (next.page ?? 0) * PAGE_ROWS, limit: PAGE_ROWS, sort: order?.name, descending: order?.descending, search: next.search ?? "" });
			setTable(next.table);
			setPageNumber(next.page ?? 0);
			setSort(order);
			setPage(result);
		},
		[call],
	);

	const refreshSchema = useCallback(async () => {
		const next = await call<SchemaItem[]>("schema");
		setSchema(next);
		return next;
	}, [call]);

	const open = async (source: { file?: File; bytes?: Uint8Array; isSample?: boolean; label: string }) => {
		setError("");
		setNote("");
		setBusy("Opening the database");
		try {
			const data = source.bytes?.slice() ?? (source.file ? new Uint8Array(await source.file.arrayBuffer()) : undefined);
			const next = await call<SchemaItem[]>("open", { file: data?.buffer, sample: source.isSample }, data ? [data.buffer] : []);
			setSchema(next);
			setName(source.label);
			setBytes(source.file?.size ?? source.bytes?.length ?? 0);
			setIsChanged(false);
			isSavedStale.current = true;
			setAnswer(null);
			setSearch("");
			setPage(null);
			setTable("");
			setEdit(null);
			const first = next.find((item) => (item.type === "table" || item.type === "view") && !item.problem);
			if (first) await showTable({ table: first.name, type: first.type });
			setSql(first ? `SELECT * FROM ${quote(first.name)} LIMIT 100;` : "CREATE TABLE notes (id INTEGER PRIMARY KEY, text TEXT);\nINSERT INTO notes (text) VALUES ('First note');\nSELECT * FROM notes;");
			setView(first ? "browse" : "sql");
		} catch (issue) {
			report(issue);
		} finally {
			setBusy("");
		}
	};

	const task = async (label: string, run: () => Promise<void>) => {
		setError("");
		setNote("");
		setBusy(label);
		try {
			await run();
		} catch (issue) {
			report(issue);
		} finally {
			setBusy("");
		}
	};

	const items = (schema ?? []).filter((item) => item.type === "table" || item.type === "view");
	const current = items.find((item) => item.name === table);
	const reload = (at = pageNumber) => showTable({ table, type: current?.type, page: at, sort, search });

	const runSql = () => {
		if (!sql.trim() || busy) return;
		void task("Running your SQL", async () => {
			setAnswer(null);
			if (isSavedStale.current) {
				// While a transaction is open no copy can be made. The last one stays, so that ROLLBACK and COMMIT can still run.
				const copy = await call<Uint8Array>("file").catch(() => null);
				if (copy) saved.current = copy;
				isSavedStale.current = copy === null;
			}
			const startedAt = performance.now();
			let schemaChanged = true;
			try {
				const result = await call<Omit<Answer, "ms">>("query", { sql });
				setAnswer({ ...result, ms: performance.now() - startedAt });
				schemaChanged = result.changes > 0 || /\b(?:create|drop|alter|pragma|vacuum|reindex)\b/i.test(sql);
			} finally {
				// Statements before a failing one did run, so the tables are read again in any case.
				if (schemaChanged) {
					markChanged();
					const next = await refreshSchema().catch(() => null);
					const still = next?.find((item) => item.name === table) ?? next?.find((item) => (item.type === "table" || item.type === "view") && !item.problem);
					if (still) await showTable({ table: still.name, type: still.type }).catch(() => undefined);
					else {
						setPage(null);
						setTable("");
					}
				}
			}
		});
	};

	const stopSql = async () => {
		stop();
		const label = name;
		const before = saved.current;
		const wasChanged = isChanged;
		const isOlder = isSavedStale.current;
		const text = sql;
		await open({ bytes: before ?? undefined, label });
		setSql(text);
		setIsChanged(wasChanged);
		setView("sql");
		setNote(isOlder ? "Stopped. A transaction was open, so the database is as it was before that transaction." : "Stopped. The database is as it was before you pressed Run.");
	};

	const saveCell = (value: string | null) => {
		if (!edit || !page?.ids) return;
		const { row, column } = edit;
		void task("Saving the cell", async () => {
			await call("setCell", { table, id: page.ids?.[row], column: page.columns[column].name, value });
			markChanged();
			await reload();
			setNote(`Changed ${page.columns[column].name}. Press Download database to keep it.`);
		});
	};

	const download = () =>
		void task("Writing the file", async () => {
			const file = await call<Uint8Array>("file");
			saveFile(file as BlobPart, name.replace(/(\.[^.]+)?$/, (end) => `${isChanged ? "-edited" : ""}${end || ".sqlite"}`), "application/vnd.sqlite3");
			setBytes(file.length);
			setNote("Saved to your downloads. The original file on your device was not touched.");
		});

	const onSqlKey = (event: KeyboardEvent) => {
		if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
		event.preventDefault();
		runSql();
	};

	const last = page ? Math.max(0, Math.ceil(page.total / PAGE_ROWS) - 1) : 0;
	const editColumn = edit && page?.columns[edit.column];

	return (
		<>
			<ToolPanel>
				<ToolDropzone title={schema ? "Open another database" : "Drop a SQLite file here, or click to choose"} subtitle="DB, SQLITE, SQLITE3 and DB3 files" accept={FILE_TYPES} disabled={Boolean(busy)} enablePaste={false} className={schema ? "p-4" : undefined} onFiles={(files) => files[0] && void open({ file: files[0], label: files[0].name })} />
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void open({ isSample: true, label: "bookshop.sqlite" })}>
						<Database className="h-4 w-4" aria-hidden="true" /> Open a sample database
					</Button>
					<Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void open({ label: "new.sqlite" })}>
						<Plus className="h-4 w-4" aria-hidden="true" /> Start an empty database
					</Button>
				</div>
				{schema && (
					<ToolFileBar>
						<span className="min-w-0 truncate font-medium text-(--color-text-primary)">{name}</span>
						<span>
							{bytes > 0 && `${size(bytes)} · `}
							{items.length} {items.length === 1 ? "table or view" : "tables and views"}
							{isChanged && " · changed, not saved yet"}
						</span>
					</ToolFileBar>
				)}
			</ToolPanel>

			{error && <ErrorNote>{error}</ErrorNote>}
			<div role="status" className={busy || note ? "flex flex-wrap items-center gap-2 text-sm text-(--color-text-secondary)" : "sr-only"}>
				{busy ? (
					<>
						<Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> {busy}…
					</>
				) : (
					note
				)}
			</div>

			{schema && (
				<ToolPanel>
					<ToolModeTabs ariaLabel="Database view" value={view} onChange={(value) => setView(value as View)} tabs={VIEWS} />
					<div className="flex flex-wrap gap-2">
						<Button type="button" size="sm" disabled={Boolean(busy)} onClick={download}>
							<Download className="h-4 w-4" aria-hidden="true" /> Download database
						</Button>
					</div>
				</ToolPanel>
			)}

			{schema && view === "browse" && (
				<ToolPanel>
					{items.length === 0 ? (
						<p className="text-sm text-(--color-text-secondary)">This database has no tables yet. Create one under SQL or import a CSV file.</p>
					) : (
						<>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<SelectField
									label="Table"
									value={table}
									onChange={(value) => {
										setSearch("");
										void task("Reading the table", () => showTable({ table: value, type: items.find((item) => item.name === value)?.type }));
									}}
									options={items.map((item) => ({ value: item.name, label: `${item.name}${item.type === "view" ? " (view)" : ""} · ${item.problem ? "cannot be read" : `${item.count?.toLocaleString()} ${item.count === 1 ? "row" : "rows"}`}` }))}
								/>
								<form
									className="flex items-end gap-2"
									onSubmit={(event) => {
										event.preventDefault();
										void task("Searching", () => showTable({ table, type: current?.type, sort, search }));
									}}
								>
									<ToolField label="Find in any column" type="search" value={search} onChange={(event) => setSearch(event.target.value)} className="flex-1" />
									<Button type="submit" variant="outline" disabled={Boolean(busy)} className="h-11">
										Find
									</Button>
								</form>
							</div>
							{edit && editColumn && (
								<div className="space-y-3 rounded-(--radius-container) border border-(--color-border-emphasized) p-4">
									<ToolField label={`${editColumn.name}${editColumn.type ? ` (${editColumn.type})` : ""}, row ${(pageNumber * PAGE_ROWS + edit.row + 1).toLocaleString()}`} fieldId="cell-value">
										<Textarea id="cell-value" value={edit.value} rows={2} autoFocus spellCheck={false} onChange={(event) => setEdit({ ...edit, value: event.target.value })} className="font-mono text-sm" />
									</ToolField>
									<div className="flex flex-wrap gap-2">
										<Button type="button" size="sm" disabled={Boolean(busy)} onClick={() => saveCell(edit.value)}>
											Save cell
										</Button>
										<Button type="button" size="sm" variant="outline" disabled={Boolean(busy) || editColumn.notNull} onClick={() => saveCell(null)}>
											Set to NULL
										</Button>
										<Button
											type="button"
											size="sm"
											variant="outline"
											disabled={Boolean(busy)}
											onClick={() =>
												void task("Deleting the row", async () => {
													await call("deleteRow", { table, id: page?.ids?.[edit.row] });
													markChanged();
													await refreshSchema();
													await reload(page && page.rows.length === 1 ? Math.max(0, pageNumber - 1) : pageNumber);
													setNote("Row deleted. Press Download database to keep the change.");
												})
											}
										>
											<Trash2 className="h-4 w-4" aria-hidden="true" /> Delete row
										</Button>
										<Button type="button" size="sm" variant="ghost" onClick={() => setEdit(null)}>
											<X className="h-4 w-4" aria-hidden="true" /> Cancel
										</Button>
									</div>
								</div>
							)}
							{page && (
								<>
									<Grid
										label={`Rows of ${table}`}
										columns={page.columns.map((column) => ({ name: column.name, note: `${column.type || "any type"}${column.key ? ", key" : ""}` }))}
										rows={page.rows}
										sort={sort}
										onSort={(column) => void task("Sorting", () => showTable({ table, type: current?.type, search, sort: { name: column, descending: sort?.name === column && !sort.descending } }))}
										selected={edit}
										onCell={
											page.ids
												? (row, column) => {
														const cell = page.rows[row][column];
														if ((cell !== null && typeof cell === "object") || page.columns[column].computed) {
															setEdit(null);
															setNote(page.columns[column].computed ? "This column is computed and cannot be changed." : "Binary cells can only be changed with SQL.");
															return;
														}
														setNote("");
														setEdit({ row, column, value: cell === null ? "" : String(cell) });
													}
												: undefined
										}
									/>
									<Pager page={pageNumber} last={last} disabled={Boolean(busy)} onChange={(next) => void task("Reading the table", () => reload(next))} />
									<div className="flex flex-wrap items-center gap-2">
										{page.ids && (
											<Button
												type="button"
												size="sm"
												variant="outline"
												disabled={Boolean(busy)}
												onClick={() =>
													void task("Adding a row", async () => {
														await call("addRow", { table });
														markChanged();
														await refreshSchema();
														setSearch("");
														await showTable({ table, type: "table", page: Math.floor(page.total / PAGE_ROWS) });
														setNote("Empty row added at the end. Click its cells to fill them.");
													})
												}
											>
												<Plus className="h-4 w-4" aria-hidden="true" /> Add row
											</Button>
										)}
										<Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void task("Writing the CSV", async () => saveFile(await call<string>("tableCsv", { table }), `${table}.csv`, "text/csv;charset=utf-8"))}>
											<Download className="h-3.5 w-3.5" aria-hidden="true" /> Table as CSV
										</Button>
										<span className="text-xs text-(--color-text-secondary)">
											{page.total.toLocaleString()} {page.total === 1 ? "row" : "rows"}. {page.ids ? "Click a cell to change it." : current?.type === "view" ? "A view cannot be edited here." : "This table has no row numbers (WITHOUT ROWID). Change it with SQL."}
										</span>
									</div>
								</>
							)}
						</>
					)}
				</ToolPanel>
			)}

			{schema && view === "sql" && (
				<>
					<ToolPanel>
						<ToolField label="SQL" fieldId="sqlite-sql" hint="Several statements are fine, each ended with a semicolon. Ctrl+Enter or ⌘+Enter runs them.">
							<Textarea id="sqlite-sql" value={sql} rows={7} spellCheck={false} autoCapitalize="off" onKeyDown={onSqlKey} onChange={(event) => setSql(event.target.value)} className="font-mono text-sm" />
						</ToolField>
						<div className="flex flex-wrap items-center gap-2">
							<Button type="button" disabled={Boolean(busy) || !sql.trim()} onClick={runSql}>
								<Play className="h-4 w-4" aria-hidden="true" /> Run
							</Button>
							{busy === "Running your SQL" && (
								<Button type="button" variant="outline" onClick={() => void stopSql()}>
									<Square className="h-4 w-4" aria-hidden="true" /> Stop
								</Button>
							)}
							{answer && (
								<span role="status" className="text-sm text-(--color-text-secondary)">
									{answer.statements} {answer.statements === 1 ? "statement" : "statements"} in {answer.ms < 10 ? answer.ms.toFixed(1) : Math.round(answer.ms).toLocaleString()} ms.{" "}
									{answer.changes > 0 ? `${answer.changes.toLocaleString()} ${answer.changes === 1 ? "row" : "rows"} changed.` : answer.resultSets.length === 0 ? "No rows to show." : ""}
								</span>
							)}
						</div>
					</ToolPanel>
					{answer?.resultSets.map((set, index) => (
						<Result key={`${answer.ms}-${index}`} set={set} index={index} />
					))}
				</>
			)}

			{schema && view === "structure" && (
				<ToolPanel>
					<ResultHeader title="Tables, views, indexes and triggers">
						<SaveButton content={schema.map((item) => (item.sql ? `${item.sql};` : "")).filter(Boolean).join("\n\n")} name="schema.sql" type="text/plain;charset=utf-8" label="Schema as SQL" disabled={schema.length === 0} />
					</ResultHeader>
					{schema.length === 0 && <p className="text-sm text-(--color-text-secondary)">Nothing in this database yet.</p>}
					<ul className="space-y-4">
						{schema.map((item) => (
							<li key={`${item.type}-${item.name}`} className="space-y-2">
								<p className="break-words text-sm font-semibold text-(--color-text-primary)">
									{item.name} <span className="font-normal text-(--color-text-secondary)">({item.type === "index" || item.type === "trigger" ? `${item.type} on ${item.table}` : item.type})</span>
								</p>
								{item.problem && <p className="text-sm text-(--color-text-error)">{item.problem}</p>}
								<pre className={PRE_CLASS}>{item.sql ?? "Made by SQLite itself"}</pre>
							</li>
						))}
					</ul>
				</ToolPanel>
			)}

			{schema && view === "import" && (
				<ToolPanel>
					<ResultHeader title="CSV file to new table" />
					<ToolDropzone
						title="Drop a CSV file here, or click to choose"
						subtitle="The first row gives the column names"
						accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values"
						disabled={Boolean(busy)}
						enablePaste={false}
						onFiles={(files) => {
							const [file] = files;
							if (!file) return;
							void task("Importing the CSV", async () => {
								const made = await call<{ table: string; rows: number }>("importCsv", { name: file.name, text: await file.text() });
								markChanged();
								await refreshSchema();
								setSearch("");
								await showTable({ table: made.table });
								setView("browse");
								setNote(`Imported ${made.rows.toLocaleString()} ${made.rows === 1 ? "row" : "rows"} into the new table ${made.table}.`);
							});
						}}
					/>
					<p className="text-sm text-(--color-text-secondary)">Columns that hold only numbers become INTEGER or REAL. Everything else, and codes such as 007, stays TEXT.</p>
				</ToolPanel>
			)}
		</>
	);
}
