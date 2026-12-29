"use client";

import { type ReactNode, useDeferredValue, useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, PRE_CLASS, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { decodeCsv, writeCsv } from "@/lib/csv/table";
import { LISTED, type RegexResult } from "@/lib/text/regex-match";
import { runRegex } from "@/lib/text/regex-run";

const FLAGS = [
	{ flag: "g", name: "all matches" },
	{ flag: "i", name: "ignore case" },
	{ flag: "m", name: "^ and $ at every line" },
	{ flag: "s", name: "dot matches line breaks" },
	{ flag: "u", name: "Unicode" },
	{ flag: "y", name: "sticky" },
];

const PRESETS = [
	{ name: "E-mail", pattern: String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`, flags: "g" },
	{ name: "Link", pattern: String.raw`https?://[^\s<>"']+`, flags: "g" },
	{ name: "Date 2026-03-14", pattern: String.raw`(?<year>\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\d|3[01])`, flags: "g" },
	{ name: "Number", pattern: String.raw`-?\d+(?:\.\d+)?`, flags: "g" },
	{ name: "Hex colour", pattern: String.raw`#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b`, flags: "gi" },
	{ name: "IPv4", pattern: String.raw`\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?!$)|\b)){4}`, flags: "g" },
	{ name: "Quoted text", pattern: String.raw`"([^"\\]*(?:\\.[^"\\]*)*)"`, flags: "g" },
	{ name: "Doubled word", pattern: String.raw`\b(\p{L}+)\s+\1\b`, flags: "giu" },
];

const SAMPLE_TEXT = "Order A-1042 shipped on 2026-03-14 to ann@example.com.\nOrder B-2051 is due on 2026-04-02, ask joe@example.org.\nOrder C-77 has no date.";
const SHOWN = 200;
/** Marking thousands of matches makes the page slow, so the preview stops here. */
const MARKED = 2000;
const PREVIEW = 50_000;

const EMPTY: RegexResult = { matches: [], total: 0, replaced: "", groupCount: 0 };

function Preview({ text, result }: { text: string; result: RegexResult }) {
	const parts: ReactNode[] = [];
	let done = 0;
	for (const [i, match] of result.matches.slice(0, MARKED).entries()) {
		if (match.index >= PREVIEW) break;
		parts.push(text.slice(done, match.index));
		// An empty match has no letters to mark, so a thin line shows its place.
		parts.push(
			<mark key={i} className={i % 2 ? "rounded-lg bg-(--color-background-green) text-inherit" : "rounded-lg bg-(--color-background-yellow) text-inherit"}>
				{match.value || "\u2502"}
			</mark>,
		);
		done = match.index + match.value.length;
	}
	parts.push(text.slice(done, Math.max(done, PREVIEW)));
	return (
		<pre className={`${PRE_CLASS} max-h-72`} role="region" aria-label="Text with marked matches" tabIndex={0}>
			{parts}
			{text.length > PREVIEW && "\n…"}
		</pre>
	);
}

export default function RegexTool({ mode }: { mode: "test" | "extract" }) {
	const [pattern, setPattern] = useState(mode === "test" ? PRESETS[2].pattern : String.raw`Order ([A-Z]-\d+)`);
	const [flags, setFlags] = useState("g");
	const [text, setText] = useState(SAMPLE_TEXT);
	const [replacement, setReplacement] = useState("$<day>.$<month>.$<year>");
	const [view, setView] = useState("matches");
	const [pick, setPick] = useState("0");
	const [unique, setUnique] = useState(false);
	const [result, setResult] = useState<RegexResult>(EMPTY);
	const [ran, setRan] = useState({ text: "", pattern: "" });
	const [error, setError] = useState("");
	const [fileError, setFileError] = useState("");
	const [settledText, settledPattern, settledReplacement] = [useDeferredValue(text), useDeferredValue(pattern), useDeferredValue(replacement)];

	useEffect(() => {
		if (!settledPattern) {
			setResult(EMPTY);
			setRan({ text: settledText, pattern: "" });
			setError("");
			return;
		}
		const control = new AbortController();
		const timer = setTimeout(() => {
			runRegex({ pattern: settledPattern, flags, text: settledText, replacement: settledReplacement }, control.signal).then(
				(found) => {
					setResult(found);
					setRan({ text: settledText, pattern: settledPattern });
					setError("");
				},
				(problem: unknown) => {
					if (control.signal.aborted) return;
					setResult(EMPTY);
					setRan({ text: settledText, pattern: "" });
					setError(problem instanceof Error ? problem.message : String(problem));
				},
			);
		}, 120);
		return () => {
			clearTimeout(timer);
			control.abort();
		};
	}, [settledPattern, flags, settledText, settledReplacement]);

	const toggle = (flag: string) => setFlags((current) => FLAGS.map((item) => item.flag).filter((item) => (item === flag ? !current.includes(flag) : current.includes(item))).join(""));
	const names = useMemo(() => result.matches[0]?.groups.map((group) => group.name) ?? [], [result]);
	const column = Math.min(Number(pick), names.length);
	const list = useMemo(() => {
		const values = result.matches.map((match) => (column === 0 ? match.value : (match.groups[column - 1].value ?? ""))).filter((value) => value !== "");
		return unique ? [...new Set(values)] : values;
	}, [result, column, unique]);
	const csv = useMemo(
		() => writeCsv([["match", ...names.map((name) => (/^\d+$/.test(name) ? `group ${name}` : name)), "position"], ...result.matches.map((match) => [match.value, ...match.groups.map((group) => group.value ?? ""), String(match.index)])], { delimiter: ",", newline: "\r\n", bom: true }),
		[result, names],
	);

	const open = async (file: File | undefined) => {
		if (!file) return;
		if (file.size > 10 * 1024 * 1024) {
			setFileError(`${file.name} is larger than 10 MB.`);
			return;
		}
		try {
			setText(decodeCsv(new Uint8Array(await file.arrayBuffer())).text.replace(/^\ufeff/, ""));
			setFileError("");
		} catch {
			setFileError(`${file.name} is not a text file.`);
		}
	};
	const count = `${result.total.toLocaleString("en-US")} ${result.total === 1 ? "match" : "matches"}`;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Regular expression" fieldId="regex-pattern" hint="JavaScript syntax, without the slashes at the ends">
					<Input id="regex-pattern" value={pattern} onChange={(event) => setPattern(event.target.value)} className="font-mono" autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="\d+" />
				</ToolField>
				<div className="flex flex-wrap gap-2" role="group" aria-label="Flags">
					{FLAGS.map(({ flag, name }) => (
						<Button key={flag} type="button" size="sm" variant={flags.includes(flag) ? "default" : "outline"} aria-pressed={flags.includes(flag)} onClick={() => toggle(flag)}>
							<span className="font-mono">{flag}</span> {name}
						</Button>
					))}
				</div>
				{error && <ErrorNote>{error}</ErrorNote>}
				<div className="space-y-2">
					<p className="text-sm text-(--color-text-secondary)">Ready-made patterns</p>
					<div className="flex flex-wrap gap-2">
						{PRESETS.map((preset) => (
							<Button key={preset.name} type="button" size="sm" variant="outline" className="rounded-full" onClick={() => { setPattern(preset.pattern); setFlags(preset.flags); }}>
								{preset.name}
							</Button>
						))}
					</div>
				</div>
				<ToolField label="Text to search" fieldId="regex-text">
					<Textarea id="regex-text" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} className="min-h-36 font-mono text-sm" placeholder="Paste text here" />
				</ToolField>
				{(text === SAMPLE_TEXT || !text) && <ToolDropzone title="Open a text file" subtitle="TXT, LOG, CSV, HTML or code, up to 10 MB" accept="text/*,.log,.csv,.json,.xml,.md,.js,.py,.sql" onFiles={(files) => void open(files[0])} enablePaste={false} />}
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
			</ToolPanel>

			{mode === "test" ? (
				<ToolPanel>
					<ResultHeader title={<span role="status">{count}</span>}>
						<CopyButton text={list.join("\n")} label="Copy matches" />
						<SaveButton content={csv} name="matches.csv" type="text/csv;charset=utf-8" label="Download .csv" disabled={!result.total} />
					</ResultHeader>
					<Preview text={ran.text} result={result} />
					<ToolModeTabs ariaLabel="Result" value={view} onChange={setView} tabs={[{ value: "matches", label: "Matches and groups" }, { value: "replace", label: "Replace" }]} />
					{view === "matches" ? (
						result.total ? (
							<ol className="max-h-[28rem] divide-y divide-(--color-border) overflow-auto" aria-label="Matches" tabIndex={0}>
								{result.matches.slice(0, SHOWN).map((match, i) => (
									<li key={`${match.index}-${i}`} className="space-y-1 py-2 text-sm">
										<p className="flex flex-wrap items-baseline justify-between gap-2">
											<span className="min-w-0 font-mono break-all whitespace-pre-wrap text-(--color-text-primary)">{match.value || "(empty match)"}</span>
											<span className="text-xs text-(--color-text-secondary)">position {match.index.toLocaleString("en-US")}</span>
										</p>
										{match.groups.map((group) => (
											<p key={group.name} className="pl-4 font-mono text-xs break-all text-(--color-text-secondary)">
												{/^\d+$/.test(group.name) ? `Group ${group.name}` : group.name}: <span className="text-(--color-text-primary)">{group.value === undefined ? "(not used)" : group.value || "(empty)"}</span>
											</p>
										))}
									</li>
								))}
							</ol>
						) : (
							<p className="text-sm text-(--color-text-secondary)">{error ? "Fix the pattern to see matches." : "The pattern matches nothing in this text."}</p>
						)
					) : (
						<div className="space-y-4">
							<ToolField label="Replace with" fieldId="regex-replacement" hint="$1 or $<name> inserts a group, $& the whole match, \n a new line">
								<Input id="regex-replacement" value={replacement} onChange={(event) => setReplacement(event.target.value)} className="font-mono" autoComplete="off" spellCheck={false} />
							</ToolField>
							<Textarea readOnly aria-label="Text after replacing" value={ran.pattern ? result.replaced : ran.text} spellCheck={false} className="min-h-36 bg-(--color-background-muted) font-mono text-sm" />
							<CopyButton text={ran.pattern ? result.replaced : ""} label="Copy new text" variant="default" />
						</div>
					)}
					{view === "matches" && result.total > SHOWN && <p className="text-sm text-(--color-text-secondary)">The first {SHOWN} are listed. The file holds {result.total > LISTED ? `the first ${LISTED.toLocaleString("en-US")}` : "all of them"}.</p>}
				</ToolPanel>
			) : (
				<ToolPanel>
					<ToolSectionTitle>Extracted text</ToolSectionTitle>
					<div className="grid gap-4 sm:grid-cols-2">
						<SelectField label="What to list" value={String(column)} onChange={setPick} options={[{ value: "0", label: "The whole match" }, ...names.map((name, i) => ({ value: String(i + 1), label: /^\d+$/.test(name) ? `Group ${name}` : `Group "${name}"` }))]} />
						<SwitchRow id="regex-unique" label="Remove repeats" checked={unique} onChange={setUnique} />
					</div>
					<ResultHeader title={<span role="status">{count}{unique && result.total !== list.length ? `, ${list.length.toLocaleString("en-US")} different` : ""}</span>}>
						<CopyButton text={list.join("\n")} label="Copy list" variant="default" />
						<SaveButton content={list.join("\n")} name="extracted.txt" label="Download .txt" disabled={!list.length} />
						<SaveButton content={csv} name="matches.csv" type="text/csv;charset=utf-8" label="Download .csv" disabled={!result.total} />
					</ResultHeader>
					<Textarea readOnly aria-label="Extracted text" value={list.join("\n")} spellCheck={false} className="min-h-40 bg-(--color-background-muted) font-mono text-sm" placeholder={error ? "Fix the pattern to see matches" : "The pattern matches nothing in this text"} />
					<p className="text-sm text-(--color-text-secondary)">The .csv file has one column for the match, one for each group and one for the position.</p>
					{result.total > LISTED && <p className="text-sm text-(--color-text-secondary)">Only the first {LISTED.toLocaleString("en-US")} matches are listed and saved.</p>}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
