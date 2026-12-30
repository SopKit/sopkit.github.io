"use client";

import { useEffect, useState } from "react";
import { FileCode2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ToolDropzone, ToolField, ToolModeTabs, ToolPanel, ToolPreviewFrame, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, ErrorNote, PdfResultPanel, RunButton, usePdfJob } from "./pdf-parts";

const SAMPLE = `<h1>Price list</h1>
<p>Valid from <strong>1 March</strong>. Prices include tax.</p>
<table>
  <tr><th>Item</th><th>Price</th></tr>
  <tr><td>Notebook, 200 pages</td><td>60</td></tr>
  <tr><td>Gel pen, blue</td><td>10</td></tr>
</table>
<style>
  body { font-family: sans-serif; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #999; padding: 8px; text-align: left; }
</style>`;
const SIZES: Record<string, [number, number]> = { "A4 upright": [595.28, 841.89], "A4 sideways": [841.89, 595.28], "US Letter upright": [612, 792], "US Letter sideways": [792, 612] };
const MARGINS: Record<string, number> = { None: 0, "Small (10 mm)": 28.35, "Normal (15 mm)": 42.52, "Wide (25 mm)": 70.87 };

export default function HTMLToPDF() {
	const { busy, error, result, clear, start } = usePdfJob();
	const [way, setWay] = useState("code");
	const [html, setHtml] = useState(SAMPLE);
	const [name, setName] = useState("");
	const [size, setSize] = useState("A4 upright");
	const [margin, setMargin] = useState("Normal (15 mm)");
	const [step, setStep] = useState("");
	const [outside, setOutside] = useState(0);

	useEffect(() => {
		let stale = false;
		const timer = setTimeout(async () => {
			const { outsideFiles } = await import("@/lib/pdf/html-pages");
			if (!stale) setOutside(outsideFiles(html));
		}, 400);
		return () => {
			stale = true;
			clearTimeout(timer);
		};
	}, [html]);

	const change = (text: string) => {
		clear();
		setHtml(text);
	};
	const setup = () => ({ width: SIZES[size][0], height: SIZES[size][1], margin: MARGINS[margin] });
	const run = () =>
		start(async () => {
			const [{ htmlToPages }, { fileStem, pagesWord }] = await Promise.all([import("@/lib/pdf/html-pages"), import("@/lib/pdf/open-pdf")]);
			const title = new DOMParser().parseFromString(html, "text/html").title.trim();
			setStep("Drawing the page");
			const done = await htmlToPages(html, setup(), { title, progress: setStep });
			return {
				blob: new Blob([done.bytes as BlobPart], { type: "application/pdf" }),
				name: `${name ? fileStem(name) : "page"}.pdf`,
				summary: `${pagesWord(done.pages)}. The words can be searched and copied${done.unsearchable ? `, except ${done.unsearchable === 1 ? "one word" : `${done.unsearchable} words`} in scripts such as Arabic or Hebrew. "Print from the browser" keeps those as text too` : ""}.`,
			};
		}, "The HTML could not be converted.");
	const print = async () => {
		clear();
		try {
			const { printHtml } = await import("@/lib/pdf/html-pages");
			await printHtml(html, setup());
		} catch (cause) {
			clear(cause instanceof Error ? cause.message : "The print window could not be opened.");
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="HTML" />
				<ToolModeTabs
					tabs={[
						{ value: "code", label: "Type or paste" },
						{ value: "file", label: "Open a file" },
					]}
					value={way}
					ariaLabel="Where the HTML comes from"
					onChange={setWay}
				/>
				{way === "file" ? (
					<ToolDropzone
						title={name || "Drop an HTML file here or click to choose"}
						subtitle="One .html or .htm file with its styles inside"
						accept=".html,.htm,text/html"
						onFiles={async ([file]) => {
							change(await file.text());
							setName(file.name);
							setWay("code");
						}}
					/>
				) : (
					<ToolField label={name ? `HTML code of ${name}` : "HTML code"}>
						<Textarea rows={12} spellCheck={false} className="font-mono text-sm" value={html} onChange={(event) => change(event.target.value)} />
					</ToolField>
				)}
				{outside > 0 && (
					<p className="text-sm text-(--color-text-secondary)">
						{outside === 1 ? "One picture or style sheet is" : `${outside} pictures or style sheets are`} linked from another address and will be missing. Only what is inside the HTML itself is used.
					</p>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Page" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Choice
						id="html-size"
						label="Page size"
						value={size}
						options={Object.keys(SIZES)}
						onChange={(next) => {
							clear();
							setSize(next);
						}}
					/>
					<Choice
						id="html-margin"
						label="Margins"
						value={margin}
						options={Object.keys(MARGINS)}
						onChange={(next) => {
							clear();
							setMargin(next);
						}}
					/>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Preview" />
				<ToolPreviewFrame className="p-0">
					<iframe
						title="Preview of the HTML"
						sandbox=""
						className="block h-80 w-full bg-white"
						srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'"><style>html{background:#fff;color-scheme:light}body{margin:16px}img{max-width:100%}</style>${html}`}
					/>
				</ToolPreviewFrame>
			</ToolPanel>
			<div className="flex flex-wrap gap-3">
				<RunButton busy={busy} busyLabel={`${step}...`} disabled={!html.trim()} icon={<FileCode2 className="h-4 w-4" aria-hidden="true" />} onClick={run}>
					Make PDF
				</RunButton>
				<Button type="button" size="lg" variant="outline" disabled={!html.trim()} onClick={print}>
					<Printer className="h-4 w-4" aria-hidden="true" /> Print from the browser
				</Button>
			</div>
			<ErrorNote message={error} />
			<PdfResultPanel title="Your PDF" result={result} />
		</ToolShell>
	);
}
