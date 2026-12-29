"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FolderArchive } from "lucide-react";
import { DS, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { type Part, splitByValue } from "@/lib/csv/operations";
import { columnLabels, withHeader, writeCsv } from "@/lib/csv/table";
import { cn } from "@/lib/utils";
import { count, csvBlob, CsvInputPanel, extensionOf, Pick, Problem, saveBlob, Toggle, useCsvInput } from "./parts";

const EXAMPLE = `order,region,customer,amount
0101,North,Asha Rao,450.00
0102,South,Ben Ito,120.00
0103,north,Carla Diaz,310.00
0104,,Walk-in,20.00
0105,South,"Diaz, Luis",95.50`;

const LISTED = 200;
/** The ZIP format counts files in 16 bits. */
const MOST_FILES = 65_000;

export default function CsvSplit() {
	const input = useCsvInput(EXAMPLE, "orders");
	const { table } = input;
	const [column, setColumn] = useState("1");
	const [ignoreCase, setIgnoreCase] = useState(true);
	const [ignoreSpaces, setIgnoreSpaces] = useState(true);
	const [busy, setBusy] = useState(false);
	const [problem, setProblem] = useState("");
	const [first, setFirst] = useState("");
	useEffect(() => {
		setProblem("");
		setFirst((before) => {
			if (before && before !== input.shape) setColumn("0");
			return input.shape || before;
		});
	}, [input.shape]);

	const labels = useMemo(() => (table ? columnLabels(table) : []), [table]);
	const c = first !== "" && Number(column) < labels.length ? Number(column) : Math.min(1, Math.max(0, labels.length - 1));
	const parts = useMemo(() => (table ? splitByValue(table.rows, c, { ignoreCase, ignoreSpaces }, extensionOf(table)) : []), [table, c, ignoreCase, ignoreSpaces]);
	const rowsOf = (part: Part) => withHeader(table, part.rows.map((i) => table.rows[i]));

	const saveAll = async () => {
		setBusy(true);
		setProblem("");
		try {
			const { strToU8, zipSync } = await import("fflate");
			const files: Record<string, Uint8Array> = {};
			for (const part of parts) files[part.fileName] = strToU8(writeCsv(rowsOf(part), table));
			saveBlob(new Blob([zipSync(files, { level: 6 }) as BlobPart], { type: "application/zip" }), `${input.name}-by-${labels[c].replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "value"}.zip`);
		} catch {
			setProblem("The ZIP file could not be made. The table may be too large for the browser's memory. Download the files one by one instead.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<ToolShell>
			<CsvInputPanel input={input} title="Table to split" id="split-input" />
			{table && (
				<ToolPanel>
					<ToolSectionTitle title="Split by" />
					<div className="grid grid-cols-1 items-end gap-x-4 gap-y-2 sm:grid-cols-3">
						<Pick id="split-column" label="One file per value of" value={String(c)} onChange={setColumn} options={labels.map((label, i) => [String(i), label])} />
						<Toggle id="split-case" label="Ignore upper and lower case" checked={ignoreCase} onChange={setIgnoreCase} />
						<Toggle id="split-spaces" label="Ignore extra spaces" checked={ignoreSpaces} onChange={setIgnoreSpaces} />
					</div>
				</ToolPanel>
			)}
			{table && (
				<ToolPanel>
					<ToolSectionTitle title="Files" />
					<div aria-live="polite" className="space-y-1.5 text-sm text-(--color-text-primary)">
						<p>
							<strong>{count(parts.length, "file")}</strong> with {count(table.rows.length, "row")} in total{table.hasHeader ? ". Each file starts with the column names." : "."}
						</p>
						{parts.length > MOST_FILES && <p>One ZIP file can hold at most {MOST_FILES.toLocaleString("en-US")} files here. Choose a column with fewer different values.</p>}
					</div>
					<Button type="button" className="w-full sm:w-auto" disabled={busy || parts.length === 0 || parts.length > MOST_FILES} onClick={saveAll}>
						<FolderArchive aria-hidden="true" className="h-4 w-4" /> {busy ? "Making the ZIP file…" : "Download all as ZIP"}
					</Button>
					{problem && <Problem>{problem}</Problem>}
					<div role="region" aria-label="Files after the split" tabIndex={0} className={cn("max-h-[28rem] overflow-auto border border-(--color-border) focus-visible:outline-2 focus-visible:outline-(--color-accent)", DS.radius.lg)}>
						<table className="w-full border-collapse text-left text-sm">
							<caption className="sr-only">Files after the split</caption>
							<thead>
								<tr>
									{["Value", "Rows", "File"].map((heading) => (
										<th key={heading} scope="col" className="sticky top-0 border-b border-(--color-border) bg-(--color-background-muted) px-3 py-2 font-semibold text-(--color-text-primary)">{heading}</th>
									))}
								</tr>
							</thead>
							<tbody>
								{parts.slice(0, LISTED).map((part) => (
									<tr key={part.fileName} className="border-b border-(--color-border) last:border-b-0">
										<td className="max-w-40 break-words px-3 py-1 text-(--color-text-primary)">{part.value.trim() || "(empty)"}</td>
										<td className="px-3 py-1 tabular-nums text-(--color-text-primary)">{part.rows.length.toLocaleString("en-US")}</td>
										<td className="px-3 py-1">
											<Button type="button" variant="ghost" size="sm" aria-label={`Download ${part.fileName}`} onClick={() => saveBlob(csvBlob(rowsOf(part), table), part.fileName)}>
												<Download aria-hidden="true" className="h-4 w-4" /> <span className="max-w-32 truncate sm:max-w-64">{part.fileName}</span>
											</Button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					{parts.length > LISTED && <p className="text-xs text-(--color-text-secondary)">Showing the first {LISTED} of {count(parts.length, "file")}. The ZIP file holds all of them.</p>}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
