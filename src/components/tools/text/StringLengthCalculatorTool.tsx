"use client";

import { Trash2 } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { CopyButton } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { countWords } from "@/lib/text/count";
import { countLengths } from "@/lib/text/platform-length";

const SAMPLE = "Café नमस्ते 👨‍👩‍👧";
const number = (value: number) => value.toLocaleString("en-US");

export default function StringLengthCalculatorTool() {
	const [text, setText] = useState(SAMPLE);
	const [limit, setLimit] = useState("");
	const settled = useDeferredValue(text);

	const rows = useMemo(() => {
		const counts = countLengths(settled);
		const utf16Bytes = counts.utf16 * 2;
		return {
			first: counts.visible,
			main: [
				{ name: "Characters", value: counts.visible, note: "What a reader counts: an emoji or a letter with its accent is one" },
				{ name: "Without spaces", value: counts.visibleNoSpaces, note: "Spaces, tabs and line breaks left out" },
				{ name: "Words", value: countWords(settled), note: "" },
				{ name: "Lines", value: counts.lines, note: "" },
			],
			code: [
				{ name: "UTF-16 units", value: counts.utf16, note: "length in JavaScript, Java and C#, maxlength in HTML" },
				{ name: "Code points", value: counts.codePoints, note: "len() in Python 3, CHAR_LENGTH in MySQL, length() in PostgreSQL" },
				{ name: "UTF-8 bytes", value: counts.utf8, note: "File size, LENGTH() in MySQL, len() in Go, strlen in C and PHP" },
				{ name: "UTF-16 bytes", value: utf16Bytes, note: "Storage in an nvarchar column of SQL Server, without its 2 extra bytes" },
			],
		};
	}, [settled]);
	const max = Math.floor(Number(limit));
	const left = limit.trim() && max >= 0 && Number.isFinite(max) ? max - rows.first : null;
	const report = [...rows.main, ...rows.code].map((row) => `${row.name}: ${row.value}`).join("\n");

	const table = (title: string, list: typeof rows.main) => (
		<ToolPanel>
			<ToolSectionTitle>{title}</ToolSectionTitle>
			<dl className="divide-y divide-(--color-border)">
				{list.map((row) => (
					<div key={row.name} className="flex items-baseline justify-between gap-4 py-2">
						<dt className="min-w-0 text-sm text-(--color-text-primary)">
							{row.name}
							{row.note && <span className="mt-0.5 block text-xs text-(--color-text-secondary)">{row.note}</span>}
						</dt>
						<dd className="shrink-0 text-lg font-semibold tabular-nums text-(--color-text-primary)">{number(row.value)}</dd>
					</div>
				))}
			</dl>
		</ToolPanel>
	);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="String to measure" fieldId="length-text">
					<Textarea id="length-text" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} className="min-h-32" placeholder="Type or paste a string" />
				</ToolField>
				<div className="grid items-end gap-4 sm:grid-cols-2">
					<ToolField label="Limit to check against" fieldId="length-limit" hint="Optional, in characters">
						<Input id="length-limit" type="number" inputMode="numeric" min={0} value={limit} onChange={(event) => setLimit(event.target.value)} placeholder="160" />
					</ToolField>
					<p role="status" className="text-sm text-(--color-text-primary)">
						{left === null ? "" : left >= 0 ? `Fits. ${number(left)} ${left === 1 ? "character" : "characters"} left.` : `Too long by ${number(-left)} ${left === -1 ? "character" : "characters"}.`}
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<CopyButton text={report} label="Copy counts" />
					<Button type="button" size="sm" variant="ghost" onClick={() => setText("")} disabled={!text}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
			</ToolPanel>
			{table("For readers", rows.main)}
			{table("For programs and databases", rows.code)}
		</ToolShell>
	);
}
