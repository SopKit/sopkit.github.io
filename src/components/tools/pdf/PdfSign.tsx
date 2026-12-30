"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PenLine, Plus, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ToolDropzone, ToolField, ToolFileBar, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { cn } from "@/lib/utils";
import { buildStyles, cleanName, detectFonts, type TypedStyle } from "@/lib/signature/fonts";
import { createFile, drawnSource, typedSource } from "@/lib/signature/render";
import { EMPTY_HISTORY, pushHistory, undo } from "@/lib/signature/strokes";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import PdfStage, { type StageBox } from "./PdfStage";
import SignaturePad from "./SignaturePad";
import { readSignature, type SignaturePicture } from "./signature-picture";
import { usePdfView } from "./usePdfView";

const INKS = [
	{ name: "Black", value: "#111111" },
	{ name: "Blue", value: "#1d3fb8" },
];
const PEN = { width: 9, variable: true };
/** Used when the device has no handwriting font at all. */
const PLAIN: TypedStyle = { id: "plain", family: "Georgia", label: "Italic", slant: 14, stretch: 100, boldness: 0 };
const cssFamily = (family: string) => (family === "cursive" || family === "casual" ? family : `"${family}", cursive`);

export default function PdfSign() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [way, setWay] = useState("draw");
	const [history, setHistory] = useState(EMPTY_HISTORY);
	const [ink, setInk] = useState(INKS[0].value);
	const [name, setName] = useState("");
	const [styles, setStyles] = useState<TypedStyle[]>([]);
	const [styleId, setStyleId] = useState("");
	const [photo, setPhoto] = useState<File | null>(null);
	const [clearPaper, setClearPaper] = useState(true);
	const [signature, setSignature] = useState<(SignaturePicture & { url: string }) | null>(null);
	const [pictureError, setPictureError] = useState("");
	const [page, setPage] = useState(1);
	const [size, setSize] = useState({ width: 595, height: 842 });
	const [box, setBox] = useState<StageBox | null>(null);
	const [pages, setPages] = useState("");
	const style = useMemo(() => styles.find(({ id }) => id === styleId) ?? styles[0] ?? PLAIN, [styles, styleId]);

	useEffect(() => {
		if (way !== "type" || styles.length) return;
		const context = document.createElement("canvas").getContext("2d");
		if (!context) return;
		const found = buildStyles(
			detectFonts((list, sample) => {
				context.font = `72px ${list}`;
				return Math.round(context.measureText(sample).width * 100) / 100;
			}),
		);
		setStyles(found.length ? found.slice(0, 6) : [PLAIN]);
	}, [way, styles.length]);

	// The signature picture follows the pad, the typed name or the chosen file.
	useEffect(() => {
		let stale = false;
		clear();
		const timer = setTimeout(async () => {
			try {
				let next: SignaturePicture | null = null;
				if (way === "picture") {
					if (photo) next = await readSignature(photo, clearPaper);
				} else {
					const source = way === "draw" ? drawnSource(history.present, PEN, ink) : typedSource({ name, family: cssFamily(style.family), slant: style.slant, stretch: style.stretch, boldness: style.boldness, underline: "none", color: ink });
					if (source) {
						const made = await createFile(source, "png", { width: 900, height: null, margin: 6, maxBytes: null, minBytes: null });
						next = { blob: made.blob, ratio: made.height / made.width };
					}
				}
				if (stale) return;
				setPictureError("");
				setSignature(next && { ...next, url: URL.createObjectURL(next.blob) });
			} catch (cause) {
				if (stale) return;
				setSignature(null);
				setPictureError(cause instanceof Error ? cause.message : "The picture could not be read.");
			}
		}, 150);
		return () => {
			stale = true;
			clearTimeout(timer);
		};
	}, [way, history.present, ink, name, style, photo, clearPaper, clear]);
	useEffect(
		() => () => {
			if (signature) URL.revokeObjectURL(signature.url);
		},
		[signature],
	);

	const ratio = signature?.ratio;
	// A new signature keeps its place and width; the first one starts at the lower right.
	const shown = useMemo<StageBox | null>(() => {
		if (!ratio) return null;
		const width = Math.min(box?.width ?? size.width * 0.3, size.width, size.height / ratio);
		const height = width * ratio;
		const x = box ? box.x : size.width * 0.62;
		const y = box ? box.y + box.height - height : size.height * 0.86 - height;
		return { width, height, x: Math.max(0, Math.min(x, size.width - width)), y: Math.max(0, Math.min(y, size.height - height)) };
	}, [ratio, box, size]);

	const place = useCallback(
		([next]: StageBox[]) => {
			clear();
			setBox(next);
		},
		[clear],
	);

	const run = () =>
		start(async () => {
			const [{ openPdf, pagesWord, PdfFileError, fileStem, parsePageList }, { drawPicture }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/place-on-page")]);
			if (!signature || !shown) throw new PdfFileError("Draw, type or choose your signature first.");
			const pdf = await openPdf(file ?? undefined);
			const chosen = parsePageList(pages.trim() || String(page), pageCount);
			const image = await pdf.embedPng(new Uint8Array(await signature.blob.arrayBuffer()));
			for (const index of chosen) drawPicture(pdf.getPage(index), image, shown);
			const bytes = await pdf.save({ updateFieldAppearances: false });
			return {
				blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
				name: `${fileStem(file?.name).replace(/-signed$/, "")}-signed.pdf`,
				summary: chosen.length === 1 ? `Signature placed on page ${chosen[0] + 1}.` : `Signature placed on ${pagesWord(chosen.length)} of ${pageCount}.`,
				startPage: chosen[0] + 1,
			};
		}, "The signature could not be added.");

	const again = () => {
		if (!result) return;
		// Start away from the signature that is already there.
		setBox(null);
		choose([new File([result.blob], result.name, { type: "application/pdf" })]);
	};

	return (
		<ToolShell>
			<PdfFilePanel refused={refused}
				file={file}
				pageCount={pageCount}
				onFiles={(files) => {
					setPage(1);
					setBox(null);
					choose(files);
				}}
				onRemove={remove}
			/>
			<ToolPanel>
				<ToolSectionTitle title="Your signature" />
				<ToolModeTabs
					tabs={[
						{ value: "draw", label: "Draw" },
						{ value: "type", label: "Type" },
						{ value: "picture", label: "Picture" },
					]}
					value={way}
					ariaLabel="How to make the signature"
					onChange={setWay}
				/>
				{way === "draw" && (
					<>
						<SignaturePad strokes={history.present} pen={PEN} color={ink} onStroke={(stroke) => setHistory((h) => pushHistory(h, [...h.present, stroke]))} />
						<div className="flex flex-wrap gap-2">
							<Button type="button" variant="outline" size="sm" disabled={!history.past.length} onClick={() => setHistory(undo)}>
								<Undo2 className="h-4 w-4" aria-hidden="true" /> Undo
							</Button>
							<Button type="button" variant="ghost" size="sm" disabled={!history.present.length} onClick={() => setHistory((h) => pushHistory(h, []))}>
								<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
							</Button>
						</div>
					</>
				)}
				{way === "type" && (
					<>
						<ToolField label="Your name or initials" value={name} maxLength={60} autoComplete="name" onChange={(event) => setName(cleanName(event.target.value))} />
						<div role="group" aria-label="Handwriting style" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
							{styles.map((card) => (
								<button
									key={card.id}
									type="button"
									aria-pressed={style.id === card.id}
									aria-label={`${card.label} style`}
									onClick={() => setStyleId(card.id)}
									className={cn("overflow-hidden rounded-(--radius-container) border-2 bg-white px-3 py-3", style.id === card.id ? "border-(--color-accent)" : "border-(--color-border)")}
								>
									<span className="block truncate text-2xl" style={{ fontFamily: cssFamily(card.family), color: ink, transform: `skewX(${-card.slant}deg) scaleX(${card.stretch / 100})` }}>
										{name || "Your name"}
									</span>
									<span className="block text-xs text-neutral-600">{card.label}</span>
								</button>
							))}
						</div>
						<p className="text-xs text-(--color-text-secondary)">The styles come from the fonts on this device. The name is added as a picture, so it looks the same on every other device.</p>
					</>
				)}
				{way === "picture" && (
					<>
						{photo ? (
							<ToolFileBar className="flex flex-wrap items-center justify-between gap-2">
								<span className="min-w-0 break-all">{photo.name}</span>
								<Button type="button" variant="ghost" size="sm" onClick={() => setPhoto(null)}>
									<Trash2 className="h-4 w-4" aria-hidden="true" /> Remove picture
								</Button>
							</ToolFileBar>
						) : (
							<ToolDropzone title="Drop a photo or scan of your signature" subtitle="Dark ink on plain paper works best" accept="image/*" onFiles={([next]) => setPhoto(next)} />
						)}
						<div className="flex items-center gap-3 text-sm">
							<Switch id="sign-clear" checked={clearPaper} onCheckedChange={setClearPaper} />
							<label htmlFor="sign-clear">Clear the paper background</label>
						</div>
						{signature && (
							<div className="flex justify-center rounded-(--radius-container) border border-(--color-border) bg-white p-3">
								{/* biome-ignore lint/performance/noImgElement: object URL of a picture made on this page */}
								<img src={signature.url} alt="Your signature as it will be added" className="max-h-32 max-w-full" />
							</div>
						)}
					</>
				)}
				{way !== "picture" && (
					<div role="group" aria-label="Ink color" className="flex flex-wrap items-center gap-2">
						{INKS.map((option) => (
							<Button key={option.value} type="button" size="sm" variant={ink === option.value ? "default" : "outline"} aria-pressed={ink === option.value} onClick={() => setInk(option.value)}>
								{option.name} ink
							</Button>
						))}
					</div>
				)}
				<ErrorNote message={pictureError} />
			</ToolPanel>
			{file && view && (
				<ToolPanel>
					<ToolSectionTitle title="Place on the page" />
					<p className="text-sm text-(--color-text-secondary)">
						{shown ? "Drag the signature to its line, or click the page to put it there. Pull the round handle to change its size." : "Make your signature above. It then appears on the page, ready to be moved."}
					</p>
					<PdfStage
						view={view}
						page={page}
						onPage={(next) => {
							clear();
							setPage(next);
						}}
						onSize={setSize}
						draw={false}
						ratio={ratio}
						boxName="Signature"
						boxes={shown ? [shown] : []}
						onBoxes={place}
						// biome-ignore lint/performance/noImgElement: object URL of a picture made on this page
						renderBox={() => <img src={signature?.url} alt="" draggable={false} className="pointer-events-none h-full w-full" />}
					/>
					<ToolField
						label="Pages to sign"
						placeholder={`Only page ${page}`}
						hint="Leave empty for the page shown above. Type 1-5 to put the signature at the same spot on several pages."
						value={pages}
						onChange={(event) => {
							clear();
							setPages(event.target.value);
						}}
					/>
				</ToolPanel>
			)}
			<RunButton busy={busy} busyLabel="Signing..." disabled={!file || !signature} icon={<PenLine className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Sign PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Signed PDF" result={result} />
			{result && (
				<Button type="button" variant="outline" onClick={again}>
					<Plus className="h-4 w-4" aria-hidden="true" /> Sign another place in this PDF
				</Button>
			)}
		</ToolShell>
	);
}
