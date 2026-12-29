"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { defaultRows, openItems, REGIONS, retentionPolicy, type Region, type RetentionRow } from "@/lib/privacy/retention";
import { TextOutput } from "./parts";

type Row = RetentionRow & { id: number };
const number = (rows: RetentionRow[], from: number): Row[] => rows.map((r, i) => ({ ...r, id: from + i }));

export default function DataRetentionPolicyGenerator() {
	const [company, setCompany] = useState("");
	const [owner, setOwner] = useState("");
	const [date, setDate] = useState("");
	const [region, setRegion] = useState<Region>("in");
	const [health, setHealth] = useState(false);
	const [rows, setRows] = useState<Row[]>(() => number(defaultRows("in", false), 1));
	const [next, setNext] = useState(1000);

	const reset = (r: Region, h: boolean) => {
		setRegion(r);
		setHealth(h);
		setRows(number(defaultRows(r, h), next));
		setNext(next + 100);
	};
	const change = (id: number, part: Partial<RetentionRow>) => setRows((old) => old.map((r) => (r.id === id ? { ...r, ...part } : r)));
	const text = useMemo(() => retentionPolicy({ company, owner, date, region, rows }), [company, owner, date, region, rows]);
	const open = openItems(text);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<CalendarClock className="h-4 w-4" aria-hidden="true" />} title="Your organisation" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Name" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Example Shop Pvt Ltd" autoComplete="off" />
					<ToolField label="Person responsible" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Asha Menon, operations" autoComplete="off" />
					<Choice id="retention-region" label="Country" value={region} onChange={(v) => reset(v, health)} options={REGIONS.map((r) => ({ value: r.value, label: r.label }))} hint="A change loads the rows for that country and replaces your edits." />
					<ToolField label="In force from" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
				</div>
				<SwitchRow id="retention-health" label="We hold patient records" checked={health} onChange={(v) => reset(region, v)} />
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Schedule" subtitle="Rows that name a law or authority give a legal minimum. Periods in square brackets are suggestions for you to decide." />
				<ul className="list-none space-y-4 p-0">
					{rows.map((r, i) => (
						<li key={r.id} className="rounded-(--radius-container) border border-(--color-border) p-3">
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
								<ToolField label={`Data ${i + 1}`} value={r.data} onChange={(e) => change(r.id, { data: e.target.value })} autoComplete="off" />
								<ToolField label="Kept for" value={r.period} onChange={(e) => change(r.id, { period: e.target.value })} autoComplete="off" />
								<ToolField label="Reason" value={r.reason} onChange={(e) => change(r.id, { reason: e.target.value })} autoComplete="off" />
							</div>
							<Button type="button" variant="ghost" size="sm" className="mt-2 min-h-9" onClick={() => setRows((old) => old.filter((x) => x.id !== r.id))} aria-label={`Remove row ${i + 1}: ${r.data || "empty"}`}>
								<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
								Remove
							</Button>
						</li>
					))}
				</ul>
				<Button
					type="button"
					variant="outline"
					className="min-h-11"
					onClick={() => {
						setRows((old) => [...old, { id: next, data: "", period: "", reason: "" }]);
						setNext(next + 1);
					}}
				>
					<Plus className="h-4 w-4" aria-hidden="true" />
					Add a row
				</Button>
			</ToolPanel>
			<ToolPanel>
				<p role="status" className="text-sm font-medium">
					{open.length === 0 ? "No open places." : `${open.length} ${open.length === 1 ? "place" : "places"} for you to fill in: ${open.join(", ")}`}
				</p>
				<TextOutput label="Policy draft" text={text} fileName="data-retention-policy.txt" what="the policy" />
				<p className="text-xs text-(--color-text-secondary)">A draft and not legal advice. Your sector, state or contracts can require other periods. Have somebody who knows your law read it.</p>
			</ToolPanel>
		</ToolShell>
	);
}
