"use client";

import * as React from "react";
import { Download, ImagePlus, Loader2, Printer, X } from "lucide-react";
import { ToolDropzone, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import { docFileName, type DocModel, type DocTable, type PaperSize } from "@/lib/business/doc-model";

/**
 * Paper look of a business document. Everything is scoped to .sk-doc and uses
 * fixed ink-on-white colours, so the preview matches the printed page in dark
 * mode too. The same rules are copied into the print frame.
 */
const DOC_CSS = `
.sk-doc{container-type:inline-size;background:#fff;color:#17191d;font:13px/1.45 Arial,Helvetica,"Noto Sans","Noto Sans Devanagari",sans-serif;text-align:left}
.sk-doc *{box-sizing:border-box;border-color:#d3d6da}
.sk-doc p,.sk-doc h2,.sk-doc h3{margin:0;color:inherit}
.sk-doc .muted{color:#5b6068}
.sk-doc .pre{white-space:pre-line;overflow-wrap:anywhere}
.sk-doc .head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px 24px;padding-bottom:16px;border-bottom:2px solid #17191d}
.sk-doc .head>div{flex:1 1 230px;min-width:0}
.sk-doc .logo{display:block;max-width:200px;max-height:64px;margin-bottom:8px;object-fit:contain}
.sk-doc .sender{font-size:17px;font-weight:700;overflow-wrap:anywhere}
.sk-doc .title{font-size:27px;line-height:1.1;font-weight:700;letter-spacing:-.01em}
.sk-doc .small{font-size:11px}
.sk-doc .meta{margin:10px 0 0;display:grid;grid-template-columns:auto 1fr;gap:3px 14px}
.sk-doc .meta dt{margin:0;color:#5b6068}
.sk-doc .meta dd{margin:0;font-weight:700;overflow-wrap:anywhere}
.sk-doc .parties{display:flex;flex-wrap:wrap;gap:14px 24px;padding:14px 0 18px}
.sk-doc .parties>div{flex:1 1 200px;min-width:0}
.sk-doc .strong{font-weight:700;font-size:14px;overflow-wrap:anywhere}
.sk-doc .scroll{overflow-x:auto}
.sk-doc table{width:100%;border-collapse:collapse;font-size:12px;color:inherit}
.sk-doc thead{display:table-header-group}
.sk-doc th{background:#f0f2f4;color:#17191d;font-weight:700;padding:7px 8px;text-align:left;vertical-align:bottom}
.sk-doc td{padding:7px 8px;border-bottom:1px solid #d3d6da;vertical-align:top;overflow-wrap:anywhere}
.sk-doc tr{break-inside:avoid}
.sk-doc .r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.sk-doc .totals{margin:12px 0 0 auto;max-width:330px;break-inside:avoid}
.sk-doc .totals div{display:flex;justify-content:space-between;gap:16px;padding:4px 8px}
.sk-doc .totals .due{background:#f0f2f4;font-weight:700;font-size:15px;padding:8px}
.sk-doc .block{margin-top:16px;break-inside:avoid}
.sk-doc .signs{display:flex;flex-wrap:wrap;gap:24px;margin-top:56px;break-inside:avoid}
.sk-doc .signs div{flex:1 1 180px;border-top:1px solid #17191d;padding-top:5px}
.sk-doc .signs.one{justify-content:flex-end}
.sk-doc .signs.one div{flex:0 1 280px}
@container (max-width:460px){.sk-doc .title{font-size:23px}.sk-doc table{font-size:10px}.sk-doc th,.sk-doc td{padding:5px 3px;overflow-wrap:break-word}.sk-doc th.r{white-space:normal}.sk-doc .wide table{min-width:480px}}
`;

function SheetTable({ table, className }: { table: DocTable; className?: string }) {
	const total = table.columns.reduce((sum, c) => sum + c.width, 0);
	return (
		<div className={`scroll ${className ?? ""} ${table.columns.length > 6 ? "wide" : ""}`}>
			<table>
				<thead>
					<tr>
						{table.columns.map((c) => (
							<th key={c.label} scope="col" className={c.align === "right" ? "r" : undefined} style={{ width: `${(c.width / total) * 100}%` }}>
								{c.label}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{table.rows.map((row, index) => (
						<tr key={index}>
							{table.columns.map((c, i) => (
								<td key={c.label} className={c.align === "right" ? "r" : undefined}>
									{row[i]}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export function DocumentSheet({ model, ref }: { model: DocModel; ref?: React.Ref<HTMLDivElement> }) {
	return (
		<div ref={ref} className="sk-doc">
			<div className="head">
				<div>
					{model.logo && (
						// eslint-disable-next-line @next/next/no-img-element
						<img className="logo" src={model.logo} alt={`${model.from.name || "Business"} logo`} />
					)}
					{model.from.label && <p className="small muted">{model.from.label}</p>}
					<p className="sender">{model.from.name}</p>
					<p className="pre muted">{model.from.details}</p>
				</div>
				<div>
					<h2 className="title">{model.title}</h2>
					{model.subtitle && <p className="small muted">{model.subtitle}</p>}
					<dl className="meta">
						{model.meta.map(([label, value]) => (
							<React.Fragment key={label}>
								<dt>{label}</dt>
								<dd>{value}</dd>
							</React.Fragment>
						))}
					</dl>
				</div>
			</div>
			<div className="parties">
				{model.parties.map((party) => (
					<div key={party.label}>
						<p className="small muted">{party.label}</p>
						{party.name && <p className="strong">{party.name}</p>}
						<p className="pre">{party.details}</p>
					</div>
				))}
			</div>
			<SheetTable table={model.items} className="items" />
			<div className="totals">
				{model.totals.map((total) => (
					<div key={total.label} className={total.strong ? "due" : undefined}>
						<span>{total.label}</span>
						<span className="r">{total.value}</span>
					</div>
				))}
			</div>
			{model.words && <p className="block">{model.words}</p>}
			{model.summary && (
				<div className="block">
					<h3 className="small muted">{model.summary.title}</h3>
					<SheetTable table={model.summary} />
				</div>
			)}
			{model.blocks
				.filter((block) => block.text.trim())
				.map((block) => (
					<div key={block.title} className="block">
						<h3 className="small muted">{block.title}</h3>
						<p className="pre">{block.text}</p>
					</div>
				))}
			{model.signatures.length > 0 && (
				<div className={model.signatures.length === 1 ? "signs one" : "signs"}>
					{model.signatures.map((label) => (
						<div key={label} className="small muted">
							{label}
						</div>
					))}
				</div>
			)}
			{model.footnote && <p className="block small pre">{model.footnote}</p>}
		</div>
	);
}

/** Prints only the document: the sheet is copied into a hidden frame with its own page size. */
function printSheet(sheet: HTMLElement, fileName: string, paper: PaperSize) {
	const frame = document.createElement("iframe");
	frame.title = "Print";
	frame.setAttribute("aria-hidden", "true");
	frame.dataset.printFrame = "true";
	frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
	const pageTitle = document.title;
	const done = () => {
		document.title = pageTitle;
		// Safari reads the frame after the dialog opens, so give it time.
		setTimeout(() => frame.remove(), 1000);
	};
	frame.onload = () => {
		const view = frame.contentWindow;
		if (!view) return;
		view.addEventListener("afterprint", done, { once: true });
		// Browsers suggest the title of the page as the PDF file name.
		document.title = fileName;
		view.focus();
		view.print();
		setTimeout(() => {
			if (document.title === fileName) document.title = pageTitle;
		}, 60_000);
	};
	const holder = document.createElement("title");
	holder.textContent = fileName;
	frame.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8">${holder.outerHTML}<style>@page{size:${paper};margin:14mm}html,body{margin:0;background:#fff}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}${DOC_CSS}</style></head><body>${sheet.outerHTML}</body></html>`;
	document.body.appendChild(frame);
}

interface DocumentOutputProps {
	toolId: string;
	model: DocModel;
	paper: PaperSize;
	problems: string[];
	/** What the export buttons wait for; false lets a draft be printed with open problems. */
	blockOnProblems?: boolean;
	problemsTitle?: string;
	children?: React.ReactNode;
}

/** Preview, open problems and the two export buttons shared by all document tools. */
export function DocumentOutput({ toolId, model, paper, problems, blockOnProblems = true, problemsTitle, children }: DocumentOutputProps) {
	const sheetRef = React.useRef<HTMLDivElement>(null);
	const [busy, setBusy] = React.useState(false);
	const [error, setError] = React.useState("");
	const [status, setStatus] = React.useState("");
	const blocked = blockOnProblems && problems.length > 0;
	const fileName = docFileName(model.title, model.meta[0]?.[1] ?? "");

	React.useEffect(() => {
		setError("");
		setStatus("");
	}, [model]);

	const download = async () => {
		setBusy(true);
		setError("");
		setStatus("");
		trackToolAction(toolId, "start");
		try {
			const { renderDocPdf } = await import("@/lib/business/doc-pdf");
			const bytes = await renderDocPdf(model, paper);
			const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
			const link = document.createElement("a");
			link.href = url;
			link.download = `${fileName}.pdf`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			setTimeout(() => URL.revokeObjectURL(url), 15_000);
			setStatus(`Saved ${fileName}.pdf`);
			trackToolAction(toolId, "download", { format: "pdf" });
		} catch (caught) {
			const explained = caught instanceof Error && caught.name === "UnsupportedTextError";
			setError(explained ? caught.message : "The PDF could not be made. Try again, or use Print / Save as PDF.");
			trackToolAction(toolId, "error", { errorType: caught instanceof Error ? caught.name : "Error" });
		} finally {
			setBusy(false);
		}
	};

	return (
		<ToolPanel>
			<ToolSectionTitle title="Preview and save" subtitle="The preview updates as you type and shows what will be printed." />
			{problems.length > 0 && (
				<div role="alert" className="rounded-xl border border-(--color-border-emphasized) bg-(--color-background-muted) px-4 py-3 text-sm text-(--color-text-primary)">
					<p className="font-semibold">{problemsTitle ?? "Fix these before you save"}</p>
					<ul className="mt-1.5 list-disc space-y-1 pl-5">
						{problems.map((problem) => (
							<li key={problem}>{problem}</li>
						))}
					</ul>
				</div>
			)}
			<div className="flex flex-wrap items-center gap-3">
				<Button type="button" disabled={blocked || busy} onClick={() => void download()}>
					{busy ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
					Download PDF
				</Button>
				<Button
					type="button"
					variant="outline"
					disabled={blocked}
					onClick={() => {
						if (sheetRef.current) printSheet(sheetRef.current, fileName, paper);
						trackToolAction(toolId, "complete");
					}}
				>
					<Printer className="h-4 w-4" aria-hidden="true" />
					Print / Save as PDF
				</Button>
				{children}
			</div>
			<p role="status" className="text-sm text-(--color-text-secondary) empty:hidden">
				{status}
			</p>
			{error && (
				<p role="alert" className="text-sm text-(--color-text-error)">
					{error}
				</p>
			)}
			<style>{DOC_CSS}</style>
			<div className="rounded-xl border border-(--color-border) bg-white p-3 sm:p-8">
				<DocumentSheet model={model} ref={sheetRef} />
			</div>
		</ToolPanel>
	);
}

/** Optional logo. Anything that is not a PNG or JPEG is redrawn as PNG so the PDF can hold it. */
export function LogoField({ logo, onChange }: { logo: string; onChange: (dataUrl: string) => void }) {
	const [error, setError] = React.useState("");

	const load = async (file: File | undefined) => {
		if (!file) return;
		setError("");
		if (!file.type.startsWith("image/")) {
			setError("Choose an image file, for example PNG, JPG or SVG.");
			return;
		}
		if (file.size > 5 * 1024 * 1024) {
			setError("The logo file is larger than 5 MB. Choose a smaller one.");
			return;
		}
		const url = URL.createObjectURL(file);
		try {
			const image = new Image();
			image.src = url;
			await image.decode();
			const scale = Math.min(1, 800 / Math.max(image.naturalWidth || 400, image.naturalHeight || 200));
			const canvas = document.createElement("canvas");
			canvas.width = Math.max(1, Math.round((image.naturalWidth || 400) * scale));
			canvas.height = Math.max(1, Math.round((image.naturalHeight || 200) * scale));
			const context = canvas.getContext("2d");
			if (!context) throw new Error("no canvas");
			context.drawImage(image, 0, 0, canvas.width, canvas.height);
			onChange(canvas.toDataURL("image/png"));
		} catch {
			setError("This image could not be read. Try a PNG or JPG file.");
		} finally {
			URL.revokeObjectURL(url);
		}
	};

	return (
		<div className="space-y-2">
			{logo ? (
				<div className="flex flex-wrap items-center gap-3">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img src={logo} alt="Your logo" className="max-h-12 max-w-40 rounded-xl border border-(--color-border) bg-white object-contain p-1" />
					<Button type="button" variant="outline" size="sm" onClick={() => onChange("")}>
						<X className="h-4 w-4" aria-hidden="true" />
						Remove logo
					</Button>
				</div>
			) : (
				<ToolDropzone
					title="Add a logo (optional)"
					subtitle="PNG, JPG or SVG, up to 5 MB"
					accept="image/*"
					enablePaste={false}
					icon={<ImagePlus aria-hidden="true" className="h-5 w-5 text-(--color-text-primary)" />}
					className="space-y-2 p-4 md:p-4"
					onFiles={(files) => void load(files[0])}
				/>
			)}
			{error && (
				<p role="alert" className="text-sm text-(--color-text-error)">
					{error}
				</p>
			)}
		</div>
	);
}
