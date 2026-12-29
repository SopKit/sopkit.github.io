"use client";

import { useEffect, useMemo, useState } from "react";
import { ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { compareTables } from "@/lib/csv/operations";
import { columnLabels, withHeader } from "@/lib/csv/table";
import { count, CsvInputPanel, Pick, SaveTable, TablePreview, Toggle, useCsvInput } from "./parts";

const OLD = `sku,item,price,stock
0017,Desk lamp,24.50,12
0018,Bookend,9.00,40
0019,Wall clock,31.00,5`;
const NEW = `item,sku,stock,price
Desk lamp,0017,12,26.00
Bookend,0018,38,9
Coat hook,0020,15,6.75`;

const CHANGE_LABELS = ["Key", "Column", "Before", "After", "Row in new file"];

export default function CsvCompare() {
	const before = useCsvInput(OLD, "before");
	const after = useCsvInput(NEW, "after");
	const [oldKey, setOldKey] = useState("0");
	const [newKey, setNewKey] = useState("1");
	const [ignoreCase, setIgnoreCase] = useState(false);
	const [ignoreSpaces, setIgnoreSpaces] = useState(true);
	const [numbersByValue, setNumbersByValue] = useState(true);
	const [view, setView] = useState("changes");

	const oldLabels = useMemo(() => (before.table ? columnLabels(before.table) : []), [before.table]);
	const newLabels = useMemo(() => (after.table ? columnLabels(after.table) : []), [after.table]);
	useEffect(() => setOldKey("0"), [before.shape]);
	const a = Number(oldKey) < oldLabels.length ? Number(oldKey) : 0;
	const keyName = oldLabels[a] ?? "";
	// The key usually has the same name in both files.
	useEffect(() => {
		const same = newLabels.findIndex((label) => label.toLowerCase() === keyName.toLowerCase());
		setNewKey(String(Math.max(0, same)));
	}, [keyName, newLabels]);
	const b = Number(newKey) < newLabels.length ? Number(newKey) : 0;

	const result = useMemo(
		() => (before.table && after.table ? compareTables(before.table, after.table, { oldKey: a, newKey: b, ignoreCase, ignoreSpaces, numbersByValue }) : null),
		[before.table, after.table, a, b, ignoreCase, ignoreSpaces, numbersByValue],
	);
	const changes = useMemo(() => result?.changes.map((c) => [c.key, c.column, c.before, c.after, String(c.newRow)]) ?? [], [result]);
	const views = {
		changes: { caption: "Changed cells", labels: CHANGE_LABELS, rows: () => changes, all: () => [CHANGE_LABELS, ...changes], style: after.table, name: "changes", empty: "No cell changed in the rows that are in both files." },
		added: { caption: "Rows only in the new file", labels: newLabels, rows: () => result.added.map((i) => after.table.rows[i]), all: () => withHeader(after.table, result.added.map((i) => after.table.rows[i])), style: after.table, name: "added", empty: "Every key of the new file is also in the old one." },
		removed: { caption: "Rows only in the old file", labels: oldLabels, rows: () => result.removed.map((i) => before.table.rows[i]), all: () => withHeader(before.table, result.removed.map((i) => before.table.rows[i])), style: before.table, name: "removed", empty: "Every key of the old file is still there." },
	};
	const current = views[view as keyof typeof views] ?? views.changes;
	const number = (n: number) => n.toLocaleString("en-US");

	return (
		<ToolShell>
			<CsvInputPanel input={before} title="Old file" id="compare-old" />
			<CsvInputPanel input={after} title="New file" id="compare-new" paste={false} />
			{before.table && after.table && (
				<ToolPanel>
					<ToolSectionTitle title="Match rows by" />
					<div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
						<Pick id="compare-old-key" label="Key column in the old file" value={String(a)} onChange={setOldKey} options={oldLabels.map((label, i) => [String(i), label])} />
						<Pick id="compare-new-key" label="Key column in the new file" value={String(b)} onChange={setNewKey} options={newLabels.map((label, i) => [String(i), label])} />
						<Toggle id="compare-numbers" label="Treat 9 and 9.00 as equal" checked={numbersByValue} onChange={setNumbersByValue} />
						<Toggle id="compare-spaces" label="Ignore extra spaces" checked={ignoreSpaces} onChange={setIgnoreSpaces} />
						<Toggle id="compare-case" label="Ignore upper and lower case" checked={ignoreCase} onChange={setIgnoreCase} />
					</div>
				</ToolPanel>
			)}
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Differences" />
					<div aria-live="polite" className="space-y-1.5 text-sm text-(--color-text-primary)">
						<p>
							<strong>{count(result.changedRows, "changed row")}</strong> ({count(result.changes.length, "cell")}), {number(result.added.length)} added, {number(result.removed.length)} removed, {number(result.unchanged)} unchanged.
						</p>
						{result.onlyInOld.length > 0 && <p>Only in the old file, so not compared: {result.onlyInOld.join(", ")}.</p>}
						{result.onlyInNew.length > 0 && <p>Only in the new file, so not compared: {result.onlyInNew.join(", ")}.</p>}
						{result.repeatedKeys.length > 0 && (
							<p>
								{count(result.repeatedKeys.length, "key")} {result.repeatedKeys.length === 1 ? "occurs" : "occur"} more than once ({result.repeatedKeys.slice(0, 3).join(", ")}{result.repeatedKeys.length > 3 ? ", …" : ""}). Those rows are paired in file order, so check them, or choose a column whose values are unique.
							</p>
						)}
						{result.emptyKeys > 0 && <p>{count(result.emptyKeys, "row")} {result.emptyKeys === 1 ? "has" : "have"} an empty key and {result.emptyKeys === 1 ? "is" : "are"} paired in file order.</p>}
					</div>
					<ToolModeTabs
						ariaLabel="Differences to show"
						value={view}
						onChange={setView}
						tabs={[
							{ value: "changes", label: `Changed (${number(result.changes.length)})` },
							{ value: "added", label: `Added (${number(result.added.length)})` },
							{ value: "removed", label: `Removed (${number(result.removed.length)})` },
						]}
					/>
					<TablePreview caption={current.caption} labels={current.labels} rows={current.rows()} empty={current.empty} />
					<SaveTable key={view} rows={current.all} style={current.style} name={`${after.name}-${current.name}`} disabled={current.rows().length === 0} />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
