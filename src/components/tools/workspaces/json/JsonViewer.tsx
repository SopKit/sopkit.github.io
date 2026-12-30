"use client";

import { ChevronRight } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cellText, isBranch, pathText, readJson, repeatedKeysNote, writeJson } from "@/lib/text/json-doc";
import { JsonInput } from "./JsonInput";

const SAMPLE = `{
  "store": "Harbour Books",
  "open": true,
  "orders": [
    { "id": 9007199254740993, "total": 24.50, "items": ["Atlas", "Novel"] },
    { "id": 9007199254740994, "total": 12.00, "items": ["Diary"] }
  ],
  "address": { "city": "Oslo", "zip": "0150" }
}`;

const PAGE = 200;
type Path = (string | number)[];

interface Matches {
	/** Paths of matching nodes. */
	hits: Set<string>;
	/** Branches that contain a match, to be opened. */
	parents: Set<string>;
}

function search(root: unknown, wanted: string): Matches {
	const hits = new Set<string>();
	const parents = new Set<string>();
	const query = wanted.toLowerCase();
	const walk = (value: unknown, path: Path): boolean => {
		const key = path.length ? String(path[path.length - 1]) : "";
		let found = (typeof path[path.length - 1] === "string" && key.toLowerCase().includes(query)) || (!isBranch(value) && cellText(value).toLowerCase().includes(query));
		if (found) hits.add(pathText(path));
		if (isBranch(value) && hits.size < 2000) {
			for (const [name, child] of Object.entries(value)) {
				if (walk(child, [...path, Array.isArray(value) ? Number(name) : name])) {
					parents.add(pathText(path));
					found = true;
				}
			}
		}
		return found;
	};
	walk(root, []);
	return { hits, parents };
}

interface NodeProps {
	value: unknown;
	path: Path;
	openTo: number;
	matches: Matches | null;
	selected: string;
	onSelect: (path: Path, value: unknown) => void;
}

function Node({ value, path, openTo, matches, selected, onSelect }: NodeProps) {
	const id = pathText(path);
	const branch = isBranch(value);
	const wanted = path.length < openTo || Boolean(matches?.parents.has(id));
	const [open, setOpen] = useState(wanted);
	const [shown, setShown] = useState(PAGE);
	useEffect(() => setOpen(wanted), [wanted]);
	const name = path.length ? path[path.length - 1] : "root";
	const count = branch ? Object.keys(value).length : 0;
	const label = (
		<button
			type="button"
			onClick={() => onSelect(path, value)}
			aria-pressed={selected === id}
			className={`min-w-0 rounded-lg px-1 py-0.5 text-left font-mono text-sm break-all hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent) ${selected === id ? "bg-(--color-background-muted) font-semibold" : ""}`}
		>
			<span className={matches?.hits.has(id) ? "underline decoration-2 underline-offset-2" : ""}>{String(name)}</span>
			<span className="text-(--color-text-secondary)">
				{": "}
				{branch ? `${Array.isArray(value) ? "[" : "{"}${count.toLocaleString("en-US")} ${Array.isArray(value) ? (count === 1 ? "item" : "items") : count === 1 ? "key" : "keys"}${Array.isArray(value) ? "]" : "}"}` : ""}
			</span>
			{!branch && <span className="text-(--color-text-primary)">{writeJson(value)}</span>}
		</button>
	);
	if (!branch) return <li className="pl-7">{label}</li>;
	return (
		<li>
			<div className="flex items-start">
				<button type="button" disabled={count === 0} aria-expanded={open} aria-label={`${open ? "Close" : "Open"} ${String(name)}`} onClick={() => setOpen((current) => !current)} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent) disabled:opacity-40">
					<ChevronRight className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`} aria-hidden="true" />
				</button>
				{label}
			</div>
			{open && count > 0 && (
				<ul className="ml-3 border-l border-(--color-border) pl-1">
					{Object.entries(value).slice(0, shown).map(([key, child]) => (
						<Node key={key} value={child} path={[...path, Array.isArray(value) ? Number(key) : key]} openTo={openTo} matches={matches} selected={selected} onSelect={onSelect} />
					))}
					{count > shown && (
						<li className="py-1 pl-7">
							<Button type="button" size="sm" variant="outline" onClick={() => setShown((current) => current + PAGE)}>
								Show {Math.min(PAGE, count - shown)} more of {(count - shown).toLocaleString("en-US")}
							</Button>
						</li>
					)}
				</ul>
			)}
		</li>
	);
}

export default function JsonViewer() {
	const [source, setSource] = useState(SAMPLE);
	const [level, setLevel] = useState({ depth: 2, round: 0 });
	const [query, setQuery] = useState("");
	const [picked, setPicked] = useState<{ path: Path; value: unknown } | null>(null);
	const settled = useDeferredValue(source);
	const wanted = useDeferredValue(query.trim());

	const parsed = useMemo(() => {
		if (!settled.trim()) return null;
		try {
			return { value: readJson(settled), repeated: repeatedKeysNote(settled, "The tree shows only the last value of each, as most programs do.") };
		} catch (error) {
			return { error: error instanceof RangeError ? "The document is nested too deeply to show." : error instanceof Error ? error.message : String(error) };
		}
	}, [settled]);
	const root = parsed && "value" in parsed ? parsed : null;
	useEffect(() => setPicked(null), [parsed]);
	const matches = useMemo(() => (root && wanted ? search(root.value, wanted) : null), [root, wanted]);
	const open = (depth: number) => setLevel((current) => ({ depth, round: current.round + 1 }));

	return (
		<ToolShell>
			<JsonInput value={source} onChange={setSource} compact={source !== SAMPLE && source.trim() !== ""} />
			<ToolPanel>
				<ResultHeader title="Tree">
					<Button type="button" size="sm" variant="outline" disabled={!root} onClick={() => open(1)}>Close all</Button>
					<Button type="button" size="sm" variant="outline" disabled={!root} onClick={() => open(3)}>Open 3 levels</Button>
					<Button type="button" size="sm" variant="outline" disabled={!root || settled.length > 300_000} onClick={() => open(100)}>Open all</Button>
				</ResultHeader>
				<ToolField label="Find a key or value" fieldId="json-search">
					<Input id="json-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="total" autoComplete="off" />
				</ToolField>
				{matches && (
					<p role="status" className="text-sm text-(--color-text-secondary)">
						{matches.hits.size === 0 ? "Nothing found." : `${matches.hits.size >= 2000 ? "More than 2,000" : matches.hits.size.toLocaleString("en-US")} found and underlined.`}
					</p>
				)}
				{parsed && "error" in parsed && <ErrorNote>{parsed.error}</ErrorNote>}
				{root?.repeated && <p role="status" className="text-sm break-words text-(--color-text-primary)">{root.repeated}</p>}
				{!parsed && <p className="text-sm text-(--color-text-secondary)">Paste JSON or open a file to see its tree.</p>}
				{root && (
					<ul key={level.round} aria-label="JSON tree" className="max-h-[36rem] overflow-auto">
						<Node value={root.value} path={[]} openTo={level.depth} matches={matches} selected={picked ? pathText(picked.path) : ""} onSelect={(path, value) => setPicked({ path, value })} />
					</ul>
				)}
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="Selected value">
					<CopyButton text={picked ? pathText(picked.path) : ""} label="Copy path" />
					<CopyButton text={picked ? (typeof picked.value === "string" ? picked.value : writeJson(picked.value, 2)) : ""} label="Copy value" />
				</ResultHeader>
				{picked ? (
					<>
						<p className="font-mono text-sm break-all">{pathText(picked.path)}</p>
						<pre className="max-h-72 overflow-auto rounded-xl bg-(--color-background-muted) p-3 font-mono text-sm whitespace-pre-wrap break-words" tabIndex={0} aria-label="Selected value">{writeJson(picked.value, 2).slice(0, 100_000)}</pre>
					</>
				) : (
					<p className="text-sm text-(--color-text-secondary)">Press a key in the tree to see its path and its value.</p>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
