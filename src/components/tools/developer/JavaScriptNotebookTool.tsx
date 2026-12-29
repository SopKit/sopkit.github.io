"use client";

import { ChevronDown, ChevronUp, Play, Plus, Square, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CopyButton, ErrorNote, SaveButton, SELECT_CLASS, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { fromHash, prepareCell, readNotebook, sessionPage, toHash, writeNotebook } from "@/lib/dev/notebook";
import { cn } from "@/lib/utils";

const STORE = "sopkit-notebook";

const SAMPLE = [
	`// Names declared in one cell can be used in the next ones.
const orders = [
  { city: "Pune", total: 420 },
  { city: "Delhi", total: 1250 },
  { city: "Pune", total: 980 },
];
console.table(orders);`,
	`const byCity = Object.groupBy(orders, (order) => order.city);
const sums = {};
for (const city in byCity) {
  sums[city] = byCity[city].reduce((sum, order) => sum + order.total, 0);
}
sums // the value of the last line is shown`,
	`const wait = (ms) => new Promise((done) => setTimeout(done, ms));
console.log("Waiting half a second");
await wait(500);
new Date().toISOString()`,
];

const EXAMPLES: { name: string; code: string }[] = [
	{ name: "Count words in a text", code: 'const text = "the cat and the dog and the bird";\nconst counts = {};\nfor (const word of text.match(/\\p{L}+/gu)) counts[word] = (counts[word] ?? 0) + 1;\nObject.entries(counts).sort((a, b) => b[1] - a[1])' },
	{ name: "Days between two dates", code: 'const from = Date.UTC(2026, 0, 1);\nconst to = Date.UTC(2026, 11, 25);\n(to - from) / 86_400_000' },
	{ name: "Measure how long code takes", code: 'console.time("sort");\nconst numbers = Array.from({ length: 200_000 }, () => Math.random());\nnumbers.sort((a, b) => a - b);\nconsole.timeEnd("sort");' },
	{ name: "Read an ISO date with a pattern", code: 'const pattern = /^(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})$/;\n({ ...pattern.exec("2026-08-15").groups })' },
	{ name: "Hash a text with SHA-256", code: 'const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("hello"));\n[...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("")' },
];

type Line = { kind: "log" | "info" | "warn" | "error" | "result" | "table"; text: string; columns?: string[]; rows?: string[][] };
type State = "idle" | "waiting" | "running";

interface Cell {
	id: string;
	code: string;
	lines: Line[];
	state: State;
	/** Number of the run, as in Jupyter. */
	run: number | null;
	time: number | null;
}

type Message = Omit<Line, "kind"> & { cell: string; ok?: boolean; time?: number; kind: Line["kind"] | "ready" | "done" | "clear" | "late" };

const blank = (id: string, code: string): Cell => ({ id, code, lines: [], state: "idle", run: null, time: null });

const LINE_STYLE: Record<Line["kind"], string> = {
	log: "",
	info: "",
	table: "",
	warn: "text-amber-700 dark:text-amber-400",
	error: "text-(--color-text-error)",
	result: "font-semibold",
};

function OutputLine({ line }: { line: Line }) {
	if (line.kind === "table" && line.columns && line.rows)
		return (
			<div className="overflow-x-auto">
				<table className="min-w-48 border-collapse text-left">
					<thead>
						<tr>
							{line.columns.map((column, index) => (
								<th key={index} scope="col" className="border-b border-(--color-border-emphasized) px-3 py-1 font-semibold">
									{column || <span className="sr-only">Row</span>}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{line.rows.map((row, index) => (
							<tr key={index}>
								{row.map((value, column) => (
									<td key={column} className="border-b border-(--color-border) px-3 py-1">
										{value}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
				{line.text}
			</div>
		);
	const mark = line.kind === "result" ? "Result: " : line.kind === "error" ? "Error: " : line.kind === "warn" ? "Warning: " : "";
	return (
		<pre className={cn("whitespace-pre-wrap break-words font-mono", LINE_STYLE[line.kind])}>
			{mark && <span className="sr-only">{mark}</span>}
			{line.kind === "result" && <span aria-hidden="true">= </span>}
			{line.text}
		</pre>
	);
}

export default function JavaScriptNotebookTool() {
	const [cells, setCells] = useState<Cell[]>(() => SAMPLE.map((code, index) => blank(`s${index}`, code)));
	const [session, setSession] = useState(0);
	const [allowWeb, setAllowWeb] = useState(false);
	const [notice, setNotice] = useState("");
	const [problem, setProblem] = useState("");
	const [link, setLink] = useState("");
	const [fromLink, setFromLink] = useState(false);
	const [removed, setRemoved] = useState<{ cell: Cell; at: number } | null>(null);
	const [loaded, setLoaded] = useState(false);

	const frame = useRef<HTMLIFrameElement>(null);
	const latest = useRef(cells);
	latest.current = cells;
	const queue = useRef<string[]>([]);
	const busy = useRef<string | null>(null);
	const ready = useRef(false);
	const runs = useRef(0);
	const made = useRef(0);
	const buffer = useRef(new Map<string, Line[]>());
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	const change = useCallback((id: string, part: Partial<Cell>) => setCells((current) => current.map((cell) => (cell.id === id ? { ...cell, ...part } : cell))), []);

	const flush = useCallback(() => {
		clearTimeout(timer.current);
		timer.current = undefined;
		if (buffer.current.size === 0) return;
		const waiting = buffer.current;
		buffer.current = new Map();
		setCells((current) => current.map((cell) => (waiting.has(cell.id) ? { ...cell, lines: [...cell.lines, ...(waiting.get(cell.id) ?? [])] } : cell)));
	}, []);

	const pump = useCallback(async () => {
		if (busy.current || !ready.current) return;
		const id = queue.current.shift();
		const cell = latest.current.find((entry) => entry.id === id);
		if (!id || !cell) {
			if (queue.current.length > 0) void pump();
			return;
		}
		busy.current = id;
		runs.current += 1;
		const run = runs.current;
		const label = `notebook-cell-${run}`;
		change(id, { state: "running", lines: [], run, time: null });
		try {
			const source = await prepareCell(cell.code, label);
			if (busy.current === id && runs.current === run) frame.current?.contentWindow?.postMessage({ cell: id, label, source }, "*");
		} catch (error) {
			if (runs.current !== run) return;
			busy.current = null;
			for (const other of queue.current.splice(0)) change(other, { state: "idle" });
			change(id, { state: "idle", lines: [{ kind: "error", text: error instanceof Error ? `${error.name}: ${error.message}` : String(error) }] });
		}
	}, [change]);

	useEffect(() => {
		const listen = (event: MessageEvent<Message>) => {
			if (!frame.current || event.source !== frame.current.contentWindow || typeof event.data !== "object") return;
			const { kind, cell, ok, time, ...line } = event.data;
			if (kind === "ready") {
				ready.current = true;
				void pump();
			} else if (kind === "done") {
				if (cell !== busy.current) return;
				flush();
				busy.current = null;
				change(cell, { state: "idle", time: time ?? null });
				if (ok) void pump();
				else for (const other of queue.current.splice(0)) change(other, { state: "idle" });
			} else if (kind === "clear") {
				buffer.current.delete(cell);
				change(cell, { lines: [] });
			} else {
				const target = kind === "late" ? (busy.current ?? latest.current[latest.current.length - 1]?.id ?? "") : cell;
				buffer.current.set(target, [...(buffer.current.get(target) ?? []), { kind: kind === "late" ? "error" : kind, ...line, text: String(line.text) }]);
				timer.current ??= setTimeout(flush, 40);
			}
		};
		window.addEventListener("message", listen);
		return () => {
			window.removeEventListener("message", listen);
			clearTimeout(timer.current);
		};
	}, [change, flush, pump]);

	const restart = () => {
		queue.current = [];
		busy.current = null;
		ready.current = false;
		buffer.current.clear();
		runs.current += 1;
		setSession((value) => value + 1);
	};

	const run = (ids: string[], fresh = false) => {
		setNotice("");
		if (fresh || session === 0) {
			restart();
			runs.current = 0;
		}
		queue.current.push(...ids.filter((id) => !queue.current.includes(id)));
		setCells((current) => current.map((cell) => (ids.includes(cell.id) && cell.state === "idle" ? { ...cell, state: "waiting" } : fresh ? { ...cell, state: ids.includes(cell.id) ? "waiting" : "idle", lines: [], run: null, time: null } : cell)));
		void pump();
	};

	const stop = () => {
		restart();
		setCells((current) => current.map((cell) => ({ ...cell, state: "idle" })));
		setNotice("Stopped. The variables are gone, so run the earlier cells again.");
	};

	const newId = () => {
		made.current += 1;
		return `n${made.current}`;
	};

	const replaceAll = useCallback((codes: string[]) => {
		queue.current = [];
		busy.current = null;
		ready.current = false;
		buffer.current.clear();
		setSession(0);
		setCells(codes.map((code) => blank(newId(), code)));
	}, []);

	useEffect(() => {
		const shared = fromHash(window.location.hash);
		if (shared) {
			replaceAll(shared);
			setFromLink(true);
		} else {
			try {
				const saved = localStorage.getItem(STORE);
				if (saved) replaceAll(readNotebook(saved));
			} catch {
				// Storage is blocked or holds something else: the sample stays.
			}
		}
		setLoaded(true);
	}, [replaceAll]);

	const text = writeNotebook(cells.map((cell) => cell.code));
	useEffect(() => {
		if (!loaded || fromLink) return;
		const saving = setTimeout(() => {
			try {
				localStorage.setItem(STORE, text);
			} catch {
				// Private windows may refuse to store.
			}
		}, 400);
		return () => clearTimeout(saving);
	}, [text, loaded, fromLink]);

	const addAfter = (index: number, code = "") => {
		const cell = blank(newId(), code);
		setCells((current) => [...current.slice(0, index + 1), cell, ...current.slice(index + 1)]);
		setTimeout(() => document.getElementById(`cell-${cell.id}`)?.focus(), 0);
	};

	const move = (index: number, by: 1 | -1) =>
		setCells((current) => {
			const next = [...current];
			[next[index], next[index + by]] = [next[index + by], next[index]];
			return next;
		});

	const open = async ([file]: File[]) => {
		if (!file) return;
		setProblem("");
		try {
			replaceAll(readNotebook(await file.text()));
			setNotice(`${file.name} is open. Nothing has run yet.`);
		} catch (error) {
			setProblem(error instanceof Error ? error.message : String(error));
		}
	};

	const active = cells.some((cell) => cell.state !== "idle");

	return (
		<ToolShell>
			<ToolPanel>
				<div className="flex flex-wrap items-center gap-2">
					{active ? (
						<Button type="button" size="sm" onClick={stop}>
							<Square className="h-3.5 w-3.5" aria-hidden="true" />
							Stop
						</Button>
					) : (
						<Button type="button" size="sm" onClick={() => run(cells.map((cell) => cell.id), true)}>
							<Play className="h-3.5 w-3.5" aria-hidden="true" />
							Run all
						</Button>
					)}
					<Button
						type="button"
						size="sm"
						variant="outline"
						onClick={() => {
							replaceAll([""]);
							setNotice("New notebook.");
						}}
					>
						New
					</Button>
					<SaveButton content={writeNotebook(cells.map((cell) => cell.code), 2)} name="notebook.json" type="application/json" label="Download notebook" />
					<SaveButton content={cells.map((cell) => cell.code).join("\n\n")} name="notebook.js" type="text/javascript" label="Download .js" />
					<Button type="button" size="sm" variant="outline" onClick={() => setLink(`${window.location.origin}${window.location.pathname}#${toHash(cells.map((cell) => cell.code))}`)}>
						Make a link
					</Button>
				</div>
				{link && (
					<div className="space-y-2">
						<div className="text-sm text-(--color-text-secondary)">The link holds the code itself ({link.length.toLocaleString("en-US")} characters). Results are not in it.</div>
						<div className="flex items-center gap-2">
							<input readOnly aria-label="Link to this notebook" value={link} onFocus={(event) => event.target.select()} className={SELECT_CLASS} />
							<CopyButton text={link} label="Copy link" />
						</div>
					</div>
				)}
				<SwitchRow
					id="notebook-web"
					label="Let the code use the internet"
					hint="Off: fetch and imports from other sites are blocked. Changing this clears the variables."
					checked={allowWeb}
					onChange={(value) => {
						setAllowWeb(value);
						if (session > 0) {
							restart();
							setCells((current) => current.map((cell) => ({ ...cell, state: "idle" })));
						}
					}}
				/>
				<div className="text-xs text-(--color-text-secondary)">Shift+Enter runs a cell and goes to the next one. Ctrl+Enter or ⌘+Enter runs it and stays.</div>
				{fromLink && (
					<div role="note" className="flex flex-wrap items-center justify-between gap-2 rounded-(--radius-container) border border-(--color-border-emphasized) px-4 py-3 text-sm text-(--color-text-primary)">
						<span>This notebook came with the link. Read the code before you run it. Your own saved notebook is unchanged.</span>
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={() => {
								setFromLink(false);
								window.history.replaceState(null, "", window.location.pathname);
							}}
						>
							Keep this one instead
						</Button>
					</div>
				)}
				<div role="status" className="text-sm text-(--color-text-secondary)">
					{notice}
				</div>
			</ToolPanel>

			<ol className="space-y-4" aria-label="Cells">
				{cells.map((cell, index) => (
					<li key={cell.id}>
						<ToolPanel>
							<div className="flex flex-wrap items-center justify-between gap-2">
								<label htmlFor={`cell-${cell.id}`} className="text-sm font-medium text-(--color-text-primary)">
									Cell {index + 1}
									<span className="ml-2 font-normal text-(--color-text-secondary)">
										{cell.state === "running" ? "running" : cell.state === "waiting" ? "waiting" : cell.run ? `run [${cell.run}]${cell.time === null ? "" : `, ${cell.time < 10 ? cell.time.toFixed(1) : Math.round(cell.time)} ms`}` : "not run"}
									</span>
								</label>
								<div className="flex items-center gap-1">
									<Button type="button" size="sm" variant="outline" disabled={cell.state !== "idle"} onClick={() => run([cell.id])} aria-label={`Run cell ${index + 1}`}>
										<Play className="h-3.5 w-3.5" aria-hidden="true" />
										Run
									</Button>
									<Button type="button" size="sm" variant="ghost" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move cell ${index + 1} up`}>
										<ChevronUp className="h-4 w-4" aria-hidden="true" />
									</Button>
									<Button type="button" size="sm" variant="ghost" disabled={index === cells.length - 1} onClick={() => move(index, 1)} aria-label={`Move cell ${index + 1} down`}>
										<ChevronDown className="h-4 w-4" aria-hidden="true" />
									</Button>
									<Button
										type="button"
										size="sm"
										variant="ghost"
										disabled={cells.length === 1 || cell.state !== "idle"}
										aria-label={`Delete cell ${index + 1}`}
										onClick={() => {
											setRemoved({ cell, at: index });
											setCells((current) => current.filter((entry) => entry.id !== cell.id));
										}}
									>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
									</Button>
								</div>
							</div>
							<Textarea
								id={`cell-${cell.id}`}
								value={cell.code}
								rows={Math.min(24, Math.max(3, cell.code.split("\n").length))}
								spellCheck={false}
								autoCapitalize="off"
								className="font-mono text-sm"
								onChange={(event) => change(cell.id, { code: event.target.value })}
								onKeyDown={(event) => {
									if (event.key !== "Enter" || !(event.shiftKey || event.ctrlKey || event.metaKey)) return;
									event.preventDefault();
									if (cell.state === "idle") run([cell.id]);
									if (!event.shiftKey) return;
									const next = cells[index + 1];
									if (next) document.getElementById(`cell-${next.id}`)?.focus();
									else addAfter(index);
								}}
							/>
							{cell.lines.length > 0 && (
								<div className="max-h-96 space-y-1 overflow-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3 text-sm text-(--color-text-primary)" role="log" aria-label={`Output of cell ${index + 1}`} tabIndex={0}>
									{cell.lines.map((line, position) => (
										<OutputLine key={position} line={line} />
									))}
								</div>
							)}
						</ToolPanel>
					</li>
				))}
			</ol>

			<ToolPanel>
				<div className="flex flex-wrap items-center gap-2">
					<Button type="button" size="sm" variant="outline" onClick={() => addAfter(cells.length - 1)}>
						<Plus className="h-3.5 w-3.5" aria-hidden="true" />
						Add a cell
					</Button>
					<select
						aria-label="Add an example cell"
						value=""
						className={cn(SELECT_CLASS, "sm:w-64")}
						onChange={(event) => {
							const example = EXAMPLES[Number(event.target.value)];
							if (example) addAfter(cells.length - 1, example.code);
						}}
					>
						<option value="">Add an example…</option>
						{EXAMPLES.map((example, index) => (
							<option key={example.name} value={index}>
								{example.name}
							</option>
						))}
					</select>
					{removed && (
						<Button
							type="button"
							size="sm"
							variant="ghost"
							onClick={() => {
								setCells((current) => [...current.slice(0, removed.at), removed.cell, ...current.slice(removed.at)]);
								setRemoved(null);
							}}
						>
							Bring back the deleted cell
						</Button>
					)}
				</div>
				<ToolSectionTitle>Open a notebook</ToolSectionTitle>
				<ToolDropzone title="Drop a notebook file here, or click to choose" subtitle=".json from this page or .ipynb from Jupyter" accept=".json,.ipynb,application/json" className="p-5" onFiles={(files) => void open(files)} />
				{problem && <ErrorNote>{problem}</ErrorNote>}
			</ToolPanel>

			{session > 0 && <iframe key={session} ref={frame} title="Code runner" sandbox="allow-scripts" srcDoc={sessionPage(allowWeb)} className="hidden" tabIndex={-1} aria-hidden="true" />}
		</ToolShell>
	);
}
