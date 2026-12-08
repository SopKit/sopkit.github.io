"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";
import {
	ToolField,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const PRESETS = [
	{ label: "Email", pattern: "[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}", flags: "g" },
	{ label: "IPv4", pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b", flags: "g" },
	{ label: "URL", pattern: "https?:\\/\\/[^\\s]+", flags: "g" },
	{ label: "Hex Color", pattern: "#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b", flags: "g" },
] as const;

const REGEX_FLAGS = ["g", "i", "m", "s", "u"] as const;

export default function JellyRegexTesterTool() {
	const [pattern, setPattern] = React.useState("([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})");
	const [flags, setFlags] = React.useState("g");
	const [testText, setTestText] = React.useState(
		"Contact support@sopkit.space or dev@example.com for feedback.\nIP: 192.168.1.42  Color: #ffd84d",
	);
	const [replacement, setReplacement] = React.useState("$1 [at] $2");

	const toggleFlag = (flag: string) => {
		setFlags((prev) => (prev.includes(flag) ? prev.replace(flag, "") : prev + flag));
	};

	const result = React.useMemo(() => {
		if (!pattern) return { ok: true as const, matches: [], replaced: testText };
		try {
			const effectiveFlags = flags.includes("g") ? flags : `${flags}g`;
			const rx = new RegExp(pattern, effectiveFlags);
			const matches: Array<{ index: number; value: string; groups: string[] }> = [];
			let match: RegExpExecArray | null;
			let guard = 0;
			while ((match = rx.exec(testText)) !== null && guard < 500) {
				guard++;
				matches.push({ index: match.index, value: match[0], groups: match.slice(1) });
				if (match[0] === "") rx.lastIndex++;
				if (!flags.includes("g")) break;
			}
			const replaceRx = new RegExp(pattern, flags);
			const replaced = testText.replace(replaceRx, replacement);
			return { ok: true as const, matches, replaced };
		} catch (e) {
			return { ok: false as const, error: e instanceof Error ? e.message : String(e) };
		}
	}, [pattern, flags, testText, replacement]);

	return (
		<ToolShell>
			<ToolPanel className="space-y-5">
				<div className="space-y-2">
					<ToolSectionTitle title="Pattern & Flags" />
					<div className="flex flex-wrap gap-2">
						{PRESETS.map((preset) => (
							<Button
								key={preset.label}
								type="button"
								size="sm"
								variant="outline"
								onClick={() => {
									setPattern(preset.pattern);
									setFlags(preset.flags);
								}}
								className="rounded-full"
							>
								{preset.label}
							</Button>
						))}
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<div className="flex flex-1 min-w-[220px] items-center rounded-xl border border-border bg-background px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
						<span className="font-mono text-sm font-bold text-muted-foreground">/</span>
						<input
							type="text"
							value={pattern}
							onChange={(e) => setPattern(e.target.value)}
							aria-label="Regular expression pattern"
							placeholder="Enter regular expression..."
							className="w-full bg-transparent px-1.5 py-2 font-mono text-sm text-foreground outline-none"
						/>
						<span className="font-mono text-sm font-bold text-muted-foreground">/{flags}</span>
					</div>

					<div className="flex flex-wrap gap-1.5" role="group" aria-label="Regular expression flags">
						{REGEX_FLAGS.map((flag) => (
							<Button
								key={flag}
								type="button"
								size="sm"
								variant={flags.includes(flag) ? "default" : "outline"}
								aria-pressed={flags.includes(flag)}
								aria-label={`Toggle ${flag} flag`}
								onClick={() => toggleFlag(flag)}
								className="font-mono rounded-xl"
							>
								{flag}
							</Button>
						))}
					</div>
				</div>

				{!result.ok && (
					<div
						role="alert"
						className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 font-mono text-xs text-destructive"
					>
						<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
						<span>{result.error}</span>
					</div>
				)}

				<div className="grid gap-4 lg:grid-cols-2">
					<div className="space-y-2">
						<Label htmlFor="jelly-regex-test-text">Test Text</Label>
						<Textarea
							id="jelly-regex-test-text"
							rows={7}
							value={testText}
							onChange={(e) => setTestText(e.target.value)}
							className="font-mono text-sm rounded-xl"
						/>
					</div>

					<div className="space-y-3">
						<ToolField
							label="Replace Template"
							htmlFor="jelly-regex-replace"
							type="text"
							value={replacement}
							onChange={(e) => setReplacement(e.target.value)}
							className="font-mono"
						/>
						<div className="space-y-2">
							<Label htmlFor="jelly-regex-replaced">Replacement Preview</Label>
							<Textarea
								id="jelly-regex-replaced"
								rows={4}
								readOnly
								value={result.ok ? result.replaced : ""}
								className="font-mono text-sm rounded-xl"
							/>
						</div>
					</div>
				</div>
			</ToolPanel>

			{result.ok && (
				<ToolPanel className="space-y-3">
					<ToolSectionTitle title={`Matches (${result.matches.length})`} />

					{result.matches.length === 0 ? (
						<p className="text-xs text-muted-foreground">No matches found</p>
					) : (
						<div className="overflow-x-auto rounded-xl border border-border">
							<table className="w-full text-left font-mono text-xs">
								<thead className="border-b border-border bg-muted/60 text-muted-foreground">
									<tr>
										<th className="px-3 py-2">#</th>
										<th className="px-3 py-2">Index</th>
										<th className="px-3 py-2">Match</th>
										<th className="px-3 py-2">Groups</th>
									</tr>
								</thead>
								<tbody>
									{result.matches.map((match, idx) => (
										<tr key={`${match.index}-${idx}`} className="border-t border-border/60">
											<td className="px-3 py-2 text-muted-foreground">{idx + 1}</td>
											<td className="px-3 py-2">{match.index}</td>
											<td className="px-3 py-2 font-bold text-foreground">{match.value}</td>
											<td className="px-3 py-2 text-muted-foreground">
												{match.groups.length > 0 ? match.groups.join(" | ") : "-"}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
