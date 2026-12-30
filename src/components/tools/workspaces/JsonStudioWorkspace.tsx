"use client";

import * as React from "react";
import { ArrowDownToLine, Check, Copy, FileJson, Minimize2, Sparkles, WandSparkles } from "lucide-react";
import {
	DS,
	ToolDropzone,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { APP_NAME, APP_SLUG } from "@/lib/engines/brand";
import { bytes } from "@/lib/engines/common.js";
import { inferSchema, sortJson } from "@/lib/engines/json-formats.js";
import { cellText, isBranch, isLosslessNumber, readJson, repeatedKeysNote, reprint, writeJson } from "@/lib/text/json-doc";

export { inferSchema, sortJson };

export interface JsonStudioWorkspaceProps {
	initialRaw?: string;
}

type StudioTab = "Raw" | "Tree" | "Table" | "Schema" | "YAML" | "CSV";
type IndentOption = "2" | "4" | "tab";

const SAMPLE_DOC = {
	project: APP_NAME,
	local: true,
	files: 3,
	tools: ["Images", "PDF", "Data"],
	items: [
		{ name: "Picture", format: "png" },
		{ name: "Document", format: "pdf" },
	],
};

const TABS: Array<{ value: StudioTab; label: string }> = [
	{ value: "Raw", label: "Raw" },
	{ value: "Tree", label: "Tree" },
	{ value: "Table", label: "Table" },
	{ value: "Schema", label: "Schema" },
	{ value: "YAML", label: "YAML" },
	{ value: "CSV", label: "CSV" },
];

const INDENT_TABS: Array<{ value: IndentOption; label: string }> = [
	{ value: "2", label: "2 spaces" },
	{ value: "4", label: "4 spaces" },
	{ value: "tab", label: "Tab" },
];

function asRows(value: unknown): Array<Record<string, unknown>> {
	if (Array.isArray(value)) {
		return value.map((entry) =>
			isBranch(entry) && !Array.isArray(entry)
				? (entry as Record<string, unknown>)
				: { value: entry },
		);
	}
	if (isBranch(value)) {
		return Object.entries(value as Record<string, unknown>).map(([key, entry]) => ({ key, value: entry }));
	}
	return [{ value }];
}


function parseJsonInput(raw: string, jsonl: boolean): unknown {
	if (!raw.trim()) throw new Error("Enter JSON.");
	if (!jsonl) return readJson(raw);
	return raw.split(/\r?\n/).flatMap((line, index) => {
		if (!line.trim()) return [];
		try {
			return [readJson(line)];
		} catch (error) {
			throw new Error(`Row ${index + 1} of the file. ${error instanceof Error ? error.message : String(error)}`);
		}
	});
}

/** Without sorting only the spacing changes, so every number and escape stays as it was typed. */
function formatJson(raw: string, value: unknown, indentation: string, ordered: boolean, jsonl: boolean): string {
	if (jsonl && Array.isArray(value)) {
		return ordered ? value.map((item) => writeJson(sortJson(item))).join("\n") : raw.split(/\r?\n/).filter((line) => line.trim()).map((line) => reprint(line, "")).join("\n");
	}
	return ordered ? writeJson(sortJson(value), indentation) : reprint(raw, indentation);
}

function TreeNode({ item, label, depth }: { item: unknown; label: string; depth: number }) {
	if (!isBranch(item)) {
		return (
			<div className="py-0.5 pl-3 font-mono text-xs text-(--color-text-primary)">
				<span className="text-(--color-text-secondary)">{label}:</span>{" "}
				<span className="break-all">{writeJson(item)}</span>
			</div>
		);
	}
	const entries = Object.entries(item as Record<string, unknown>);
	const kindLabel = Array.isArray(item) ? "array" : "object";
	if (depth >= 25) {
		return (
			<div className="py-0.5 pl-3 font-mono text-xs text-(--color-text-secondary)">
				{label}: {kindLabel} ({entries.length})
			</div>
		);
	}
	return (
		<details open={depth < 2} className="pl-3">
			<summary className="cursor-pointer select-none py-0.5 font-mono text-xs font-medium text-(--color-text-primary) hover:text-(--color-text-accent)">
				{label}: <span className="text-(--color-text-secondary)">{kindLabel} ({entries.length})</span>
			</summary>
			<div className="border-l border-(--color-border) pl-2">
				{entries.slice(0, 1000).map(([key, value]) => (
					<TreeNode key={key} item={value} label={key} depth={depth + 1} />
				))}
				{entries.length > 1000 && (
					<div className="py-1 pl-3 text-xs text-(--color-text-secondary)">Showing the first 1,000 entries.</div>
				)}
			</div>
		</details>
	);
}

export function JsonStudioWorkspace({ initialRaw = "" }: JsonStudioWorkspaceProps) {
	const [raw, setRaw] = React.useState(initialRaw);
	const [tab, setTab] = React.useState<StudioTab>("Raw");
	const [indent, setIndent] = React.useState<IndentOption>("2");
	const [ordered, setOrdered] = React.useState(false);
	const [jsonl, setJsonl] = React.useState(false);
	const [loadedFile, setLoadedFile] = React.useState<{ name: string; size: number } | null>(null);
	const [fileError, setFileError] = React.useState("");
	const [converted, setConverted] = React.useState("");
	const [copied, setCopied] = React.useState(false);

	const parsed = React.useMemo(() => {
		if (!raw.trim()) return { empty: true as const };
		try {
			return {
				value: parseJsonInput(raw, jsonl),
				repeated: jsonl ? "" : repeatedKeysNote(raw, "Beautify and Minify keep both. Sorting the keys and the other views keep only the last value, as most programs do."),
			};
		} catch (error) {
			return { error: error instanceof Error ? error.message : String(error) };
		}
	}, [raw, jsonl]);

	const ready = !("empty" in parsed) && !("error" in parsed);
	const parsedValue = ready ? parsed.value : undefined;
	const rows = React.useMemo(() => (ready ? asRows(parsedValue) : []), [ready, parsedValue]);
	const headers = React.useMemo(() => [...new Set(rows.flatMap((row) => Object.keys(row)))], [rows]);
	const spaces = indent === "tab" ? "\t" : " ".repeat(Number(indent));

	React.useEffect(() => {
		let active = true;
		setConverted("");
		if (ready && tab === "YAML") {
			// Quotes words such as no and 012, which older YAML programs would read as something else.
			import("@/lib/text/convert-data")
				.then(({ jsonToYaml }) => jsonToYaml(writeJson(parsedValue)))
				.then((yaml) => {
					if (active) setConverted(yaml);
				})
				.catch((error) => {
					if (active) setFileError(error instanceof Error ? error.message : String(error));
				});
		}
		if (ready && tab === "CSV") {
			import("papaparse")
				.then(({ default: Papa }) => {
					if (active) {
						setConverted(
							Papa.unparse({
								fields: headers,
								data: rows.map((row) => headers.map((key) => cellText(row[key]))),
							}),
						);
					}
				})
				.catch((error) => {
					if (active) setFileError(error instanceof Error ? error.message : String(error));
				});
		}
		return () => {
			active = false;
		};
	}, [tab, ready, parsedValue, rows, headers]);

	const previewText = React.useMemo(() => {
		if (!ready) return raw;
		if (tab === "YAML" || tab === "CSV") return converted;
		if (tab === "Schema") return JSON.stringify(inferSchema(parsedValue), null, 2);
		return raw;
	}, [ready, tab, converted, parsedValue, raw]);

	const lineCount = raw ? raw.split("\n").length : 0;
	const byteSize = React.useMemo(() => new Blob([raw]).size, [raw]);

	const handleFiles = React.useCallback((incoming: File[]) => {
		const selected = incoming[0];
		if (!selected) return;
		selected
			.text()
			.then((value) => {
				setRaw(value.replace(/^\ufeff/, ""));
				setTab("Raw");
				setJsonl(/\.(jsonl|ndjson)$/i.test(selected.name));
				setLoadedFile({ name: selected.name, size: selected.size });
				setFileError("");
			})
			.catch((error) => {
				setFileError(error instanceof Error ? error.message : String(error));
			});
	}, []);

	const handleBeautify = () => {
		if (!ready) return;
		setRaw(formatJson(raw, parsedValue, spaces, ordered, jsonl));
		setTab("Raw");
	};

	const handleMinify = () => {
		if (!ready) return;
		setRaw(formatJson(raw, parsedValue, "", ordered, jsonl));
		setTab("Raw");
	};

	const handleDownload = () => {
		if (!ready) return;
		const ext = tab === "YAML" ? "yaml" : tab === "CSV" ? "csv" : tab === "Raw" && jsonl ? "jsonl" : "json";
		const blob = new Blob([previewText], { type: ext === "json" ? "application/json" : "text/plain" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `${tab === "Schema" ? "schema" : `${APP_SLUG}-data`}.${ext}`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 30_000);
	};

	const handleCopy = async () => {
		if (!ready) return;
		try {
			await navigator.clipboard.writeText(previewText);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
		} catch {
			setFileError("Clipboard access is unavailable. Select the text to copy it.");
		}
	};

	const rootType = ready
		? Array.isArray(parsedValue)
			? "array"
			: parsedValue === null
				? "null"
				: isLosslessNumber(parsedValue)
					? "number"
					: typeof parsedValue
		: "—";

	return (
		<ToolShell>
			<ToolPanel>
				<ToolDropzone
					title="Drop a JSON or JSONL file here, or click to browse"
					subtitle="Supports .json, .jsonl, and .ndjson files"
					accept=".json,.jsonl,.ndjson,application/json,application/x-ndjson,text/plain"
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
						ariaLabel="JSON workspace view"
						value={tab}
						onValueChange={(val) => setTab(val as StudioTab)}
						tabs={TABS}
						className="w-full sm:w-auto"
					/>
					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => {
								setTab("Raw");
								setJsonl(false);
								setRaw(JSON.stringify(SAMPLE_DOC, null, 2));
								setLoadedFile(null);
								setFileError("");
							}}
						>
							<WandSparkles className="h-3.5 w-3.5" aria-hidden="true" />
							Sample
						</Button>
						<Button type="button" variant="outline" size="sm" disabled={!ready} onClick={handleCopy}>
							{copied ? (
								<Check className="h-3.5 w-3.5" aria-hidden="true" />
							) : (
								<Copy className="h-3.5 w-3.5" aria-hidden="true" />
							)}
							{copied ? "Copied" : "Copy"}
						</Button>
						<Button type="button" variant="default" size="sm" disabled={!ready} onClick={handleDownload}>
							<ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
							Export
						</Button>
					</div>
				</div>
			</ToolPanel>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title={`${tab} view`} />
						{tab === "Raw" ? (
							<Textarea
								aria-label="JSON input"
								spellCheck={false}
								placeholder="Paste JSON here, or drop a .json / .jsonl file above"
								value={raw}
								onChange={(event) => {
									setRaw(event.target.value);
									setFileError("");
								}}
								className="min-h-80 font-mono text-sm"
							/>
						) : !ready ? (
							<div className="flex min-h-72 flex-col items-center justify-center gap-2 rounded-(--radius-container) border border-dashed border-(--color-border) bg-(--color-background-muted) p-6 text-center text-sm text-(--color-text-secondary)">
								<FileJson className="h-7 w-7" aria-hidden="true" />
								<p>{"error" in parsed ? "Fix the JSON syntax to preview this view." : "Open or paste a JSON document."}</p>
							</div>
						) : tab === "Tree" ? (
							<div className="max-h-96 overflow-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4">
								<TreeNode item={parsedValue} label="root" depth={0} />
							</div>
						) : tab === "Table" ? (
							<div className="space-y-2">
								<div className="max-h-96 overflow-auto rounded-(--radius-container) border border-(--color-border)">
									<table className="w-full border-collapse text-left text-xs">
										<thead className="sticky top-0 bg-(--color-background-muted)">
											<tr>
												{headers.map((key) => (
													<th
														key={key}
														scope="col"
														className="border-b border-(--color-border) px-3 py-2 font-semibold text-(--color-text-primary)"
													>
														{key}
													</th>
												))}
											</tr>
										</thead>
										<tbody>
											{rows.slice(0, 1000).map((row, index) => (
												<tr key={index} className="border-b border-(--color-border) last:border-b-0">
													{headers.map((key) => (
														<td key={key} className="px-3 py-2 font-mono text-(--color-text-primary)">
															{cellText(row[key])}
														</td>
													))}
												</tr>
											))}
										</tbody>
									</table>
								</div>
								{rows.length > 1000 && (
									<p className="text-xs text-(--color-text-secondary)">Showing the first 1,000 rows.</p>
								)}
							</div>
						) : (
							<pre className="max-h-96 overflow-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4 font-mono text-xs leading-relaxed text-(--color-text-primary) whitespace-pre-wrap break-words">
								{previewText}
							</pre>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Document" />
						<div className={DS.kpiBar.container}>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Size</span>
								<span className={DS.kpiBar.value}>{raw ? bytes(byteSize) : "0 B"}</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Lines</span>
								<span className={DS.kpiBar.value}>{lineCount.toLocaleString()}</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Root</span>
								<span className={DS.kpiBar.value}>{rootType}</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Status</span>
								<span className={DS.kpiBar.value}>
									{ready ? "Valid" : "error" in parsed ? "Invalid" : "Empty"}
								</span>
							</div>
						</div>

						{ready && parsed.repeated && (
							<p role="status" className="text-xs text-(--color-text-primary) break-words">{parsed.repeated}</p>
						)}
						{(fileError || "error" in parsed) && (
							<p role="alert" className="text-xs text-(--color-text-error) break-words">
								{fileError || ("error" in parsed ? `Invalid JSON: ${parsed.error}` : "")}
							</p>
						)}
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle title="Formatting" />
						<div className="space-y-4">
							<div className="space-y-1.5">
								<Label>Indentation</Label>
								<ToolModeTabs
									ariaLabel="Indentation size"
									value={indent}
									onValueChange={(val) => setIndent(val as IndentOption)}
									tabs={INDENT_TABS}
								/>
							</div>

							<div className="flex items-center justify-between gap-3 rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-3.5 py-2.5">
								<Label htmlFor="json-sort-keys" className="cursor-pointer text-xs">
									Sort keys alphabetically
								</Label>
								<Switch id="json-sort-keys" checked={ordered} onCheckedChange={setOrdered} />
							</div>

							<div className="flex items-center justify-between gap-3 rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-3.5 py-2.5">
								<Label htmlFor="json-lines-mode" className="cursor-pointer text-xs">
									JSON Lines (one value per line)
								</Label>
								<Switch id="json-lines-mode" checked={jsonl} onCheckedChange={setJsonl} />
							</div>

							<div className="flex flex-wrap gap-2 pt-1">
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={!ready}
									onClick={handleBeautify}
									className="flex-1"
								>
									<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
									Beautify
								</Button>
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={!ready}
									onClick={handleMinify}
									className="flex-1"
								>
									<Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
									Minify
								</Button>
							</div>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

export default JsonStudioWorkspace;
