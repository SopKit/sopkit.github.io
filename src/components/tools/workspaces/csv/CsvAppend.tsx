"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { ToolDropzone, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { appendTables } from "@/lib/csv/operations";
import { type CsvTable, type Source, columnLabels, readCsv } from "@/lib/csv/table";
import { count, openCsvFile, Problem, SaveTable, stemOf, TablePreview, TableSummary, Toggle } from "./parts";

const JANUARY = `date,customer,amount
2026-01-05,Asha Rao,450.00
2026-01-19,Ben Ito,120.00`;
const FEBRUARY = `customer,date,discount,amount
Carla Diaz,2026-02-02,5%,310.00
Ben Ito,2026-02-16,,95.50`;

interface Item {
	id: number;
	name: string;
	/** Pasted tables keep their text; files keep the decoded source. */
	text: string | null;
	source: Source | null;
}

type Parsed = { table: CsvTable; problem: "" } | { table: null; problem: string };

export default function CsvAppend() {
	const [items, setItems] = useState<Item[]>([
		{ id: 1, name: "january", text: JANUARY, source: null },
		{ id: 2, name: "february", text: FEBRUARY, source: null },
	]);
	const [example, setExample] = useState(true);
	const [withSource, setWithSource] = useState(false);
	const [problem, setProblem] = useState("");
	const nextId = useRef(3);
	const alive = useRef(true);
	useEffect(() => {
		alive.current = true;
		return () => {
			alive.current = false;
		};
	}, []);

	const deferred = useDeferredValue(items);
	// Editing one table must not read the others again.
	const cache = useRef(new Map<Source | string, Parsed>());
	const parsed = useMemo(() => {
		const next = new Map<Source | string, Parsed>();
		const list = deferred.map((item) => {
			const from = item.source ?? item.text ?? "";
			let entry = next.get(from) ?? cache.current.get(from);
			if (!entry) {
				try {
					entry = { table: readCsv(from), problem: "" };
				} catch (error) {
					entry = { table: null, problem: error instanceof Error ? error.message : "This table could not be read." };
				}
			}
			next.set(from, entry);
			return { item, ...entry };
		});
		cache.current = next;
		return list;
	}, [deferred]);

	const ready = useMemo(() => parsed.flatMap(({ item, table }) => (table ? [{ name: item.name, table }] : [])), [parsed]);
	const result = useMemo(() => (ready.length > 0 ? appendTables(ready, withSource ? "source file" : "") : null), [ready, withSource]);

	const edit = (id: number, text: string) => {
		setExample(false);
		setItems((list) => list.map((item) => (item.id === id ? { ...item, text } : item)));
	};
	const move = (at: number, by: number) =>
		setItems((list) => {
			const next = [...list];
			[next[at], next[at + by]] = [next[at + by], next[at]];
			return next;
		});
	const add = async (files: File[]) => {
		setProblem("");
		const opened: Item[] = [];
		const failed: string[] = [];
		for (const file of files) {
			try {
				opened.push({ id: nextId.current++, name: stemOf(file.name), text: null, source: await openCsvFile(file) });
			} catch (error) {
				failed.push(`${file.name}: ${error instanceof Error ? error.message : "could not be read."}`);
			}
		}
		if (!alive.current) return;
		if (failed.length > 0) setProblem(failed.join(" "));
		if (opened.length === 0) return;
		// The example makes way for the first files.
		setItems((list) => (example ? opened : [...list, ...opened]));
		setExample(false);
	};

	const total = ready.reduce((sum, { table }) => sum + table.rows.length, 0);
	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Tables to stack" subtitle="The first table sets the order of the columns. Every table needs its column names in the first row." />
				<ToolDropzone title="Choose CSV files or drop them here" subtitle="Several at once is fine. CSV, TSV or TXT, up to 150 MB each" multiple accept=".csv,.tsv,.tab,.txt,text/csv,text/tab-separated-values,text/plain" onFiles={add} className="p-4 md:p-6" />
				{problem && <Problem>{problem}</Problem>}
				<ol className="space-y-4">
					{items.map((item, i) => {
						const state = parsed.find((p) => p.item.id === item.id);
						return (
							<li key={item.id} className="space-y-2 border-t border-(--color-border) pt-4">
								<div className="flex items-center justify-between gap-2">
									<Label htmlFor={item.text === null ? undefined : `append-${item.id}`} className="min-w-0 break-words">
										{i + 1}. {item.name}
									</Label>
									<div className="flex shrink-0 gap-1">
										<Button type="button" variant="ghost" size="icon" aria-label={`Move ${item.name} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp aria-hidden="true" className="h-4 w-4" /></Button>
										<Button type="button" variant="ghost" size="icon" aria-label={`Move ${item.name} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown aria-hidden="true" className="h-4 w-4" /></Button>
										<Button type="button" variant="ghost" size="icon" aria-label={`Remove ${item.name}`} onClick={() => { setExample(false); setItems((list) => list.filter((other) => other.id !== item.id)); }}><X aria-hidden="true" className="h-4 w-4" /></Button>
									</div>
								</div>
								{item.text !== null && <Textarea id={`append-${item.id}`} value={item.text} onChange={(event) => edit(item.id, event.target.value)} rows={4} spellCheck={false} className="font-mono text-sm" />}
								{state?.table ? <TableSummary table={state.table} /> : state && <Problem>{state.problem}</Problem>}
							</li>
						);
					})}
				</ol>
				<Button
					type="button"
					variant="outline"
					className="w-full sm:w-auto"
					onClick={() => {
						const id = nextId.current++;
						setExample(false);
						setItems((list) => [...list, { id, name: `pasted-${id}`, text: "", source: null }]);
					}}
				>
					<Plus aria-hidden="true" className="h-4 w-4" /> Add a pasted table
				</Button>
			</ToolPanel>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Combined table" />
					<Toggle id="append-source" label="Add a column with the file name" checked={withSource} onChange={setWithSource} />
					<div aria-live="polite" className="space-y-1.5 text-sm text-(--color-text-primary)">
						<p>
							<strong>{count(total, "row")}</strong> from {count(ready.length, "table")}, {count(result.header.length, "column")}.
						</p>
						{ready.map(({ name }, i) => result.missing[i].length > 0 && (
							// Two files may share a name.
							<p key={i}>{name} has no {result.missing[i].join(", ")}. Those cells are empty.</p>
						))}
						{ready.length < parsed.length && <p>{count(parsed.length - ready.length, "table")} above could not be read and {parsed.length - ready.length === 1 ? "is" : "are"} left out.</p>}
					</div>
					<TablePreview caption="Combined rows" labels={columnLabels(result)} rows={result.rows} empty="The tables have column names but no rows." />
					<SaveTable rows={() => [result.header, ...result.rows]} style={ready[0].table} name="combined" />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
