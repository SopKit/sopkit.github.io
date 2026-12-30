"use client";

/** Shared pieces of the CSV tools: reading a table, showing its first rows, and saving a result. */
import { type ReactNode, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, FileText, Table2, X } from "lucide-react";
import { DS, ToolDropzone, ToolField, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { type CsvStyle, type CsvTable, DELIMITER_NAMES, type Source, decodeCsv, readCsv, writeCsv } from "@/lib/csv/table";
import { cn } from "@/lib/utils";

export const count = (n: number, word: string, plural = `${word}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? word : plural}`;
const sizeOf = (bytes: number) => (bytes < 1000 ? `${bytes} bytes` : bytes < 1_000_000 ? `${Math.round(bytes / 1000)} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);
const MAX_BYTES = 150_000_000;
export const stemOf = (name: string) => name.replace(/\.(csv|tsv|txt|tab)$/i, "") || "table";

/** Reads a chosen file, with errors a visitor can act on. */
export async function openCsvFile(file: File): Promise<Source> {
	if (file.size > MAX_BYTES) throw new Error(`${file.name} is ${sizeOf(file.size)}. The limit is ${sizeOf(MAX_BYTES)}, because the whole table has to fit in the browser's memory.`);
	return decodeCsv(new Uint8Array(await file.arrayBuffer()));
}

export interface CsvInput {
	table: CsvTable | null;
	problem: string;
	/** File name without its ending, for naming results. */
	name: string;
	/** Changes whenever another table is loaded, so that column choices can start over. */
	shape: string;
	text: string;
	setText: (text: string) => void;
	file: { name: string; size: number } | null;
	open: (file: File) => void;
	close: () => void;
	delimiter: string;
	setDelimiter: (delimiter: string) => void;
	hasHeader: boolean;
	setHasHeader: (on: boolean) => void;
}

export function useCsvInput(example: string, name: string): CsvInput {
	const [text, setText] = useState(example);
	const [loaded, setLoaded] = useState<{ name: string; size: number; source: Source } | null>(null);
	const [delimiter, setDelimiter] = useState("auto");
	const [hasHeader, setHasHeader] = useState(true);
	const [fileProblem, setFileProblem] = useState("");
	const latest = useRef(0);
	const deferred = useDeferredValue(text);

	const { table, problem } = useMemo(() => {
		try {
			return { table: readCsv(loaded?.source ?? deferred, { delimiter: delimiter === "auto" ? "" : delimiter, hasHeader }), problem: "" };
		} catch (error) {
			return { table: null, problem: error instanceof Error ? error.message : "This table could not be read." };
		}
	}, [loaded, deferred, delimiter, hasHeader]);

	useEffect(
		() => () => {
			latest.current = -1;
		},
		[],
	);

	return {
		table: fileProblem ? null : table,
		problem: fileProblem || problem,
		name: loaded ? stemOf(loaded.name) : name,
		shape: table ? table.header.join("\u0000") + (table.hasHeader ? "" : table.header.length) : "",
		text,
		setText,
		file: loaded,
		open: (file) => {
			const turn = ++latest.current;
			setFileProblem("");
			openCsvFile(file).then(
				(source) => {
					if (latest.current === turn) setLoaded({ name: file.name, size: file.size, source });
				},
				(error) => {
					if (latest.current === turn) setFileProblem(error instanceof Error && error.message ? error.message : `${file.name} could not be read.`);
				},
			);
		},
		close: () => {
			latest.current++;
			setLoaded(null);
			setFileProblem("");
		},
		delimiter,
		setDelimiter,
		hasHeader,
		setHasHeader,
	};
}

/** What the reader noticed about a table that the visitor may want to check. */
export function tableNotes(table: CsvTable): string[] {
	const notes: string[] = [];
	if (table.uneven.length > 0) {
		const rows = table.uneven.slice(0, 5).join(", ");
		const more = table.uneven.length > 5 ? ` and ${(table.uneven.length - 5).toLocaleString("en-US")} more` : "";
		notes.push(`${table.uneven.length === 1 ? "Row" : "Rows"} ${rows}${more} ${table.uneven.length === 1 ? "has" : "have"} a different number of cells than the first row. Short rows are filled with empty cells, and extra cells are kept.`);
	}
	if (table.encoding === "Windows-1252") notes.push("The file is not saved as UTF-8, so it was read as Windows-1252. Check that accented letters look right. Results are saved as UTF-8.");
	if (table.blankLines > 0) notes.push(`${count(table.blankLines, "blank line")} ${table.blankLines === 1 ? "was" : "were"} skipped.`);
	return notes;
}

export function TableSummary({ table }: { table: CsvTable }) {
	return (
		<div className="space-y-1.5 text-sm text-(--color-text-secondary)" aria-live="polite">
			<p>
				Read as {count(table.rows.length, "row")} and {count(table.header.length, "column")}
				{table.header.length > 1 && `, separated by ${DELIMITER_NAMES[table.delimiter] ?? "another character"}`}.
			</p>
			{tableNotes(table).map((note) => (
				<p key={note} className="text-(--color-text-primary)">{note}</p>
			))}
		</div>
	);
}

export function Problem({ children }: { children: ReactNode }) {
	return <p role="alert" className="text-sm text-(--color-text-error)">{children}</p>;
}

interface PickProps {
	id: string;
	label: string;
	value: string;
	options: [string, string][];
	onChange: (value: string) => void;
	hint?: string;
}

export function Pick({ id, label, value, options, onChange, hint }: PickProps) {
	return (
		<ToolField label={label} htmlFor={id} hint={hint}>
			<Select value={value} onValueChange={onChange}>
				<SelectTrigger id={id} className="w-full h-11"><SelectValue /></SelectTrigger>
				<SelectContent>
					{options.map(([key, text]) => (
						<SelectItem key={key} value={key}>{text}</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}

export function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (on: boolean) => void }) {
	return (
		<div className="flex min-h-11 items-center gap-3">
			<Switch id={id} checked={checked} onCheckedChange={onChange} aria-label={label} />
			<Label htmlFor={id}>{label}</Label>
		</div>
	);
}

export function ColumnChecks({ id, legend, labels, chosen, onChange }: { id: string; legend: string; labels: string[]; chosen: number[]; onChange: (columns: number[]) => void }) {
	return (
		<fieldset className="space-y-2">
			<legend className="text-sm text-(--color-text-secondary)">{legend}</legend>
			<div className="grid max-h-60 grid-cols-1 gap-x-4 overflow-y-auto sm:grid-cols-2">
				{labels.map((label, i) => (
					<div key={label} className="flex min-h-11 items-center gap-3 px-2">
						<Checkbox id={`${id}-${i}`} checked={chosen.includes(i)} onCheckedChange={(on) => onChange(on ? [...chosen, i].sort((a, b) => a - b) : chosen.filter((c) => c !== i))} />
						<label htmlFor={`${id}-${i}`} className="min-w-0 flex-1 cursor-pointer break-words py-2 text-sm text-(--color-text-primary)">{label}</label>
					</div>
				))}
			</div>
		</fieldset>
	);
}

/** File or pasted text, with the separator and the header under it. */
export function CsvInputPanel({ input, title, id, paste = true, header = true }: { input: CsvInput; title: string; id: string; paste?: boolean; header?: boolean }) {
	return (
		<ToolPanel>
			<ToolSectionTitle icon={<Table2 className="h-4 w-4" aria-hidden="true" />} title={title} />
			{input.file ? (
				<div className="flex items-center justify-between gap-3">
					<p className="flex min-w-0 items-center gap-2 text-sm text-(--color-text-primary)">
						<FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
						<span className="min-w-0 break-words">{input.file.name} ({sizeOf(input.file.size)})</span>
					</p>
					<Button type="button" variant="outline" size="sm" onClick={input.close}>
						<X aria-hidden="true" className="h-4 w-4" /> Remove file
					</Button>
				</div>
			) : (
				<>
					<ToolDropzone title="Choose a CSV file or drop it here" subtitle="CSV, TSV or TXT, up to 150 MB" accept=".csv,.tsv,.tab,.txt,text/csv,text/tab-separated-values,text/plain" onFiles={(files) => input.open(files[0])} enablePaste={paste} className="p-4 md:p-6" />
					<div className="space-y-1.5">
						<Label htmlFor={id}>Or paste the table here</Label>
						<Textarea id={id} value={input.text} onChange={(event) => input.setText(event.target.value)} rows={7} spellCheck={false} className="font-mono text-sm" />
					</div>
				</>
			)}
			<div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
				<Pick id={`${id}-separator`} label="Separator" value={input.delimiter} onChange={input.setDelimiter} options={[["auto", "Detect"], [",", "Comma ,"], [";", "Semicolon ;"], ["\t", "Tab"], ["|", "Pipe |"]]} />
				{header && <Toggle id={`${id}-header`} label="First row holds the column names" checked={input.hasHeader} onChange={input.setHasHeader} />}
			</div>
			{input.problem ? <Problem>{input.problem}</Problem> : input.table && <TableSummary table={input.table} />}
		</ToolPanel>
	);
}

const PREVIEW_ROWS = 50;
const PREVIEW_COLUMNS = 40;

/** The first rows of a result. Long tables are not drawn in full; the file always has every row. */
export function TablePreview({ caption, labels, rows, empty = "No rows." }: { caption: string; labels: string[]; rows: string[][]; empty?: string }) {
	if (rows.length === 0) return <p className="text-sm text-(--color-text-secondary)">{empty}</p>;
	const columns = labels.slice(0, PREVIEW_COLUMNS);
	return (
		<div className="space-y-2">
			<div role="region" aria-label={caption} tabIndex={0} className={cn("max-h-96 overflow-auto border border-(--color-border) focus-visible:outline-2 focus-visible:outline-(--color-accent)", DS.radius.lg)}>
				<table className="w-full border-collapse text-left text-sm">
					<caption className="sr-only">{caption}</caption>
					<thead>
						<tr>
							{columns.map((label, i) => (
								// Two columns of one table may share a name.
								<th key={i} scope="col" className="sticky top-0 whitespace-nowrap border-b border-(--color-border) bg-(--color-background-muted) px-3 py-2 font-semibold text-(--color-text-primary)">{label}</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.slice(0, PREVIEW_ROWS).map((row, r) => (
							<tr key={r} className="border-b border-(--color-border) last:border-b-0">
								{columns.map((_, c) => (
									<td key={c} className="max-w-xs truncate whitespace-pre px-3 py-2 text-(--color-text-primary)">{row[c]}</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{(rows.length > PREVIEW_ROWS || labels.length > PREVIEW_COLUMNS) && (
				<p className="text-xs text-(--color-text-secondary)">
					Showing {rows.length > PREVIEW_ROWS ? `the first ${PREVIEW_ROWS} of ${count(rows.length, "row")}` : count(rows.length, "row")}
					{labels.length > PREVIEW_COLUMNS && `, ${PREVIEW_COLUMNS} of ${count(labels.length, "column")}`}. Copy and Download include everything.
				</p>
			)}
		</div>
	);
}

export function saveBlob(blob: Blob, fileName: string): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = fileName;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const extensionOf = (style: Pick<CsvStyle, "delimiter">) => (style.delimiter === "\t" ? ".tsv" : ".csv");
export const csvBlob = (rows: string[][], style: CsvStyle) => new Blob([writeCsv(rows, style)], { type: style.delimiter === "\t" ? "text/tab-separated-values" : "text/csv" });

/** Copy and download buttons. `rows` is only called when a button is pressed. */
export function SaveTable({ rows, style, name, disabled = false }: { rows: () => string[][]; style: CsvStyle; name: string; disabled?: boolean }) {
	const [message, setMessage] = useState("");
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);
	const say = (text: string) => {
		setMessage(text);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setMessage(""), 4000);
	};
	const fileName = name + extensionOf(style);
	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
			<Button type="button" disabled={disabled} className="w-full sm:w-auto" onClick={() => saveBlob(csvBlob(rows(), style), fileName)}>
				<Download aria-hidden="true" className="h-4 w-4" /> Download {extensionOf(style).slice(1).toUpperCase()}
			</Button>
			<Button
				type="button"
				variant="outline"
				disabled={disabled}
				className="w-full sm:w-auto"
				onClick={() => {
					navigator.clipboard.writeText(writeCsv(rows(), { ...style, bom: false })).then(
						() => say("Copied"),
						() => say("The browser did not allow copying. Use Download instead."),
					);
				}}
			>
				{message === "Copied" ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />} Copy
			</Button>
			<p role="status" className="text-sm text-(--color-text-secondary)">{message}</p>
		</div>
	);
}
