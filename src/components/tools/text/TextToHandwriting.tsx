"use client";

import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ErrorNote, NoteList, ResultHeader, saveFile, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { drawPage, FONTS, type FontName, geometry, INKS, layout, PAGE, pagesOf, type Paper, type Sheet, type Word } from "@/lib/text/handwriting";

const SAMPLE = `Dear Meera,

Thank you for lending me your physics notes. I have copied chapters 4 and 5 and will bring the notebook back on Monday.

The part about lenses was much clearer than in our textbook. Could you also show me how you drew the ray diagrams?

See you soon,
Arjun`;

const sheets = new Map<string, Promise<void>>();

/** Adds the style sheet of one font once. The font file itself loads when it is asked for. */
function addStyleSheet(font: string): Promise<void> {
	const known = sheets.get(font);
	if (known) return known;
	const ready = new Promise<void>((resolve, reject) => {
		const link = document.createElement("link");
		link.rel = "stylesheet";
		link.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, "+")}&display=swap`;
		link.onload = () => resolve();
		link.onerror = () => {
			sheets.delete(font);
			link.remove();
			reject(new Error("font"));
		};
		document.head.appendChild(link);
	});
	sheets.set(font, ready);
	return ready;
}

/** Loads the parts of the font that the text needs and returns the letters it does not have. */
async function loadFont(font: string, text: string): Promise<string[]> {
	await addStyleSheet(font);
	const name = `40px "${font}"`;
	const faces = await document.fonts.load(name, `a ${text}`);
	if (!faces.length) throw new Error("font");
	const letters = [...new Set(text.replace(/\s/g, ""))].slice(0, 400);
	const found = await Promise.all(letters.map((letter) => document.fonts.load(name, letter)));
	return letters.filter((letter, i) => found[i].length === 0 && /[\p{L}\p{N}]/u.test(letter));
}

export default function TextToHandwriting() {
	const [text, setText] = useState(SAMPLE);
	const [font, setFont] = useState<FontName>("Caveat");
	const [paper, setPaper] = useState<Paper>("margin");
	const [ink, setInk] = useState<keyof typeof INKS>("blue");
	const [gap, setGap] = useState(9);
	const [size, setSize] = useState(85);
	const [uneven, setUneven] = useState(true);
	const [at, setAt] = useState(0);
	const [pages, setPages] = useState<Word[][][]>([]);
	const [missing, setMissing] = useState<string[]>([]);
	const [failed, setFailed] = useState(false);
	const [busy, setBusy] = useState("");
	const [error, setError] = useState("");
	const canvas = useRef<HTMLCanvasElement>(null);
	const settled = useDeferredValue(text);
	const sheet = useMemo<Sheet>(() => ({ paper, gap, size, ink, font, uneven }), [paper, gap, size, ink, font, uneven]);

	useEffect(() => {
		let current = true;
		const place = () => {
			const ctx = canvas.current?.getContext("2d");
			if (!ctx || !current) return;
			const { width, rows, fontSize } = geometry({ paper, gap, size });
			ctx.font = `${fontSize}px "${font}", cursive`;
			setPages(pagesOf(layout(settled, (part) => ctx.measureText(part).width, width), rows));
		};
		loadFont(font, settled)
			.then((letters) => {
				if (!current) return;
				setMissing(letters);
				setFailed(false);
			})
			.catch(() => current && setFailed(true))
			.finally(place);
		return () => {
			current = false;
		};
	}, [settled, font, paper, gap, size]);

	const page = Math.min(at, Math.max(0, pages.length - 1));
	useEffect(() => {
		const ctx = canvas.current?.getContext("2d");
		if (ctx) drawPage(ctx, pages[page] ?? [], page, sheet);
	}, [pages, page, sheet]);

	const image = (index: number, type: string) =>
		new Promise<Blob>((resolve, reject) => {
			const copy = document.createElement("canvas");
			copy.width = PAGE.width;
			copy.height = PAGE.height;
			const ctx = copy.getContext("2d");
			if (!ctx) return reject(new Error("canvas"));
			drawPage(ctx, pages[index], index, sheet);
			copy.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("canvas"))), type, 0.92);
		});

	const run = async (job: () => Promise<void>) => {
		setError("");
		try {
			await job();
		} catch {
			setError("The file could not be made. The browser may be short of memory: try with less text.");
		} finally {
			setBusy("");
		}
	};
	const savePng = () => run(async () => saveFile(await image(page, "image/png"), `handwriting-page-${page + 1}.png`, "image/png"));
	const savePdf = () =>
		run(async () => {
			setBusy("Making the PDF");
			const { PDFDocument } = await import("pdf-lib");
			const pdf = await PDFDocument.create();
			for (let i = 0; i < pages.length; i++) {
				setBusy(`Page ${i + 1} of ${pages.length}`);
				const picture = await pdf.embedJpg(await (await image(i, "image/jpeg")).arrayBuffer());
				pdf.addPage([595.28, 841.89]).drawImage(picture, { x: 0, y: 0, width: 595.28, height: 841.89 });
			}
			saveFile((await pdf.save()) as BlobPart, "handwriting.pdf", "application/pdf");
		});

	const hindi = missing.some((letter) => /\p{Script=Devanagari}/u.test(letter));
	const notes = [
		...(failed ? ["The handwriting font did not load, so the page shows another font. Check the connection, or allow fonts.googleapis.com and fonts.gstatic.com, then choose the font again."] : []),
		...(missing.length ? [`${font} has no letters for ${missing.slice(0, 12).join(" ")}${missing.length > 12 ? " and others" : ""}. They are drawn in a font of this device.${hindi ? " Kalam has Hindi letters." : ""}`] : []),
	];
	const empty = !text.trim();

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your text" fieldId="handwriting-text">
					<Textarea id="handwriting-text" value={text} onChange={(event) => setText(event.target.value)} className="min-h-48" placeholder="Type or paste the text to write by hand" />
				</ToolField>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>Pen and paper</ToolSectionTitle>
				<div className="grid gap-4 sm:grid-cols-3">
					<SelectField label="Handwriting" value={font} onChange={setFont} options={FONTS.map(({ id, label }) => ({ value: id, label }))} />
					<SelectField label="Paper" value={paper} onChange={setPaper} options={[{ value: "margin", label: "Lined with a margin" }, { value: "lines", label: "Lined" }, { value: "grid", label: "Squared" }, { value: "plain", label: "Plain" }]} />
					<SelectField label="Ink" value={ink} onChange={setInk} options={[{ value: "blue", label: "Blue" }, { value: "navy", label: "Dark blue" }, { value: "black", label: "Black" }, { value: "red", label: "Red" }, { value: "green", label: "Green" }]} />
				</div>
				<div className="grid gap-4 sm:grid-cols-2">
					<ToolField label={`Line spacing: ${gap} mm`}>
						<Slider aria-label="Line spacing in millimetres" value={[gap]} onValueChange={([value]) => setGap(value)} min={6} max={15} step={0.5} />
					</ToolField>
					<ToolField label={`Letter size: ${size}% of the line`}>
						<Slider aria-label="Letter size in percent of the line spacing" value={[size]} onValueChange={([value]) => setSize(value)} min={50} max={130} step={5} />
					</ToolField>
				</div>
				<SwitchRow id="handwriting-uneven" label="Slightly uneven" hint="Moves each word a little, so equal words do not sit exactly alike." checked={uneven} onChange={setUneven} />
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="A4 page">
					<Button type="button" size="sm" disabled={empty || !!busy || !pages.length} onClick={savePdf}>
						<Download className="h-3.5 w-3.5" aria-hidden="true" /> {busy || (pages.length > 1 ? `PDF of all ${pages.length} pages` : "Download PDF")}
					</Button>
					<Button type="button" size="sm" variant="outline" disabled={empty || !!busy || !pages.length} onClick={savePng}>
						<Download className="h-3.5 w-3.5" aria-hidden="true" /> {pages.length > 1 ? "PNG of this page" : "Download PNG"}
					</Button>
				</ResultHeader>
				{error && <ErrorNote>{error}</ErrorNote>}
				<div role="status">
					<NoteList notes={notes} />
				</div>
				{pages.length > 1 && (
					<div className="flex items-center justify-center gap-3">
						<Button type="button" size="sm" variant="outline" disabled={page === 0} onClick={() => setAt(page - 1)} aria-label="Page before">
							<ChevronLeft className="h-4 w-4" aria-hidden="true" />
						</Button>
						<span role="status" className="text-sm text-(--color-text-secondary)">
							Page {page + 1} of {pages.length}
						</span>
						<Button type="button" size="sm" variant="outline" disabled={page >= pages.length - 1} onClick={() => setAt(page + 1)} aria-label="Next page">
							<ChevronRight className="h-4 w-4" aria-hidden="true" />
						</Button>
					</div>
				)}
				<canvas ref={canvas} width={PAGE.width} height={PAGE.height} role="img" aria-label={`Page ${page + 1} with your text in the handwriting font ${font}`} className="mx-auto block h-auto w-full max-w-2xl rounded-lg border border-(--color-border)" />
			</ToolPanel>
		</ToolShell>
	);
}
