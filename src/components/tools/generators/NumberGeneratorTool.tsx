"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Hash, Shuffle } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText, Facts, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { drawNumbers, formatNumbers, MAX_COUNT, MAX_DECIMALS, summarise, type NumberRequest, type OutputFormat, type SortOrder } from "@/lib/random/number-set";

const PRESETS: { label: string; request: NumberRequest; format: OutputFormat }[] = [
	{ label: "1 to 100", request: { min: "1", max: "100", count: "1", decimals: "0", unique: true, sort: "none" }, format: "comma" },
	{ label: "1 to 10", request: { min: "1", max: "10", count: "1", decimals: "0", unique: true, sort: "none" }, format: "comma" },
	{ label: "Lottery, 6 of 49", request: { min: "1", max: "49", count: "6", decimals: "0", unique: true, sort: "asc" }, format: "comma" },
	{ label: "6-digit PIN", request: { min: "0", max: "9", count: "6", decimals: "0", unique: false, sort: "none" }, format: "space" },
	{ label: "Two dice", request: { min: "1", max: "6", count: "2", decimals: "0", unique: false, sort: "none" }, format: "comma" },
	{ label: "0 to 1, 4 decimals", request: { min: "0", max: "1", count: "5", decimals: "4", unique: false, sort: "none" }, format: "newline" },
];
const LARGE_LIMIT = 12;

const same = (a: NumberRequest, b: NumberRequest) => (Object.keys(a) as (keyof NumberRequest)[]).every((k) => a[k] === b[k]);

export default function NumberGeneratorTool() {
	const [request, setRequest] = useState<NumberRequest>(PRESETS[0].request);
	const [format, setFormat] = useState<OutputFormat>("comma");
	const [values, setValues] = useState<string[]>([]);
	const [possible, setPossible] = useState(0);
	const [error, setError] = useState<string | null>(null);
	const [draws, setDraws] = useState(0);

	const draw = (from: NumberRequest) => {
		try {
			const result = drawNumbers(from);
			if ("error" in result) {
				setError(result.error);
				setValues([]);
				return;
			}
			setError(null);
			setValues(result.values);
			setPossible(result.possible);
			setDraws((n) => n + 1);
		} catch {
			setError("This browser does not offer a secure random source. Update it and try again.");
		}
	};
	// The first number is drawn in the visitor's browser, never while the page is built.
	useEffect(() => draw(PRESETS[0].request), []);

	const set = <K extends keyof NumberRequest>(key: K, value: NumberRequest[K]) => setRequest((r) => ({ ...r, [key]: value }));
	const text = useMemo(() => formatNumbers(values, format), [values, format]);
	const summary = useMemo(() => (values.length > 1 ? summarise(values) : null), [values]);

	const download = () => {
		const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = format === "json" ? "random-numbers.json" : "random-numbers.txt";
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	};

	return (
		<ToolShell>
			<div className="flex flex-wrap gap-2" role="group" aria-label="Ready-made ranges">
				{PRESETS.map((p) => {
					const on = same(p.request, request);
					return (
						<Button
							key={p.label}
							type="button"
							size="sm"
							variant={on ? "default" : "outline"}
							aria-pressed={on}
							className="rounded-full"
							onClick={() => {
								setRequest(p.request);
								setFormat(p.format);
								draw(p.request);
							}}
						>
							{p.label}
						</Button>
					);
				})}
			</div>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<form
							className="space-y-5"
							onSubmit={(e) => {
								e.preventDefault();
								draw(request);
							}}
						>
							<ToolSectionTitle icon={<Hash className="h-4 w-4" aria-hidden="true" />} title="Range" subtitle="Both ends can be drawn." />
							<div className="grid grid-cols-2 gap-3">
								<ToolField label="Minimum" inputMode="text" autoComplete="off" value={request.min} onChange={(e) => set("min", e.target.value)} />
								<ToolField label="Maximum" inputMode="text" autoComplete="off" value={request.max} onChange={(e) => set("max", e.target.value)} />
								<ToolField label="How many" type="number" min="1" max={MAX_COUNT} step="1" inputMode="numeric" value={request.count} onChange={(e) => set("count", e.target.value)} />
								<ToolField label="Decimal places" type="number" min="0" max={MAX_DECIMALS} step="1" inputMode="numeric" value={request.decimals} onChange={(e) => set("decimals", e.target.value)} />
							</div>
							<SwitchRow id="random-unique" label="No repeats" hint="Each number can come up once, like balls from a bag." checked={request.unique} onChange={(on) => set("unique", on)} />
							<Choice
								id="random-sort"
								label="Order"
								value={request.sort}
								onChange={(v: SortOrder) => set("sort", v)}
								options={[
									{ value: "none", label: "As drawn" },
									{ value: "asc", label: "Smallest first" },
									{ value: "desc", label: "Largest first" },
								]}
							/>
							{error && <ErrorText>{error}</ErrorText>}
							<Button type="submit" size="lg" className="min-h-12 w-full">
								<Shuffle className="h-4 w-4" aria-hidden="true" />
								Generate
							</Button>
						</form>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title={values.length === 1 ? "Your number" : `Your ${values.length || ""} numbers`} />
							<CopyButton text={text} what="the numbers" />
						</div>
						<div role="status" key={draws} className="flex min-h-20 flex-wrap items-center gap-2">
							{values.length === 0 && <p className="text-sm text-(--color-text-secondary)">{error ? "No numbers drawn." : "Drawing"}</p>}
							{values.length === 1 && <p className="w-full text-center text-5xl font-bold tabular-nums [overflow-wrap:anywhere]">{values[0]}</p>}
							{values.length > 1 &&
								values.length <= LARGE_LIMIT &&
								values.map((v, i) => (
									<span key={i} className="min-w-12 rounded-(--radius-container) border border-(--color-border-emphasized) bg-(--color-background-muted) px-3 py-2 text-center text-xl font-bold tabular-nums">
										{v}
									</span>
								))}
							{values.length > LARGE_LIMIT && <p className="text-sm">{values.length.toLocaleString("en-US")} numbers drawn. The full list is below.</p>}
						</div>
						{values.length > 0 && (
							<Facts
								rows={[
									["Possible values", possible.toLocaleString("en-US")],
									summary && ["Sum", summary.sum],
									summary && ["Average", summary.mean],
									summary && ["Median", summary.median],
									summary && ["Lowest and highest", `${summary.lowest} and ${summary.highest}`],
								]}
							/>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{values.length > 1 && (
				<ToolPanel>
					<ToolSectionTitle title="List to copy or save" />
					<Choice
						id="random-format"
						label="Format"
						value={format}
						onChange={setFormat}
						className="max-w-xs"
						options={[
							{ value: "comma", label: "Commas: 1, 2, 3" },
							{ value: "newline", label: "One per line" },
							{ value: "space", label: "Spaces: 1 2 3" },
							{ value: "json", label: "JSON: [1, 2, 3]" },
							{ value: "numbered", label: "Numbered list" },
						]}
					/>
					<div className="space-y-1.5">
						<Label htmlFor="random-output">Numbers</Label>
						<Textarea id="random-output" readOnly rows={Math.min(8, Math.max(2, text.split("\n").length))} value={text} className="font-mono" />
					</div>
					<Button type="button" variant="outline" size="sm" onClick={download}>
						<Download className="h-4 w-4" aria-hidden="true" />
						Download
					</Button>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
