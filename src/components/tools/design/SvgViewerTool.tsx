"use client";

import { Minus, Plus, ShieldAlert, ShieldCheck } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SaveButton, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cleanSvg, inspectSvg, type OpenedSvg, openSvg, type SvgReport } from "@/lib/svg/inspect";
import { cn } from "@/lib/utils";

const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100">
  <style>
    .sky { fill: #0ea5e9 }
    .hill { fill: #16a34a }
  </style>
  <rect class="sky" width="160" height="100" rx="8"/>
  <circle cx="120" cy="30" r="14" fill="#fde047"/>
  <path class="hill" d="M0 100V78q40-34 80-8t80-14v36a8 8 0 0 1-8 8z"/>
</svg>`;

const GROUNDS = [
	{ value: "checker", label: "Checkerboard" },
	{ value: "white", label: "White" },
	{ value: "black", label: "Black" },
];
const ZOOMS = [0.25, 0.5, 1, 2, 4, 8, 16];

const bytes = (text: string) => new Blob([text]).size;
const showBytes = (count: number) => (count < 1024 ? `${count} bytes` : `${(count / 1024).toFixed(1)} KB`);
const tidy = (value: number) => Number(value.toFixed(2)).toLocaleString("en-US");

type State = { opened: OpenedSvg; report: SvgReport; problem?: undefined } | { opened?: undefined; report?: undefined; problem: string };

function read(source: string): State {
	try {
		const opened = openSvg(source);
		return { opened, report: inspectSvg(opened.root) };
	} catch (error) {
		return { problem: error instanceof Error ? error.message : String(error) };
	}
}

export default function SvgViewerTool() {
	const [source, setSource] = useState(SAMPLE);
	const [name, setName] = useState("picture.svg");
	const [zoom, setZoom] = useState<number | null>(null);
	const [ground, setGround] = useState("checker");
	const [url, setUrl] = useState("");
	const settled = useDeferredValue(source);
	const { opened, report, problem } = useMemo(() => read(settled), [settled]);

	// An <img> never runs scripts of an SVG and never lets it load anything, so the original can be shown as it is.
	const drawn = opened?.source;
	useEffect(() => {
		if (!drawn) {
			setUrl("");
			return;
		}
		const next = URL.createObjectURL(new Blob([drawn], { type: "image/svg+xml" }));
		setUrl(next);
		return () => URL.revokeObjectURL(next);
	}, [drawn]);

	const openFile = async ([file]: File[]) => {
		if (!file) return;
		setName(file.name);
		setZoom(null);
		const buffer = new Uint8Array(await file.arrayBuffer());
		// .svgz files are gzip data.
		if (buffer[0] === 0x1f && buffer[1] === 0x8b) {
			try {
				setSource(await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
				return;
			} catch {
				setSource("");
				return;
			}
		}
		setSource(new TextDecoder().decode(buffer));
	};

	const step = (direction: 1 | -1) => {
		const from = zoom ?? 1;
		const next = direction > 0 ? ZOOMS.find((value) => value > from) : [...ZOOMS].reverse().find((value) => value < from);
		if (next) setZoom(next);
	};

	return (
		<>
			<ToolPanel>
				<ToolDropzone title="Drop an SVG here, or click to choose" subtitle="SVG and SVGZ files" accept="image/svg+xml,.svg,.svgz" className="p-5" onFiles={(files) => void openFile(files)} />
			</ToolPanel>

			{problem && <ErrorNote>{problem}</ErrorNote>}

			{report && opened && (
				<>
					<ToolPanel>
						<div className="flex flex-wrap items-end justify-between gap-3">
							<div className="flex items-center gap-2">
								<Button type="button" size="sm" variant="outline" aria-label="Zoom out" disabled={zoom === ZOOMS[0]} onClick={() => step(-1)}>
									<Minus className="h-4 w-4" aria-hidden="true" />
								</Button>
								<span className="min-w-12 text-center text-sm tabular-nums text-(--color-text-primary)" aria-live="polite">
									{zoom === null ? "Fit" : `${zoom * 100}%`}
								</span>
								<Button type="button" size="sm" variant="outline" aria-label="Zoom in" disabled={zoom === ZOOMS[ZOOMS.length - 1]} onClick={() => step(1)}>
									<Plus className="h-4 w-4" aria-hidden="true" />
								</Button>
								<Button type="button" size="sm" variant="outline" disabled={zoom === null} onClick={() => setZoom(null)}>
									Fit
								</Button>
							</div>
							<SelectField label="Background" value={ground} onChange={setGround} options={GROUNDS} className="w-44" />
						</div>
						<section
							aria-label="Picture"
							tabIndex={0}
							className={cn("h-80 overflow-auto rounded-(--radius-container) border border-(--color-border) p-4 focus-visible:outline-2 focus-visible:outline-(--color-accent)", ground === "checker" && "sopkit-checker", zoom === null && "flex items-center justify-center")}
							style={ground === "checker" ? undefined : { backgroundColor: ground }}
						>
							{url && (
								// eslint-disable-next-line @next/next/no-img-element
								<img src={url} alt={report.title || `Preview of ${name}`} className={zoom === null ? "h-full w-full object-contain" : "max-w-none"} style={zoom === null ? undefined : { width: report.width * zoom, height: report.height * zoom }} />
							)}
						</section>
					</ToolPanel>

					<ToolPanel>
						<ResultHeader title="What is in the file" />
						<dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
							{[
								["Size on a page", `${tidy(report.width)} × ${tidy(report.height)} px, from ${report.sizeFrom === "browser default" ? "the browser default" : report.sizeFrom}`],
								["viewBox", report.viewBox ?? "none"],
								["width and height", `${report.widthAttribute ?? "none"} and ${report.heightAttribute ?? "none"}`],
								["File size", showBytes(bytes(settled))],
								["Elements", `${report.total}: ${report.elements.slice(0, 12).map(([element, count]) => `${count} ${element}`).join(", ")}${report.elements.length > 12 ? " and more" : ""}`],
								["Title", report.title || "none"],
							].map(([term, detail]) => (
								<div key={term} className="min-w-0">
									<dt className="text-xs text-(--color-text-secondary)">{term}</dt>
									<dd className="break-words text-(--color-text-primary)">{detail}</dd>
								</div>
							))}
						</dl>
						{report.colors.length > 0 && (
							<div className="space-y-2">
								<p className="text-xs text-(--color-text-secondary)">Colors written in the file ({report.colors.length})</p>
								<ul className="flex flex-wrap gap-2">
									{report.colors.slice(0, 24).map((color) => (
										<li key={color} className="flex items-center gap-1.5 rounded-full border border-(--color-border) px-2.5 py-1 font-mono text-xs text-(--color-text-primary)">
											<span className="h-3.5 w-3.5 rounded-full border border-(--color-border)" style={{ backgroundColor: color }} aria-hidden="true" />
											{color}
										</li>
									))}
								</ul>
							</div>
						)}
						<NoteList notes={[...opened.fixes, ...report.notes]} />
					</ToolPanel>

					<ToolPanel>
						<ResultHeader title="Safe to put in a web page?" />
						<div role="status" className="flex items-start gap-2 text-sm text-(--color-text-primary)">
							{report.risks.length > 0 ? <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" /> : <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />}
							<div className="min-w-0 space-y-1">
								<p>{report.risks.length > 0 ? "Clean it first. Pasted into HTML, this file could run code or contact other servers. The preview above runs and loads nothing." : "No scripts, event code, embedded HTML or outside addresses were found."}</p>
								{report.risks.length > 0 && (
									<ul className="list-disc break-words pl-5">
										{report.risks.map((risk) => (
											<li key={risk}>{risk}</li>
										))}
									</ul>
								)}
							</div>
						</div>
						<div className="flex flex-wrap gap-2">
							<SaveButton content={cleanSvg(opened.root)} name={name.replace(/\.svgz?$/i, "") + "-clean.svg"} type="image/svg+xml" label="Download cleaned SVG" />
							<CopyButton text={`data:image/svg+xml,${encodeURIComponent(cleanSvg(opened.root)).replace(/%20/g, " ").replace(/%3D/g, "=").replace(/%3A/g, ":").replace(/%2F/g, "/").replace(/'/g, "%27")}`} label="Copy as data URI" />
						</div>
					</ToolPanel>
				</>
			)}

			<ToolPanel>
				<ToolField label="SVG code" fieldId="svg-code" hint="Change the code and the picture follows.">
					<Textarea id="svg-code" value={source} rows={10} spellCheck={false} autoCapitalize="off" onChange={(event) => setSource(event.target.value)} className="font-mono text-sm" />
				</ToolField>
				<div className="flex flex-wrap gap-2">
					<CopyButton text={source} label="Copy code" />
					<Button type="button" size="sm" variant="ghost" onClick={() => setSource("")}>
						Clear
					</Button>
					<Button type="button" size="sm" variant="ghost" onClick={() => setSource(SAMPLE)}>
						Example
					</Button>
				</div>
			</ToolPanel>
		</>
	);
}
