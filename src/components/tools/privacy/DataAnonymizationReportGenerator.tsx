"use client";

import { useMemo, useState } from "react";
import { FileLock2, Plus } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { anonymisationRecord, TREATMENTS, type FieldRow } from "@/lib/privacy/anonymisation";
import { TextOutput } from "./parts";

type Row = FieldRow & { id: number };
const START: Row[] = [
	{ id: 1, field: "Name", treatment: "removed" },
	{ id: 2, field: "Email", treatment: "pseudonymised" },
	{ id: 3, field: "Date of birth", treatment: "generalised" },
];

export default function DataAnonymizationReportGenerator() {
	const [dataset, setDataset] = useState("");
	const [owner, setOwner] = useState("");
	const [purpose, setPurpose] = useState("");
	const [date, setDate] = useState("");
	const [rows, setRows] = useState<Row[]>(START);
	const [next, setNext] = useState(4);
	const text = useMemo(() => anonymisationRecord({ dataset, owner, date, purpose, rows }), [dataset, owner, date, purpose, rows]);
	const change = (id: number, part: Partial<FieldRow>) => setRows((old) => old.map((r) => (r.id === id ? { ...r, ...part } : r)));

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<FileLock2 className="h-4 w-4" aria-hidden="true" />} title="Data set" subtitle="A form for your own notes. It cannot see your data and cannot confirm that it is anonymous." />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Data set" value={dataset} onChange={(e) => setDataset(e.target.value)} placeholder="Orders 2026" autoComplete="off" />
					<ToolField label="Responsible" value={owner} onChange={(e) => setOwner(e.target.value)} autoComplete="off" />
					<ToolField label="What the new version is for" value={purpose} onChange={(e) => setPurpose(e.target.value)} autoComplete="off" />
					<ToolField label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Fields" />
				<ul className="list-none space-y-4 p-0">
					{rows.map((r, i) => (
						<li key={r.id} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
							<ToolField label={`Field ${i + 1}`} value={r.field} onChange={(e) => change(r.id, { field: e.target.value })} autoComplete="off" />
							<Choice id={`treatment-${r.id}`} label="Treatment" value={r.treatment} onChange={(v) => change(r.id, { treatment: v })} options={TREATMENTS.map((t) => ({ value: t.value, label: t.label }))} />
							<Button type="button" variant="ghost" className="min-h-11" onClick={() => setRows((old) => old.filter((x) => x.id !== r.id))} aria-label={`Remove field ${i + 1}: ${r.field || "empty"}`}>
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
						setRows((old) => [...old, { id: next, field: "", treatment: "removed" }]);
						setNext(next + 1);
					}}
				>
					<Plus className="h-4 w-4" aria-hidden="true" />
					Add a field
				</Button>
			</ToolPanel>
			<ToolPanel>
				<TextOutput label="Record" text={text} fileName="anonymisation-record.txt" what="the record" />
			</ToolPanel>
		</ToolShell>
	);
}
