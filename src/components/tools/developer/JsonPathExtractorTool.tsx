"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ToolDropzone, ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { checkJson } from "@/lib/text/json-doc";
import { formatPath, jsonType, listPaths, parseJson, queryJsonPath, stringifyJson, type PathStyle } from "@/lib/dev/jsonpath";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SaveButton, SelectField, SwitchRow } from "./dev-ui";

type Mode = "query" | "paths";

const SAMPLE = `{
  "store": {
    "name": "Corner Books",
    "book": [
      { "title": "Dune", "price": 9.99, "tags": ["sci-fi"] },
      { "title": "Emma", "price": 7.5, "tags": ["classic", "romance"] },
      { "title": "Ulysses", "price": 14.2, "isbn-13": "978-0199535675" }
    ]
  }
}`;

const EXAMPLES = [
	{ path: "$.store.book[*].title", about: "every title" },
	{ path: "$..price", about: "every price at any depth" },
	{ path: "$.store.book[-1]", about: "the last book" },
	{ path: "$.store.book[?@.price < 10].title", about: "books under 10" },
	{ path: "$.store.book[*]['isbn-13']", about: "a key with a hyphen" },
];

const SHOWN = 200;
const STYLES: { value: PathStyle; label: string }[] = [
	{ value: "dot", label: "$.store.book[0]" },
	{ value: "normalized", label: "$['store']['book'][0]" },
	{ value: "pointer", label: "/store/book/0 (JSON Pointer)" },
];

const short = (value: unknown) => {
	const text = stringifyJson(value) ?? "";
	return text.length > 160 ? `${text.slice(0, 160)}…` : text;
};
const csvCell = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
const scalar = (value: unknown) => (typeof value === "string" ? value : stringifyJson(value));

function jsonError(source: string) {
	const first = checkJson(source).problems[0];
	return first ? `This is not valid JSON. Line ${first.line}, column ${first.column}: ${first.message}` : "This is not valid JSON.";
}

export default function JsonPathExtractorTool() {
	const [mode, setMode] = useState<Mode>("query");
	const [json, setJson] = useState(SAMPLE);
	const [expression, setExpression] = useState(EXAMPLES[0].path);
	const [style, setStyle] = useState<PathStyle>("dot");
	const [leavesOnly, setLeavesOnly] = useState(true);
	const [collapse, setCollapse] = useState(true);
	const [find, setFind] = useState("");
	const [fileError, setFileError] = useState("");
	const deferredJson = useDeferredValue(json);

	const parsed = useMemo(() => {
		if (!deferredJson.trim()) return null;
		try {
			return { ...parseJson(deferredJson), error: "" };
		} catch {
			return { data: undefined, roundedIntegers: false, error: jsonError(deferredJson) };
		}
	}, [deferredJson]);

	const query = useMemo(() => {
		if (mode !== "query" || !parsed || parsed.error || !expression.trim()) return null;
		try {
			return { ...queryJsonPath(parsed.data, expression.trim(), { lenient: true }), error: "" };
		} catch (error) {
			return { nodes: [], notes: [], truncated: false, error: (error as Error).message };
		}
	}, [mode, parsed, expression]);

	const listed = useMemo(
		() => (mode === "paths" && parsed && !parsed.error ? listPaths(parsed.data, { style, leavesOnly, collapseIndexes: collapse }) : null),
		[mode, parsed, style, leavesOnly, collapse],
	);
	const rows = useMemo(() => {
		const needle = find.trim().toLowerCase();
		return (listed?.rows ?? []).filter((row) => !needle || row.path.toLowerCase().includes(needle) || (short(row.value) ?? "").toLowerCase().includes(needle));
	}, [listed, find]);

	const openFile = async ([file]: File[]) => {
		if (!file) return;
		if (file.size > 20 * 1024 * 1024) {
			setFileError(`${file.name} is larger than 20 MB, which is more than this page can search smoothly.`);
			return;
		}
		setFileError("");
		setJson(await file.text());
	};

	const results = query && !query.error ? query.nodes : [];
	const values = useMemo(() => (results.length ? stringifyJson(results.map((node) => node.value), 2) : ""), [results]);
	const plural = (count: number, one: string, many = `${one}s`) => `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to do with the JSON"
				value={mode}
				onChange={(value) => setMode(value as Mode)}
				tabs={[
					{ value: "query", label: "Run a JSONPath" },
					{ value: "paths", label: "List all paths" },
				]}
			/>

			<ToolPanel>
				<ToolField label="JSON" hint={json === SAMPLE ? "This is sample data. Paste your own over it." : undefined}>
					<Textarea value={json} onChange={(event) => setJson(event.target.value)} rows={11} spellCheck={false} className="min-h-56 font-mono text-sm" />
				</ToolField>
				{parsed?.error && <ErrorNote>{parsed.error}</ErrorNote>}
				{mode === "query" && (
					<>
						<ToolField label="JSONPath expression" error={query?.error || undefined}>
							<Input value={expression} onChange={(event) => setExpression(event.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" className="font-mono" />
						</ToolField>
						{json === SAMPLE && (
							<div className="space-y-2">
								<p className="text-sm text-(--color-text-secondary)">Try one on the sample:</p>
								<div className="flex flex-wrap gap-2">
									{EXAMPLES.map(({ path, about }) => (
										<Button key={path} type="button" size="sm" variant={path === expression ? "secondary" : "outline"} aria-pressed={path === expression} aria-label={`${path}, ${about}`} onClick={() => setExpression(path)} className="max-w-full font-mono text-xs">
											{path}
										</Button>
									))}
								</div>
							</div>
						)}
					</>
				)}
				{mode === "paths" && (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<SwitchRow id="jsonpath-leaves" label="End values only" hint="Leave out objects and arrays that hold other values" checked={leavesOnly} onChange={setLeavesOnly} />
						<SwitchRow id="jsonpath-collapse" label="Merge array items" hint="One [*] path instead of [0], [1], [2]…" checked={collapse} onChange={setCollapse} />
						<ToolField label="Filter the list" value={find} onChange={(event) => setFind(event.target.value)} placeholder="Part of a key or value" />
					</div>
				)}
				<SelectField<PathStyle> label="How to write paths" value={style} onChange={setStyle} options={STYLES} />
				<ToolDropzone enablePaste={false} title="Or open a .json file" subtitle="Up to 20 MB, read on your device" accept=".json,.geojson,.har,.ipynb,application/json" onFiles={openFile} className="p-4 md:p-5" />
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
			</ToolPanel>

			<ToolPanel>
				{!parsed ? (
					<p className="text-sm text-(--color-text-secondary)">Paste JSON above to search it.</p>
				) : mode === "query" ? (
					<>
						<ResultHeader title={<span aria-live="polite">{query?.error ? "No result" : results.length ? plural(results.length, "match", "matches") : "No matches"}</span>}>
							<CopyButton text={values} label="Copy values" ariaLabel="Copy values as a JSON array" />
							<CopyButton text={results.map((node) => scalar(node.value)).join("\n")} label="Copy as lines" ariaLabel="Copy values one per line" />
							<CopyButton text={results.map((node) => formatPath(node.path, style)).join("\n")} label="Copy paths" />
							<SaveButton content={values} name="jsonpath-result.json" type="application/json" disabled={!values} />
						</ResultHeader>
						{!results.length && !query?.error && !parsed.error && (
							<p className="text-sm text-(--color-text-secondary)">The expression is valid, but nothing in this JSON has that path. Names are case-sensitive. The other tab lists every path that exists.</p>
						)}
						{results.length > 0 && (
							<PathTable
								caption="Matches"
								rows={results.slice(0, SHOWN).map((node) => ({ path: formatPath(node.path, style) || "(whole document)", type: jsonType(node.value), value: node.value }))}
							/>
						)}
						{results.length > SHOWN && <NoteList notes={[`Showing the first ${SHOWN}. Copy and Download use all ${results.length.toLocaleString("en-US")}.`]} />}
						<NoteList notes={query?.notes ?? []} />
						{query?.truncated && <ErrorNote>The search stopped after 200,000 values, so more may match. Use a more specific path.</ErrorNote>}
					</>
				) : (
					<>
						<ResultHeader title={<span aria-live="polite">{plural(rows.length, "path")}</span>}>
							<CopyButton text={rows.map((row) => row.path).join("\n")} label="Copy paths" />
							<SaveButton content={`path,type,places,first_value\r\n${rows.map((row) => [row.path, row.type, String(row.count), scalar(row.value) ?? ""].map(csvCell).join(",")).join("\r\n")}\r\n`} name="json-paths.csv" type="text/csv" label="Download CSV" disabled={!rows.length} />
						</ResultHeader>
						{rows.length > 0 && (
							<PathTable
								caption="Paths"
								rows={rows.slice(0, SHOWN).map((row) => ({ ...row, path: row.path || "(whole document)" }))}
								onPick={
									style === "pointer"
										? undefined
										: (path) => {
												setExpression(path);
												setMode("query");
											}
								}
							/>
						)}
						{rows.length > SHOWN && <NoteList notes={[`Showing the first ${SHOWN}. Copy and Download use all ${rows.length.toLocaleString("en-US")}.`]} />}
						{!rows.length && !parsed.error && <p className="text-sm text-(--color-text-secondary)">No path contains “{find}”.</p>}
						{listed?.truncated && <ErrorNote>The list stopped after 200,000 values, so the end of the document is missing.</ErrorNote>}
					</>
				)}
				{parsed?.roundedIntegers && <NoteList notes={["This browser rounds whole numbers above 9,007,199,254,740,991, so very long IDs may show wrong last digits."]} />}
			</ToolPanel>
		</ToolShell>
	);
}

interface PathTableProps {
	caption: string;
	rows: { path: string; type: string; value: unknown; count?: number }[];
	onPick?: (path: string) => void;
}

function PathTable({ caption, rows, onPick }: PathTableProps) {
	return (
		<div className="max-h-[28rem] overflow-auto rounded-(--radius-container) border border-(--color-border)" tabIndex={0} role="region" aria-label={caption}>
			<table className="w-full text-left text-sm">
				<thead className="sticky top-0 bg-(--color-background-muted) text-xs text-(--color-text-secondary)">
					<tr>
						<th scope="col" className="px-3 py-2 font-medium">Path</th>
						<th scope="col" className="px-3 py-2 font-medium">Value</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((row, i) => (
						<tr key={`${row.path}-${i}`} className="border-t border-(--color-border) align-top">
							<td className="px-3 py-2 font-mono text-xs break-all">
								{onPick ? (
									<button type="button" onClick={() => onPick(row.path)} title="Run this path" className="min-h-6 cursor-pointer text-left text-(--color-text-accent) underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-(--color-accent)">
										{row.path}
									</button>
								) : (
									row.path
								)}
								<span className="block text-(--color-text-secondary)">
									{row.type}
									{row.count && row.count > 1 ? `, ${row.count.toLocaleString("en-US")} places` : ""}
								</span>
							</td>
							<td className="px-3 py-2 font-mono text-xs break-all">{short(row.value)}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
