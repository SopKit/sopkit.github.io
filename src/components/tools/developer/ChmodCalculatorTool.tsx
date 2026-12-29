"use client";

import { useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { applyUmask, describeMode, modeWarnings, parseMode, PERMISSION_BITS, SETGID, SETUID, STICKY, toClauses, toOctal, toSymbolic } from "@/lib/dev/chmod";
import { CopyButton, ResultHeader } from "./dev-ui";

const PRESETS = [
	{ mode: 0o644, use: "Files anyone may read, such as web pages" },
	{ mode: 0o755, use: "Directories, scripts and programs" },
	{ mode: 0o600, use: "Private files: SSH keys, .env" },
	{ mode: 0o700, use: "Private directories, such as ~/.ssh" },
	{ mode: 0o664, use: "Files a group edits together" },
	{ mode: 0o2775, use: "Shared group directory (setgid)" },
	{ mode: 0o1777, use: "Open directory like /tmp (sticky)" },
];
const SPECIAL = [
	{ bit: SETUID, label: "Setuid (4000)" },
	{ bit: SETGID, label: "Setgid (2000)" },
	{ bit: STICKY, label: "Sticky (1000)" },
];

export default function ChmodCalculatorTool() {
	const [mode, setMode] = useState(0o755);
	const [typed, setTyped] = useState("755");
	const [error, setError] = useState("");
	const [name, setName] = useState("script.sh");
	const [umask, setUmask] = useState("022");

	const apply = (next: number) => {
		setMode(next);
		setTyped(toOctal(next));
		setError("");
	};
	const type = (value: string) => {
		setTyped(value);
		if (!value.trim()) {
			setError("");
			return;
		}
		try {
			setMode(parseMode(value));
			setError("");
		} catch (reason) {
			// Do not complain while the first two digits are being typed.
			setError(/^[0-7]{1,2}$/.test(value.trim()) ? "" : (reason as Error).message);
		}
	};

	const octal = toOctal(mode);
	const file = name.trim() ? (/^[\w@%+=:,./~-]+$/.test(name.trim()) ? name.trim().replace(/^-/, "./-") : `'${name.trim().replace(/'/g, `'\\''`)}'`) : "file";
	const results = [
		{ label: "Octal", text: octal },
		{ label: "Symbolic", text: toSymbolic(mode) },
		{ label: "Command", text: `chmod ${octal} ${file}` },
		{ label: "The same with letters", text: `chmod ${toClauses(mode)} ${file}` },
	];
	const maskValid = /^[0-7]{1,4}$/.test(umask.trim());
	const masked = maskValid ? applyUmask(Number.parseInt(umask.trim(), 8)) : null;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField label="Mode, as a number or letters" hint="755, 0644, 4755, rwxr-xr-x and -rw-r--r-- all work." error={error || undefined}>
							<Input value={typed} onChange={(event) => type(event.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" className="font-mono" />
						</ToolField>
						<table className="w-full text-sm">
							<caption className="sr-only">Permissions</caption>
							<thead>
								<tr className="text-xs text-(--color-text-secondary)">
									<th scope="col" className="py-2 text-left font-medium">Who</th>
									<th scope="col" className="py-2 font-medium">Read (4)</th>
									<th scope="col" className="py-2 font-medium">Write (2)</th>
									<th scope="col" className="py-2 font-medium">Execute (1)</th>
									<th scope="col" className="py-2 text-right font-medium">Digit</th>
								</tr>
							</thead>
							<tbody>
								{PERMISSION_BITS.map((row, i) => (
									<tr key={row.who} className="border-t border-(--color-border)">
										<th scope="row" className="py-2 text-left font-medium">{row.who}</th>
										{([["read", row.read], ["write", row.write], ["execute", row.execute]] as const).map(([action, bit]) => (
											<td key={action} className="py-2">
												<span className="flex min-h-8 items-center justify-center">
													<Checkbox aria-label={`${row.who} ${action}`} checked={Boolean(mode & bit)} onCheckedChange={() => apply(mode ^ bit)} />
												</span>
											</td>
										))}
										<td className="py-2 text-right font-mono text-lg font-semibold tabular-nums">{(mode >> (6 - i * 3)) & 7}</td>
									</tr>
								))}
							</tbody>
						</table>
						<div role="group" aria-label="Special bits" className="flex flex-wrap gap-x-6 gap-y-2 border-t border-(--color-border) pt-3">
							{SPECIAL.map(({ bit, label }) => (
								<span key={bit} className="flex min-h-8 items-center gap-2 text-sm">
									<Checkbox id={`chmod-${bit}`} aria-label={label} checked={Boolean(mode & bit)} onCheckedChange={() => apply(mode ^ bit)} />
									<label htmlFor={`chmod-${bit}`} className="cursor-pointer">{label}</label>
								</span>
							))}
						</div>
					</ToolPanel>

					<ToolPanel>
						<ToolField label="File or directory name for the command" value={name} onChange={(event) => setName(event.target.value)} spellCheck={false} autoCapitalize="off" />
						<dl className="divide-y divide-(--color-border)">
							{results.map(({ label, text }) => (
								<div key={label} className="flex items-center justify-between gap-3 py-2">
									<div className="min-w-0">
										<dt className="text-xs text-(--color-text-secondary)">{label}</dt>
										<dd className="font-mono text-sm break-all">{text}</dd>
									</div>
									<CopyButton text={text} ariaLabel={`Copy: ${label}`} />
								</div>
							))}
						</dl>
						<div aria-live="polite" className="space-y-2">
							<ul className="space-y-1 text-sm">
								{describeMode(mode).map((line) => (
									<li key={line}>{line}.</li>
								))}
							</ul>
							{modeWarnings(mode).map((warning) => (
								<p key={warning} className="text-sm font-medium text-(--color-text-error)">{warning}</p>
							))}
						</div>
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>Common modes</ToolSectionTitle>
						<ul className="space-y-1">
							{PRESETS.map((preset) => (
								<li key={preset.mode}>
									<Button type="button" variant={preset.mode === mode ? "secondary" : "ghost"} aria-pressed={preset.mode === mode} onClick={() => apply(preset.mode)} className="h-auto min-h-11 w-full justify-start py-2 text-left whitespace-normal">
										<span className="w-12 shrink-0 font-mono font-semibold">{toOctal(preset.mode)}</span>
										<span className="text-xs font-normal">{preset.use}</span>
									</Button>
								</li>
							))}
						</ul>
					</ToolPanel>
					<ToolPanel>
						<ResultHeader title="Umask" />
						<ToolField label="Umask value" value={umask} onChange={(event) => setUmask(event.target.value)} inputMode="numeric" error={maskValid ? undefined : "Use up to four digits from 0 to 7."} />
						{masked ? (
							<p aria-live="polite" className="text-sm">
								New files get <strong className="font-mono">{toOctal(masked.file)}</strong> and new directories get <strong className="font-mono">{toOctal(masked.directory)}</strong>.
							</p>
						) : null}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
