"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { checkJson } from "@/lib/text/json-doc";
import { JsonInput } from "./JsonInput";

const SAMPLE = `{
  "order": 1042,
  "items": [
    { "sku": "A-7", "count": 2 },
    { "sku": "B-3", "count": 1, }
  ],
  "paid": True
  "note": "Leave at the door"
}`;

const several = (count: number, word: string) => `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;

/** The line of the problem with a caret under the exact place. */
function excerpt(source: string, offset: number): string {
	const start = source.lastIndexOf("\n", offset - 1) + 1;
	const end = source.indexOf("\n", offset);
	const line = source.slice(start, end < 0 ? undefined : end).replace(/\t/g, " ").replace(/\r$/, "");
	const column = offset - start;
	const from = Math.max(0, column - 40);
	const shown = line.slice(from, column + 40);
	return `${from > 0 ? "…" : ""}${shown}\n${" ".repeat(column - from + (from > 0 ? 1 : 0))}^`;
}

export default function JsonValidator() {
	const [source, setSource] = useState(SAMPLE);
	const field = useRef<HTMLTextAreaElement>(null);
	const settled = useDeferredValue(source);
	const result = useMemo(() => (settled.trim() ? checkJson(settled) : null), [settled]);

	const goTo = (offset: number, length: number) => {
		const element = field.current;
		if (!element) return;
		element.focus();
		element.setSelectionRange(offset, offset + Math.max(1, length));
		const line = source.slice(0, offset).split("\n").length;
		const height = Number.parseFloat(getComputedStyle(element).lineHeight) || 20;
		element.scrollTop = Math.max(0, (line - 4) * height);
	};

	return (
		<ToolShell>
			<JsonInput value={source} onChange={setSource} field={field} compact={source !== SAMPLE && source.trim() !== ""} />
			<ToolPanel>
				<ToolSectionTitle>Result</ToolSectionTitle>
				{!result ? (
					<p role="status" className="text-sm text-(--color-text-secondary)">Paste JSON or open a file.</p>
				) : result.valid ? (
					<p role="status" className="flex items-center gap-2 font-medium text-(--color-text-primary)">
						<CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" /> Valid JSON
					</p>
				) : (
					<p role="status" className="flex items-center gap-2 font-medium text-(--color-text-error)">
						<XCircle className="h-5 w-5 shrink-0" aria-hidden="true" /> Not valid: {several(result.problems.length, "problem")} found
					</p>
				)}
				{result && !result.valid && (
					<ol className="space-y-3">
						{result.problems.map((problem) => (
							<li key={problem.offset} className="space-y-1.5 border-t border-(--color-border) pt-3 first:border-t-0 first:pt-0">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<p className="min-w-0 flex-1 text-sm text-(--color-text-primary)">
										<strong>Line {problem.line}, column {problem.column}.</strong> {problem.message}
									</p>
									<Button type="button" size="sm" variant="outline" aria-label={`Show line ${problem.line} in the text`} onClick={() => goTo(problem.offset, problem.length)}>
										Show
									</Button>
								</div>
								<pre className="overflow-x-auto rounded-lg bg-(--color-background-muted) p-2 font-mono text-xs leading-relaxed">{excerpt(settled, problem.offset)}</pre>
							</li>
						))}
					</ol>
				)}
				{result && !result.valid && result.problems.length > 1 && (
					<p className="text-sm text-(--color-text-secondary)">Repair the first problem first. The ones after it are often only its consequences.</p>
				)}
				{result && result.duplicates.length > 0 && (
					<div className="space-y-2 text-sm">
						<p className="font-medium text-(--color-text-primary)">Repeated keys</p>
						<p className="text-(--color-text-secondary)">The grammar allows them, but most programs keep only the last value.</p>
						<ul className="space-y-1">
							{result.duplicates.slice(0, 50).map((item) => (
								<li key={item.offset} className="flex flex-wrap items-center gap-2">
									<code className="break-all">{item.path}</code> on line {item.line}
									<Button type="button" size="sm" variant="ghost" aria-label={`Show the key ${item.key} on line ${item.line}`} onClick={() => goTo(item.offset, item.key.length + 2)}>
										Show
									</Button>
								</li>
							))}
						</ul>
					</div>
				)}
				{result && result.rounded.length > 0 && (
					<div className="space-y-2 text-sm">
						<p className="font-medium text-(--color-text-primary)">Numbers that many programs round</p>
						<p className="text-(--color-text-secondary)">They are valid, but have more digits than an ordinary number type holds. Long IDs are safer as strings in quotes.</p>
						<ul className="space-y-1">
							{result.rounded.slice(0, 50).map((item) => (
								<li key={item.offset} className="flex flex-wrap items-center gap-2">
									<span>
										<code className="break-all">{item.text}</code> on line {item.line} is read as <code className="break-all">{item.read}</code>
									</span>
									<Button type="button" size="sm" variant="ghost" aria-label={`Show the number on line ${item.line}`} onClick={() => goTo(item.offset, item.text.length)}>
										Show
									</Button>
								</li>
							))}
						</ul>
					</div>
				)}
				{result?.valid && (
					<p className="text-sm text-(--color-text-secondary)">
						{several(result.objects, "object")}, {several(result.arrays, "array")}, {several(result.keys, "key")}, {several(result.values, "value")}, nested {result.depth} deep,{" "}
						{new Blob([settled]).size.toLocaleString("en-US")} bytes
					</p>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
