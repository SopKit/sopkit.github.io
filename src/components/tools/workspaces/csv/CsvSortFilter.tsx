"use client";

import { useEffect, useMemo, useState } from "react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { type Condition, type ValueType, detectType, filterRows, reader, sortRows } from "@/lib/csv/operations";
import { columnLabels, withHeader } from "@/lib/csv/table";
import { count, CsvInputPanel, Pick, SaveTable, TablePreview, useCsvInput } from "./parts";

const EXAMPLE = `sku,item,change,updated
00417,Bolt M8,-20,2026-03-04
00031,Washer,"1,200",2025-11-30
00102,Bolt M10,0.25,2026-01-15
00090,Nut M8,-5,2025-12-01
00215,Bolt M6,,2026-02-20
00008,Anchor,300,2026-03-01`;

const CONDITIONS: [Condition, string][] = [
	["contains", "contains"],
	["excludes", "does not contain"],
	["equals", "is equal to"],
	["differs", "is not equal to"],
	["starts", "starts with"],
	["above", "is more than / after"],
	["below", "is less than / before"],
	["empty", "is empty"],
	["filled", "is not empty"],
];

const TYPES: Record<ValueType, string> = {
	number: "numbers",
	"number-comma": "numbers with a decimal comma",
	"date-dmy": "dates, day before month",
	"date-mdy": "dates, month before day",
	text: "text",
};

export default function CsvSortFilter() {
	const input = useCsvInput(EXAMPLE, "stock");
	const { table } = input;
	const [filterColumn, setFilterColumn] = useState("1");
	const [condition, setCondition] = useState<Condition>("contains");
	const [wanted, setWanted] = useState("");
	const [sortColumn, setSortColumn] = useState("2");
	const [order, setOrder] = useState("up");
	const [type, setType] = useState("auto");
	const [dayFirst, setDayFirst] = useState(true);
	const [touched, setTouched] = useState("");
	useEffect(() => setDayFirst(!/^en(-us)?$/i.test(navigator.language || "")), []);
	// Another table has other columns: filter on its first column and leave the file order alone.
	useEffect(() => {
		setTouched((before) => {
			if (before && before !== input.shape) {
				setFilterColumn("0");
				setWanted("");
				setSortColumn("none");
				setType("auto");
			}
			return input.shape || before;
		});
	}, [input.shape]);

	const labels = useMemo(() => (table ? columnLabels(table) : []), [table]);
	const f = Math.min(Number(filterColumn), Math.max(0, labels.length - 1));
	const s = sortColumn === "none" || Number(sortColumn) >= labels.length ? -1 : Number(sortColumn);
	const typeOf = useMemo(() => {
		const known = new Map<number, ValueType>();
		return (column: number) => {
			if (!known.has(column)) known.set(column, detectType(table.rows.map((row) => row[column]), { delimiter: table.delimiter, dayFirst }));
			return known.get(column);
		};
	}, [table, dayFirst]);
	const sortType: ValueType = table && s >= 0 ? (type === "auto" ? typeOf(s) : (type as ValueType)) : "text";
	const kept = useMemo(() => (table && touched ? filterRows(table.rows, f, condition, wanted, typeOf(f)) : []), [table, touched, f, condition, wanted, typeOf]);
	const rows = useMemo(() => (table ? (s < 0 ? kept : sortRows(table.rows, kept, s, sortType, order === "down")).map((i) => table.rows[i]) : []), [table, kept, s, sortType, order]);
	const unread = useMemo(() => {
		const read = reader(sortType);
		return table && s >= 0 && read ? kept.filter((i) => table.rows[i][s].trim() !== "" && read(table.rows[i][s]) === null).length : 0;
	}, [table, kept, s, sortType]);
	const columns = labels.map((label, i): [string, string] => [String(i), label]);
	const needsValue = condition !== "empty" && condition !== "filled";

	return (
		<ToolShell>
			<CsvInputPanel input={input} title="Table" id="sort-input" />
			{table && (
				<ToolPanel>
					<ToolSectionTitle title="Filter and sort" />
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<Pick id="filter-column" label="Keep rows where" value={String(f)} onChange={setFilterColumn} options={columns} />
						<Pick id="filter-condition" label="Condition" value={condition} onChange={(value) => setCondition(value as Condition)} options={CONDITIONS} />
						{needsValue && <ToolField label="Value" htmlFor="filter-value" value={wanted} onChange={(event) => setWanted(event.target.value)} placeholder="Empty keeps all rows" />}
						<Pick id="sort-column" label="Sort by" value={s < 0 ? "none" : String(s)} onChange={setSortColumn} options={[["none", "Keep the file order"], ...columns]} />
						<Pick id="sort-order" label="Order" value={order} onChange={setOrder} options={[["up", "Smallest, oldest or A first"], ["down", "Largest, newest or Z first"]]} />
						<Pick id="sort-type" label="Read the column as" value={type} onChange={setType} options={[["auto", "Detect"], ...Object.entries(TYPES).map(([key, label]): [string, string] => [key, label[0].toUpperCase() + label.slice(1)])]} />
					</div>
				</ToolPanel>
			)}
			{table && (
				<ToolPanel>
					<ToolSectionTitle title="Result" />
					<p aria-live="polite" className="text-sm text-(--color-text-primary)">
						<strong>{count(rows.length, "row")}</strong> of {table.rows.length.toLocaleString("en-US")}
						{s >= 0 ? `, sorted by ${labels[s]} as ${TYPES[sortType]}.` : ", in file order."}
						{unread > 0 && ` ${count(unread, "value")} could not be read that way and ${unread === 1 ? "comes" : "come"} after the others.`}
					</p>
					<TablePreview caption="Sorted and filtered rows" labels={labels} rows={rows} empty="No row meets the condition." />
					<SaveTable rows={() => withHeader(table, rows)} style={table} name={`${input.name}-sorted`} disabled={rows.length === 0} />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
