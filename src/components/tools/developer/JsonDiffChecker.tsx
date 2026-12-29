"use client";

import { ArrowLeftRight, Trash2 } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { CopyButton, ErrorNote, ResultHeader, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { diffJson, diffReport, type JsonChange } from "@/lib/text/json-diff";
import { reprint } from "@/lib/text/json-doc";

const SAMPLE_A = `{
  "version": "2.4.0",
  "limits": { "users": 5, "storage": 50 },
  "plans": [
    { "id": "basic", "price": 4 },
    { "id": "team", "price": 12 }
  ]
}`;
const SAMPLE_B = `{
  "version": "2.5.0",
  "limits": { "storage": 50.0, "users": 8 },
  "plans": [
    { "id": "team", "price": 14 },
    { "id": "basic", "price": 4 }
  ],
  "beta": true
}`;

const SHOWN = 500;
const WORDS: Record<JsonChange["kind"], string> = { added: "Added", removed: "Removed", changed: "Changed" };
const clip = (text = "") => (text.length > 300 ? `${text.slice(0, 300)}…` : text);

export default function JsonDiffChecker() {
	const [left, setLeft] = useState(SAMPLE_A);
	const [right, setRight] = useState(SAMPLE_B);
	const [matchBy, setMatchBy] = useState("");
	const [ignoreOrder, setIgnoreOrder] = useState(false);
	const [a, b] = [useDeferredValue(left), useDeferredValue(right)];

	const { changes, error } = useMemo((): { changes: JsonChange[]; error: string } => {
		if (!a.trim() || !b.trim()) return { changes: [], error: "" };
		try {
			return { changes: diffJson(a, b, { matchBy: matchBy.trim(), ignoreOrder }), error: "" };
		} catch (problem) {
			return { changes: [], error: problem instanceof RangeError ? "The JSON is nested too deeply." : problem instanceof Error ? problem.message : String(problem) };
		}
	}, [a, b, matchBy, ignoreOrder]);

	const count = (kind: JsonChange["kind"]) => changes.filter((change) => change.kind === kind).length;
	const ready = a.trim() !== "" && b.trim() !== "" && !error;
	const tidy = () => {
		setLeft(reprint(left, "  "));
		setRight(reprint(right, "  "));
	};
	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 md:grid-cols-2">
					<ToolField label="First JSON" fieldId="json-diff-left">
						<Textarea id="json-diff-left" value={left} onChange={(event) => setLeft(event.target.value)} spellCheck={false} className="min-h-64 font-mono text-sm" placeholder="The older version" />
					</ToolField>
					<ToolField label="Second JSON" fieldId="json-diff-right">
						<Textarea id="json-diff-right" value={right} onChange={(event) => setRight(event.target.value)} spellCheck={false} className="min-h-64 font-mono text-sm" placeholder="The newer version" />
					</ToolField>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" variant="outline" onClick={() => { setLeft(right); setRight(left); }}>
						<ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Swap sides
					</Button>
					<Button type="button" size="sm" variant="outline" disabled={!ready} onClick={tidy}>
						Indent both
					</Button>
					<Button type="button" size="sm" variant="ghost" disabled={!left && !right} onClick={() => { setLeft(""); setRight(""); }}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear both
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>Lists</ToolSectionTitle>
				<ToolField label="Match list items by the field" fieldId="json-diff-match" hint="For lists of objects, for example id. Empty compares by position.">
					<Input id="json-diff-match" value={matchBy} onChange={(event) => setMatchBy(event.target.value)} spellCheck={false} placeholder="id" className="sm:max-w-72" />
				</ToolField>
				<SwitchRow id="json-diff-order" label="Ignore the order of list items" checked={ignoreOrder} onChange={setIgnoreOrder} />
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="Differences">
					<CopyButton text={diffReport(changes)} label="Copy list" />
				</ResultHeader>
				{error && <ErrorNote>{error}</ErrorNote>}
				{ready && (
					<p role="status" className="text-sm font-medium text-(--color-text-primary)">
						{changes.length === 0 ? "Both hold the same data." : `${count("changed").toLocaleString("en-US")} changed, ${count("added").toLocaleString("en-US")} added, ${count("removed").toLocaleString("en-US")} removed.`}
					</p>
				)}
				{changes.length > 0 && (
					<ul className="divide-y divide-(--color-border)">
						{changes.slice(0, SHOWN).map((change) => (
							<li key={`${change.kind}${change.path}`} className="space-y-1 py-3 font-mono text-sm">
								<p className="break-all text-(--color-text-primary)">
									<span className="mr-2 inline-block w-20 font-sans text-xs font-semibold text-(--color-text-secondary)">{WORDS[change.kind]}</span>
									{change.path}
								</p>
								{change.before !== undefined && <p className="break-all text-(--color-text-error)">- {clip(change.before)}</p>}
								{change.after !== undefined && <p className="break-all text-(--color-text-success)">+ {clip(change.after)}</p>}
							</li>
						))}
					</ul>
				)}
				{changes.length > SHOWN && <p className="text-sm text-(--color-text-secondary)">The first {SHOWN} are shown. Copy list has all {changes.length.toLocaleString("en-US")}.</p>}
			</ToolPanel>
		</ToolShell>
	);
}
