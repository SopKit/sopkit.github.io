"use client";

import * as React from "react";
import Papa from "papaparse";
import { ArrowDownToLine, BarChart3, Eraser, FileSpreadsheet, ScanSearch, WandSparkles } from "lucide-react";
import {
	DS,
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolModeTabs,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { bytes } from "@/lib/engines/common.js";

export interface CsvStudioWorkspaceProps {
	initialRaw?: string;
}

type CsvView = "Table" | "Source" | "Profile" | "Chart";
type DelimiterKey = "Auto" | "Comma" | "Tab" | "Semicolon" | "Pipe";

const EXAMPLE_CSV = "id,name,quantity\n1,Ada,12\n2,Lin,8\n3,Mo,21";
const DELIMITERS: Record<DelimiterKey, string> = {
	Auto: "",
	Comma: ",",
	Tab: "\t",
	Semicolon: ";",
	Pipe: "|",
};

const VIEW_TABS: Array<{ value: CsvView; label: string }> = [
	{ value: "Table", label: "Table" },
	{ value: "Source", label: "Source" },
	{ value: "Profile", label: "Profile" },
	{ value: "Chart", label: "Chart" },
];

const ROWS_PER_PAGE = 40;

function downloadBlobOrText(name: string, value: Blob | string, type: string) {
	const blob = value instanceof Blob ? value : new Blob([value], { type });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function cleanTable(columns: string[], rows: string[][], delimiter?: string): string {
	const tidy = rows.map((row) => row.map((cell) => cell.trim())).filter((row) => row.some(Boolean));
	const unique = [...new Map(tidy.map((row) => [JSON.stringify(row), row])).values()];
	return Papa.unparse([columns.map((cell) => cell.trim()), ...unique], { delimiter: delimiter || "," });
}

export function CsvStudioWorkspace({ initialRaw = "" }: CsvStudioWorkspaceProps) {
	const [raw, setRaw] = React.useState(initialRaw);
	const [view, setView] = React.useState<CsvView>("Table");
	const [delimiter, setDelimiter] = React.useState<DelimiterKey>("Auto");
	const [query, setQuery] = React.useState("");
	const [sortKey, setSortKey] = React.useState<{ index: number; direction: 1 | -1 } | null>(null);
	const [page, setPage] = React.useState(0);
	const [loadedFile, setLoadedFile] = React.useState<{ name: string; size: number } | null>(null);
	const [error, setError] = React.useState("");
	const [labelIndex, setLabelIndex] = React.useState<string>("0");
	const [valueIndex, setValueIndex] = React.useState<string>("0");
	const [chart, setChart] = React.useState<{ blob: Blob; url: string } | null>(null);
	const [isDrawing, setIsDrawing] = React.useState(false);
	const chartVersion = React.useRef(0);

	const loadCsv = React.useCallback((value: string) => {
		setRaw(value.replace(/^\ufeff/, ""));
		setQuery("");
		setSortKey(null);
		setPage(0);
		setChart((prev) => {
			if (prev?.url) URL.revokeObjectURL(prev.url);
			return null;
		});
		setError("");
		setLabelIndex("0");
		setValueIndex("0");
		setView("Table");
		chartVersion.current++;
	}, []);

	React.useEffect(() => {
		return () => {
			if (chart?.url) URL.revokeObjectURL(chart.url);
		};
	}, [chart]);

	const parsed = React.useMemo(
		() => Papa.parse<string[]>(raw, { delimiter: DELIMITERS[delimiter], skipEmptyLines: "greedy" }),
		[raw, delimiter],
	);

	const columns = React.useMemo(() => parsed.data[0] || [], [parsed]);
	const allRows = React.useMemo(() => parsed.data.slice(1), [parsed]);

	React.useEffect(() => {
		if (!columns.length) return;
		setLabelIndex((prev) => (Number(prev) < columns.length ? prev : "0"));
		setValueIndex((prev) => (Number(prev) < columns.length ? prev : String(columns.length - 1)));
	}, [columns]);

	const visible = React.useMemo(() => {
		const term = query.toLowerCase();
		const rows = term
			? allRows.filter((row) => row.some((cell) => cell.toLowerCase().includes(term)))
			: [...allRows];
		if (sortKey) {
			rows.sort(
				(a, b) =>
					sortKey.direction *
					(a[sortKey.index] || "").localeCompare(b[sortKey.index] || "", undefined, { numeric: true }),
			);
		}
		return rows;
	}, [allRows, query, sortKey]);

	const issues = parsed.errors.filter((issue) => issue.code !== "UndetectableDelimiter");
	const active = Boolean(columns.length && !issues.length);
	const maxPage = Math.max(0, Math.ceil(visible.length / ROWS_PER_PAGE) - 1);
	const currentPage = Math.min(page, maxPage);
	const viewed = visible.slice(currentPage * ROWS_PER_PAGE, (currentPage + 1) * ROWS_PER_PAGE);

	const metrics = React.useMemo(
		() =>
			columns.map((key, index) => {
				const values = allRows.map((row) => row[index] ?? "").filter((val) => val.trim());
				const nums = values.map(Number).filter(Number.isFinite);
				return {
					key,
					empty: allRows.length - values.length,
					unique: new Set(values).size,
					mean:
						nums.length && nums.length === values.length
							? nums.reduce((a, b) => a + b, 0) / nums.length
							: null,
				};
			}),
		[columns, allRows],
	);

	const handleFiles = React.useCallback(
		(incoming: File[]) => {
			const selected = incoming[0];
			if (!selected) return;
			selected
				.text()
				.then((text) => {
					setDelimiter("Auto");
					setLoadedFile({ name: selected.name, size: selected.size });
					loadCsv(text);
				})
				.catch((err) => {
					setError(err instanceof Error ? err.message : String(err));
				});
		},
		[loadCsv],
	);

	const handleExport = (format: "CSV" | "JSON") => {
		if (!active) return;
		if (format === "CSV") {
			downloadBlobOrText("table.csv", Papa.unparse([columns, ...visible], { escapeFormulae: true }), "text/csv");
			return;
		}
		const names = new Set<string>();
		const unique = columns.map((header, i) => {
			const base = header || `Column ${i + 1}`;
			let name = base;
			let n = 2;
			while (names.has(name)) name = `${base} (${n++})`;
			names.add(name);
			return name;
		});
		const records = visible.map((row) =>
			Object.fromEntries(unique.map((key, i) => [key, row[i] ?? ""])),
		);
		downloadBlobOrText("table.json", JSON.stringify(records, null, 2), "application/json");
	};

	const handleClean = () => {
		if (!active) return;
		loadCsv(cleanTable(columns, allRows, parsed.meta.delimiter));
	};

	const handlePlot = async () => {
		if (!active) return;
		const version = ++chartVersion.current;
		setError("");
		setIsDrawing(true);
		try {
			const labelCol = columns[Number(labelIndex)] ?? columns[0] ?? "";
			const valueCol = columns[Number(valueIndex)] ?? columns[columns.length - 1] ?? "";
			const csv = Papa.unparse([columns, ...visible]);
			const { data } = await import("@/lib/engines/data.js");
			const result = await data["csv-chart"].run({ files: [], input: csv, kind: "Bar", label: labelCol, value: valueCol });
			if (chartVersion.current !== version) return;
			const blob = result.find((item: { name: string; blob?: Blob }) => item.name === "chart.png")?.blob;
			if (!blob) throw new Error("Chart could not be generated.");
			setChart((prev) => {
				if (prev?.url) URL.revokeObjectURL(prev.url);
				return { blob, url: URL.createObjectURL(blob) };
			});
		} catch (err) {
			if (chartVersion.current !== version) return;
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			if (chartVersion.current === version) setIsDrawing(false);
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolDropzone
					title="Drop a CSV or TSV file here, or click to browse"
					subtitle="Supports comma, tab, semicolon, and pipe-delimited tables"
					accept=".csv,.tsv,text/csv,text/tab-separated-values,text/plain"
					className="p-5 md:p-6"
					onFiles={handleFiles}
				/>

				{loadedFile && (
					<ToolFileBar>
						<span className="truncate font-medium text-(--color-text-primary)">{loadedFile.name}</span>
						<span>{bytes(loadedFile.size)}</span>
					</ToolFileBar>
				)}

				<div className="flex flex-wrap items-center justify-between gap-3">
					<ToolModeTabs
						ariaLabel="CSV workspace view"
						value={view}
						onValueChange={(val) => setView(val as CsvView)}
						tabs={VIEW_TABS}
						className="w-full sm:w-auto"
					/>
					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => {
								setDelimiter("Auto");
								setLoadedFile(null);
								loadCsv(EXAMPLE_CSV);
							}}
						>
							<WandSparkles className="h-3.5 w-3.5" aria-hidden="true" />
							Sample
						</Button>
						<Button
							type="button"
							variant="default"
							size="sm"
							disabled={!active}
							onClick={() => handleExport("CSV")}
						>
							<ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
							Export CSV
						</Button>
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={!active}
							onClick={() => handleExport("JSON")}
						>
							<ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
							Export JSON
						</Button>
					</div>
				</div>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Table controls & summary" />
				<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
					<ToolField label="Delimiter" htmlFor="csv-delimiter">
						<Select
							value={delimiter}
							onValueChange={(val) => {
								setDelimiter(val as DelimiterKey);
								setSortKey(null);
								setChart((prev) => {
									if (prev?.url) URL.revokeObjectURL(prev.url);
									return null;
								});
							}}
						>
							<SelectTrigger id="csv-delimiter" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{(Object.keys(DELIMITERS) as DelimiterKey[]).map((option) => (
									<SelectItem key={option} value={option}>
										{option}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>

					<ToolField
						label="Filter rows"
						htmlFor="csv-filter"
						type="search"
						placeholder="Search any cell..."
						value={query}
						onChange={(event) => {
							setQuery(event.target.value);
							setPage(0);
						}}
					/>

					<Button
						type="button"
						variant="outline"
						disabled={!active}
						onClick={handleClean}
						className="w-full sm:w-auto"
					>
						<Eraser className="h-4 w-4" aria-hidden="true" />
						Trim &amp; dedupe
					</Button>
				</div>

				<div className={DS.kpiBar.container}>
					<div className={DS.kpiBar.item}>
						<span className={DS.kpiBar.label}>Total rows</span>
						<span className={DS.kpiBar.value}>{allRows.length.toLocaleString()}</span>
					</div>
					<div className={DS.kpiBar.item}>
						<span className={DS.kpiBar.label}>Columns</span>
						<span className={DS.kpiBar.value}>{columns.length.toLocaleString()}</span>
					</div>
					<div className={DS.kpiBar.item}>
						<span className={DS.kpiBar.label}>Matching</span>
						<span className={DS.kpiBar.value}>{visible.length.toLocaleString()}</span>
					</div>
					<div className={DS.kpiBar.item}>
						<span className={DS.kpiBar.label}>Status</span>
						<span className={DS.kpiBar.value}>{issues.length ? "Parse error" : active ? "Ready" : "Empty"}</span>
					</div>
				</div>

				{(error || issues.length > 0) && (
					<p role="alert" className="text-xs text-(--color-text-error)">
						{error || issues[0]?.message}
					</p>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle
					icon={
						view === "Chart" ? (
							<BarChart3 className="h-4 w-4" aria-hidden="true" />
						) : (
							<ScanSearch className="h-4 w-4" aria-hidden="true" />
						)
					}
					title={`${view} view`}
				/>

				{view === "Source" ? (
					<Textarea
						aria-label="CSV source"
						spellCheck={false}
						placeholder="Paste comma-separated or tab-separated data here."
						value={raw}
						onChange={(event) => {
							setRaw(event.target.value);
							setPage(0);
							setChart((prev) => {
								if (prev?.url) URL.revokeObjectURL(prev.url);
								return null;
							});
							chartVersion.current++;
						}}
						className="min-h-72 font-mono text-sm"
					/>
				) : !active ? (
					<div className="flex min-h-56 flex-col items-center justify-center gap-2 rounded-(--radius-container) border border-dashed border-(--color-border) bg-(--color-background-muted) p-6 text-center text-sm text-(--color-text-secondary)">
						<FileSpreadsheet className="h-7 w-7" aria-hidden="true" />
						<p>
							{issues.length
								? "Fix the source syntax to display the table."
								: "Open a CSV or TSV file, load a sample, or paste data in Source."}
						</p>
					</div>
				) : view === "Table" ? (
					<div className="space-y-4">
						<div className="overflow-x-auto rounded-(--radius-container) border border-(--color-border)">
							<table className="w-full border-collapse text-left text-xs">
								<thead className="bg-(--color-background-muted)">
									<tr>
										{columns.map((key, i) => (
											<th
												key={i}
												scope="col"
												aria-sort={
													sortKey?.index === i
														? sortKey.direction > 0
															? "ascending"
															: "descending"
														: "none"
												}
												className="border-b border-(--color-border) p-1"
											>
												<Button
													type="button"
													variant="ghost"
													size="sm"
													onClick={() => {
														setPage(0);
														setSortKey({
															index: i,
															direction: sortKey?.index === i ? (sortKey.direction === 1 ? -1 : 1) : 1,
														});
													}}
													className="h-auto w-full justify-start px-2 py-1.5 font-semibold"
												>
													{key || `Column ${i + 1}`}
													{sortKey?.index === i ? (sortKey.direction > 0 ? " ↑" : " ↓") : ""}
												</Button>
											</th>
										))}
									</tr>
								</thead>
								<tbody>
									{viewed.map((row, rowIdx) => (
										<tr key={rowIdx} className="border-b border-(--color-border) last:border-b-0">
											{columns.map((_, colIdx) => (
												<td key={colIdx} className="px-3 py-2 font-mono text-(--color-text-primary)">
													{row[colIdx] ?? ""}
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						</div>

						<div className="flex items-center justify-between gap-2 text-xs text-(--color-text-secondary)">
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={currentPage === 0}
								onClick={() => setPage(currentPage - 1)}
							>
								Previous
							</Button>
							<span>
								Page {currentPage + 1} of {maxPage + 1}
							</span>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={currentPage === maxPage}
								onClick={() => setPage(currentPage + 1)}
							>
								Next
							</Button>
						</div>
					</div>
				) : view === "Profile" ? (
					<div className="overflow-x-auto rounded-(--radius-container) border border-(--color-border)">
						<table className="w-full border-collapse text-left text-xs">
							<thead className="bg-(--color-background-muted)">
								<tr>
									<th scope="col" className="border-b border-(--color-border) px-3 py-2 font-semibold">
										Column
									</th>
									<th scope="col" className="border-b border-(--color-border) px-3 py-2 font-semibold">
										Missing
									</th>
									<th scope="col" className="border-b border-(--color-border) px-3 py-2 font-semibold">
										Distinct
									</th>
									<th scope="col" className="border-b border-(--color-border) px-3 py-2 font-semibold">
										Mean
									</th>
								</tr>
							</thead>
							<tbody>
								{metrics.map((metric, i) => (
									<tr key={i} className="border-b border-(--color-border) last:border-b-0">
										<td className="px-3 py-2 font-medium text-(--color-text-primary)">
											{metric.key || `Column ${i + 1}`}
										</td>
										<td className="px-3 py-2 font-mono">{metric.empty}</td>
										<td className="px-3 py-2 font-mono">{metric.unique}</td>
										<td className="px-3 py-2 font-mono">
											{metric.mean === null ? "—" : metric.mean.toLocaleString()}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : (
					<div className="space-y-4">
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
							<ToolField label="Labels" htmlFor="csv-chart-label">
								<Select value={labelIndex} onValueChange={setLabelIndex}>
									<SelectTrigger id="csv-chart-label" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{columns.map((name, i) => (
											<SelectItem key={i} value={String(i)}>
												{name || `Column ${i + 1}`}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>

							<ToolField label="Values" htmlFor="csv-chart-value">
								<Select value={valueIndex} onValueChange={setValueIndex}>
									<SelectTrigger id="csv-chart-value" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{columns.map((name, i) => (
											<SelectItem key={i} value={String(i)}>
												{name || `Column ${i + 1}`}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>

							<Button
								type="button"
								variant="default"
								disabled={isDrawing}
								onClick={() => void handlePlot()}
								className="w-full sm:w-auto"
							>
								<BarChart3 className="h-4 w-4" aria-hidden="true" />
								{isDrawing ? "Drawing..." : "Draw chart"}
							</Button>
						</div>

						{chart && (
							<ToolPreviewFrame className="space-y-3">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={chart.url}
									alt="Bar chart from CSV data"
									className="max-h-96 w-full rounded-(--radius-container) object-contain"
								/>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => downloadBlobOrText("chart.png", chart.blob, "image/png")}
								>
									<ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
									Download PNG
								</Button>
							</ToolPreviewFrame>
						)}
					</div>
				)}
			</ToolPanel>
		</ToolShell>
	);
}

export default CsvStudioWorkspace;
