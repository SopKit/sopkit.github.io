"use client";

import { useMemo, useState } from "react";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { ASCII_ROWS, searchAscii, type AsciiGroup } from "@/lib/dev/ascii";
import { CopyButton, ResultHeader, SaveButton, SelectField } from "./dev-ui";

type Group = "all" | AsciiGroup;

const GROUPS: { value: Group; label: string }[] = [
	{ value: "all", label: "All 128 codes" },
	{ value: "control", label: "Control codes (33)" },
	{ value: "punctuation", label: "Space, punctuation, symbols (33)" },
	{ value: "digit", label: "Digits (10)" },
	{ value: "uppercase", label: "Capital letters (26)" },
	{ value: "lowercase", label: "Small letters (26)" },
];
const COLUMNS = ["Dec", "Hex", "Oct", "Binary", "HTML"];
const cell = (value: string) => (/[",]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export default function AsciiTableTool() {
	const [find, setFind] = useState("");
	const [group, setGroup] = useState<Group>("all");

	const rows = useMemo(() => {
		const pool = group === "all" ? ASCII_ROWS : ASCII_ROWS.filter((row) => row.group === group);
		return searchAscii(find, pool);
	}, [find, group]);
	const csv = useMemo(
		() => `decimal,hex,octal,binary,character,name,html,escape\r\n${rows.map((row) => [String(row.code), row.hex, row.octal, row.binary, row.symbol, row.name, row.html, row.escape].map(cell).join(",")).join("\r\n")}\r\n`,
		[rows],
	);

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Find a character, code or name" hint="Try A, 65, 0x41, \n, ^C or tilde." value={find} onChange={(event) => setFind(event.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" />
					<SelectField<Group> label="Show" value={group} onChange={setGroup} options={GROUPS} />
				</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title={<span aria-live="polite">{rows.length === 128 ? "ASCII table, 0 to 127" : `${rows.length} code${rows.length === 1 ? "" : "s"}`}</span>}>
					<CopyButton text={csv} label="Copy CSV" />
					<SaveButton content={csv} name="ascii-table.csv" type="text/csv" label="Download CSV" />
				</ResultHeader>
				{rows.length ? (
					<div tabIndex={0} role="region" aria-label="ASCII table" className="max-h-[36rem] overflow-auto rounded-(--radius-container) border border-(--color-border)">
						<table className="w-full text-left text-sm">
							<thead className="sticky top-0 z-10 bg-(--color-background-muted) text-xs text-(--color-text-secondary)">
								<tr>
									<th scope="col" className="px-2 py-2 font-medium sm:px-3">Character</th>
									{COLUMNS.map((name) => (
										<th key={name} scope="col" className="px-2 py-2 font-medium sm:px-3">{name}</th>
									))}
								</tr>
							</thead>
							<tbody>
								{rows.map((row) => (
									<tr key={row.code} className="border-t border-(--color-border)">
										<th scope="row" className="px-2 py-1.5 sm:px-3 font-normal">
											<span className="font-mono text-base font-semibold">{row.symbol}</span>
											<span className="block text-xs text-(--color-text-secondary)">
												{row.name}
												{row.ctrl && `, ${row.ctrl}`}
												{row.escape && `, ${row.escape}`}
											</span>
										</th>
										<td className="px-2 py-1.5 sm:px-3 font-mono tabular-nums">{row.code}</td>
										<td className="px-2 py-1.5 sm:px-3 font-mono tabular-nums">{row.hex}</td>
										<td className="px-2 py-1.5 sm:px-3 font-mono tabular-nums">{row.octal}</td>
										<td className="px-2 py-1.5 sm:px-3 font-mono tabular-nums">{row.binary}</td>
										<td className="px-2 py-1.5 sm:px-3 font-mono text-xs whitespace-nowrap">{row.html || "none"}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : (
					<p role="status" className="text-sm text-(--color-text-secondary)">
						Nothing in ASCII matches “{find}”. ASCII stops at 127, so letters such as é, signs such as € and emoji are not in it.
					</p>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
