"use client";

import { AlignCenter, AlignLeft, AlignRight, Plus, Trash2 } from "lucide-react";
import { type ClipboardEvent, useMemo, useState } from "react";
import { CopyButton, ErrorNote, PRE_CLASS, ResultHeader, SaveButton, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type Align, type Grid, placeBlock, readTable, writeTable } from "@/lib/text/table-grid";

const SAMPLE: Grid = {
	cells: [
		["Plan", "Storage", "Price"],
		["Basic", "5 GB", "€4"],
		["Team", "50 GB", "€12"],
		["Company", "Unlimited", "On request"],
	],
	align: ["left", "center", "right"],
};
const EMPTY: Grid = { cells: [["Column 1", "Column 2", "Column 3"], ["", "", ""], ["", "", ""]], align: ["left", "left", "left"] };
const NEXT: Record<Align, Align> = { left: "center", center: "right", right: "left" };
const ICONS = { left: AlignLeft, center: AlignCenter, right: AlignRight };

export default function MarkdownTableGenerator() {
	const [grid, setGrid] = useState(SAMPLE);
	const [even, setEven] = useState(true);
	const [source, setSource] = useState("");
	const [error, setError] = useState("");
	const { cells, align } = grid;
	const text = useMemo(() => writeTable(grid, even), [grid, even]);

	const write = (row: number, column: number, value: string) => setGrid({ ...grid, cells: cells.map((line, r) => (r === row ? line.map((old, c) => (c === column ? value : old)) : line)) });
	const addColumn = () => setGrid(placeBlock(grid, [[`Column ${align.length + 1}`]], 0, align.length));
	const dropColumn = (column: number) => setGrid({ cells: cells.map((line) => line.filter((_, c) => c !== column)), align: align.filter((_, c) => c !== column) });
	const turn = (column: number) => setGrid({ ...grid, align: align.map((old, c) => (c === column ? NEXT[old] : old)) });

	/** Cells copied from a spreadsheet arrive with tabs and line breaks and fill the grid from here on. */
	const paste = (event: ClipboardEvent, row: number, column: number) => {
		const block = event.clipboardData.getData("text/plain").replace(/[\r\n]+$/, "");
		if (!/[\t\n]/.test(block)) return;
		event.preventDefault();
		setGrid(placeBlock(grid, readTable(block, true).cells, row, column));
	};
	const fill = () => {
		try {
			setGrid(readTable(source));
			setSource("");
			setError("");
		} catch (problem) {
			setError(problem instanceof Error ? problem.message : String(problem));
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ResultHeader title="Table">
					<Button type="button" size="sm" variant="outline" onClick={() => setGrid({ ...grid, cells: [...cells, align.map(() => "")] })}>
						<Plus className="h-4 w-4" aria-hidden="true" /> Row
					</Button>
					<Button type="button" size="sm" variant="outline" onClick={addColumn}>
						<Plus className="h-4 w-4" aria-hidden="true" /> Column
					</Button>
					<Button type="button" size="sm" variant="ghost" onClick={() => setGrid(EMPTY)}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Empty table
					</Button>
				</ResultHeader>
				<div className="overflow-x-auto">
					<table className="w-full border-separate border-spacing-1 text-sm">
						<thead>
							<tr>
								{align.map((side, column) => {
									const Icon = ICONS[side];
									return (
										// biome-ignore lint/suspicious/noArrayIndexKey: a column has no other identity than its place
										<th key={column} scope="col" className="min-w-40 text-left font-normal">
											<Input value={cells[0][column]} onChange={(event) => write(0, column, event.target.value)} onPaste={(event) => paste(event, 0, column)} aria-label={`Name of column ${column + 1}`} className="font-semibold" />
											<span className="mt-1 flex justify-between">
												<Button type="button" size="sm" variant="ghost" onClick={() => turn(column)} aria-label={`Alignment of column ${column + 1}: ${side}. Change it`}>
													<Icon className="h-4 w-4" aria-hidden="true" /> {side}
												</Button>
												<Button type="button" size="icon" variant="ghost" disabled={align.length === 1} onClick={() => dropColumn(column)} aria-label={`Delete column ${column + 1}`}>
													<Trash2 className="h-4 w-4" aria-hidden="true" />
												</Button>
											</span>
										</th>
									);
								})}
								<td />
							</tr>
						</thead>
						<tbody>
							{cells.slice(1).map((line, index) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: a row has no other identity than its place
								<tr key={index}>
									{line.map((value, column) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: see above
										<td key={column}>
											<Input value={value} onChange={(event) => write(index + 1, column, event.target.value)} onPaste={(event) => paste(event, index + 1, column)} aria-label={`Row ${index + 1}, column ${column + 1}`} />
										</td>
									))}
									<td>
										<Button type="button" size="icon" variant="ghost" onClick={() => setGrid({ ...grid, cells: cells.filter((_, r) => r !== index + 1) })} aria-label={`Delete row ${index + 1}`}>
											<Trash2 className="h-4 w-4" aria-hidden="true" />
										</Button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<p className="text-sm text-(--color-text-secondary)">Cells copied from Excel or Google Sheets can be pasted into any field and fill the table from there.</p>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="Markdown">
					<CopyButton text={text} label="Copy Markdown" variant="default" />
					<SaveButton content={`${text}\n`} name="table.md" type="text/markdown;charset=utf-8" label="Download .md" />
				</ResultHeader>
				<pre className={PRE_CLASS} aria-label="Markdown table">{text}</pre>
				<SwitchRow id="table-even" label="Line up the columns with spaces" checked={even} onChange={setEven} />
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>Start from a table you have</ToolSectionTitle>
				<ToolField label="Table to read" fieldId="table-source" hint="Cells from a spreadsheet, CSV, or a Markdown table you want to change">
					<Textarea id="table-source" value={source} onChange={(event) => setSource(event.target.value)} spellCheck={false} className="min-h-28 font-mono text-sm" placeholder={"name,city\nAda,London"} />
				</ToolField>
				{error && <ErrorNote>{error}</ErrorNote>}
				<div>
					<Button type="button" size="sm" disabled={!source.trim()} onClick={fill}>
						Put it into the table
					</Button>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
