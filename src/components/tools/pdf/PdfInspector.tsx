"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { saveBlob, TablePreview } from "@/components/tools/workspaces/csv/parts";
import type { PdfReport } from "@/lib/pdf/inspect";
import { colorVerdict, fontState, fontVerdict, overview, pagesLabel, reportText, sharePart, sizeLabel } from "@/lib/pdf/inspect-text";
import { ErrorNote, PdfFilePanel } from "./pdf-parts";

interface Found {
	name: string;
	report: PdfReport;
	encrypted: boolean;
	made: [string, string][];
}

/** One sentence on the biggest part of the file and what helps. */
function sizeAdvice({ parts, bytes }: PdfReport): string {
	const [first] = parts;
	if (!first || first.name === "File structure") return "Most of this file is its internal structure, such as page lists, links and bookmarks.";
	const share = sharePart(first.bytes, bytes);
	if (first.name === "Images") return `Images take ${share} of the file. Lowering their resolution is what makes it smaller.`;
	if (first.name === "Fonts") return `Fonts take ${share} of the file. Making images smaller would hardly change it.`;
	if (first.name === "Attached files") return `Attached files take ${share} of the file. Remove them if the reader does not need them.`;
	return `${first.name} take ${share} of the file.`;
}

export default function PdfInspector() {
	const [file, setFile] = useState<File | null>(null);
	const [password, setPassword] = useState("");
	const [locked, setLocked] = useState(false);
	const [progress, setProgress] = useState<number | null>(null);
	const [error, setError] = useState("");
	const [found, setFound] = useState<Found | null>(null);
	const [message, setMessage] = useState("");
	const turn = useRef(0);
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	useEffect(
		() => () => {
			turn.current = -1;
			clearTimeout(timer.current);
		},
		[],
	);

	const inspect = useCallback(async (next: File, secret: string) => {
		const mine = ++turn.current;
		setError("");
		setFound(null);
		setProgress(0);
		try {
			const { openForInspection } = await import("@/lib/pdf/inspect-open");
			const { pdf, bytes, encrypted } = await openForInspection(next, secret);
			const [{ analysePdf }, { readDetails }] = await Promise.all([import("@/lib/pdf/inspect"), import("@/lib/pdf/metadata")]);
			const report = await analysePdf(pdf, bytes, { onProgress: (percent) => turn.current === mine && setProgress(Math.round(percent)) });
			const { details, created, modified } = readDetails(pdf);
			if (turn.current !== mine) return;
			setFound({ name: next.name, report, encrypted, made: ([["Title", details.title], ["Author", details.author], ["Made with", [details.creator, details.producer].filter((value, index, all) => value && all.indexOf(value) === index).join(", ")], ["Created", created], ["Changed", modified]] as [string, string][]).filter(([, value]) => value) });
		} catch (cause) {
			if (turn.current !== mine) return;
			const text = cause instanceof Error ? cause.message : "The PDF could not be read.";
			setLocked(/needs a password|password does not open/.test(text));
			setError(text);
		} finally {
			if (turn.current === mine) setProgress(null);
		}
	}, []);

	const choose = ([next]: File[]) => {
		if (!next) return;
		setFile(next);
		setPassword("");
		setLocked(false);
		void inspect(next, "");
	};
	const remove = () => {
		turn.current++;
		setFile(null);
		setFound(null);
		setLocked(false);
		setProgress(null);
		setError("");
	};
	const say = (text: string) => {
		setMessage(text);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setMessage(""), 3000);
	};

	const report = found?.report;
	return (
		<ToolShell>
			<PdfFilePanel keepLocked file={file} pageCount={report?.pages ?? 0} onFiles={choose} onRemove={remove} subtitle="The report opens at once. The file is only read, never changed." />
			{locked && file && (
				<ToolPanel>
					<form
						className="flex flex-col gap-3 sm:flex-row sm:items-end"
						onSubmit={(event) => {
							event.preventDefault();
							void inspect(file, password);
						}}
					>
						<ToolField label="Open password" type="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} className="sm:w-72" />
						<Button type="submit" size="lg" disabled={progress !== null || !password}>
							<Search className="h-4 w-4" aria-hidden="true" /> Inspect
						</Button>
					</form>
				</ToolPanel>
			)}
			<p role="status" className={progress === null ? "sr-only" : "flex items-center gap-2 text-sm text-(--color-text-secondary)"}>
				{progress !== null && (
					<>
						<Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Reading the PDF{progress > 0 ? `, ${progress}%` : ""}…
					</>
				)}
				{progress === null && found && `Report ready for ${found.name}`}
			</p>
			<ErrorNote message={error} />
			{found && report && (
				<>
					<ToolPanel>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<ToolSectionTitle title="Overview" />
							<div className="flex flex-wrap items-center gap-2">
								<span role="status" className="text-sm text-(--color-text-secondary)">{message}</span>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() =>
										navigator.clipboard.writeText(reportText(found.name, report, found.encrypted)).then(
											() => say("Copied"),
											() => say("The browser did not allow copying. Use Download JSON."),
										)
									}
								>
									{message === "Copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} Copy report
								</Button>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => saveBlob(new Blob([JSON.stringify({ file: found.name, encrypted: found.encrypted, ...Object.fromEntries(found.made), ...report }, null, 2)], { type: "application/json" }), `${found.name.replace(/\.[^.]+$/, "")}-report.json`)}
								>
									<Download className="h-4 w-4" aria-hidden="true" /> Download JSON
								</Button>
							</div>
						</div>
						<dl className="grid grid-cols-1 gap-x-8 text-sm sm:grid-cols-2">
							{[...overview(report, found.encrypted), ...found.made].map(([label, value]) => (
								<div key={label} className="flex flex-col gap-0.5 border-b border-(--color-border) py-2">
									<dt className="text-xs text-(--color-text-secondary)">{label}</dt>
									<dd className="whitespace-pre-line break-words text-(--color-text-primary)">{value}</dd>
								</div>
							))}
						</dl>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Where the bytes go" />
						<p className="text-sm text-(--color-text-primary)">{sizeAdvice(report)}</p>
						<ul className="space-y-2.5">
							{report.parts.map((part) => (
								<li key={part.name} className="space-y-1 text-sm">
									<div className="flex justify-between gap-3">
										<span>{part.name}</span>
										<span className="tabular-nums text-(--color-text-secondary)">
											{sizeLabel(part.bytes)} · {sharePart(part.bytes, report.bytes)}
										</span>
									</div>
									<div aria-hidden="true" className="h-2 overflow-hidden rounded-(--radius-full) bg-(--color-background-muted)">
										<div className="h-full bg-(--color-accent)" style={{ width: `${Math.max(0.5, (part.bytes / report.bytes) * 100)}%` }} />
									</div>
								</li>
							))}
						</ul>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Fonts" />
						<p className="text-sm text-(--color-text-primary)">{fontVerdict(report.fonts)}</p>
						<TablePreview
							caption="Fonts in the PDF"
							labels={["Font", "Type", "Embedded", "Size", "Text on"]}
							rows={report.fonts.map((font) => [font.name, font.type, fontState(font), font.bytes ? sizeLabel(font.bytes) : "", font.pages.length ? pagesLabel(font.pages, report.pages) : "no page"])}
							empty=""
						/>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Colors" />
						<p className="text-sm text-(--color-text-primary)">{colorVerdict(report.colors)}</p>
						<TablePreview
							caption="Color systems in the PDF"
							labels={["Color system", "Used for", "Where"]}
							rows={report.colors.map((color) => [color.label, color.uses.join(", "), pagesLabel(color.pages, report.pages)])}
							empty=""
						/>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Images" subtitle={report.images.length ? "Largest first. ppi is the resolution at the size the picture is shown." : undefined} />
						<TablePreview
							caption="Images in the PDF, largest first"
							labels={["Pixels", "Size", "Resolution", "Color", "Format", "Where"]}
							rows={report.images.map((image) => [`${image.width} × ${image.height}`, sizeLabel(image.bytes), image.ppi === null ? "not shown" : `${image.ppi} ppi`, image.color, image.format, pagesLabel(image.pages, report.pages)])}
							empty="No pictures in this PDF."
						/>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
