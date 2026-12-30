"use client";

import { useEffect, useState } from "react";
import { Stamp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolDropzone, ToolField, ToolFileBar, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";

const ONCE = "Once, in the middle";
const REPEAT = "Repeated over the whole page";
const DEFAULTS = { text: "CONFIDENTIAL", size: "60", width: "50", angle: "45", opacity: "25", color: "#808080", layout: ONCE, pages: "" };

/** Letters the built-in PDF font lacks (Hindi, Arabic, emoji) are drawn with the fonts of this device. */
async function pictureOfText(text: string, color: string): Promise<{ bytes: Uint8Array; png: boolean; ratio: number }> {
	const canvas = document.createElement("canvas");
	const context = canvas.getContext("2d");
	if (!context) throw new Error("This browser cannot draw the watermark.");
	const font = "bold 200px system-ui, sans-serif";
	context.font = font;
	const size = context.measureText(text);
	canvas.width = Math.min(8000, Math.ceil(size.width) + 20);
	canvas.height = 280;
	context.font = font;
	context.fillStyle = color;
	context.textBaseline = "middle";
	context.fillText(text, 10, 145, canvas.width - 20);
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
	if (!blob) throw new Error("This browser cannot draw the watermark.");
	return { bytes: new Uint8Array(await blob.arrayBuffer()), png: true, ratio: canvas.width / canvas.height };
}

/** Any picture the browser can open becomes a PNG; plain JPEG and PNG files go in unchanged. */
async function readPicture(file: File): Promise<{ bytes: Uint8Array; png: boolean }> {
	const bytes = new Uint8Array(await file.arrayBuffer());
	if (bytes[0] === 0x89 && bytes[1] === 0x50) return { bytes, png: true };
	if (bytes[0] === 0xff && bytes[1] === 0xd8) return { bytes, png: false };
	const bitmap = await createImageBitmap(file).catch(() => {
		throw new Error(`"${file.name}" is not a picture this browser can open. Use a PNG or JPG file.`);
	});
	const canvas = document.createElement("canvas");
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;
	canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
	bitmap.close();
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
	if (!blob) throw new Error("The picture could not be read.");
	return { bytes: new Uint8Array(await blob.arrayBuffer()), png: true };
}

export default function PDFWatermark() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const [kind, setKind] = useState("text");
	const [options, setOptions] = useState(DEFAULTS);
	const [picture, setPicture] = useState<File | null>(null);
	const [pictureUrl, setPictureUrl] = useState("");

	useEffect(() => {
		if (!picture) return;
		const url = URL.createObjectURL(picture);
		setPictureUrl(url);
		return () => URL.revokeObjectURL(url);
	}, [picture]);

	const set = (name: keyof typeof DEFAULTS) => (value: string) => {
		clear();
		setOptions((previous) => ({ ...previous, [name]: value }));
	};
	const field = (name: keyof typeof DEFAULTS) => ({ value: options[name], onChange: (event: React.ChangeEvent<HTMLInputElement>) => set(name)(event.target.value) });

	const run = () =>
		start(async () => {
			const [{ openPdf, pagesWord, PdfFileError, fileStem, parsePageList }, { addWatermark }, { PDFDocument, StandardFonts }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/place-on-page"), import("pdf-lib")]);
			const pdf = await openPdf(file ?? undefined);
			const text = options.text.trim();
			const shared = { pages: options.pages, angle: options.angle, opacity: options.opacity, color: options.color, repeat: options.layout === REPEAT };
			let note = "";
			let done: { pages: number; shrunk: number };
			if (kind === "picture") {
				if (!picture) throw new PdfFileError("Choose the picture for the watermark first.");
				done = await addWatermark(pdf, { ...shared, image: await readPicture(picture), size: options.width });
			} else {
				if (!text) throw new PdfFileError("Type the watermark text first.");
				const known = new Set((await (await PDFDocument.create()).embedFont(StandardFonts.HelveticaBold)).getCharacterSet());
				if ([...text].every((char) => known.has(char.codePointAt(0) as number))) {
					done = await addWatermark(pdf, { ...shared, text, size: options.size });
				} else {
					const image = await pictureOfText(text, options.color);
					const points = Number(options.size);
					if (!(points >= 4 && points <= 400)) throw new PdfFileError("Text size must be a number from 4 to 400.");
					const page = pdf.getPage(parsePageList(options.pages, pageCount)[0]);
					const turned = page.getRotation().angle % 180 !== 0;
					const pageWidth = turned ? page.getHeight() : page.getWidth();
					done = await addWatermark(pdf, { ...shared, image, size: Math.min(100, ((points * 1.4 * image.ratio) / pageWidth) * 100) });
					note = "\nThe text uses letters that the built-in PDF font does not have, so it was added as a picture.";
				}
			}
			const bytes = await pdf.save();
			return {
				blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
				name: `${fileStem(file?.name)}-watermarked.pdf`,
				summary: `Watermark on ${done.pages} of ${pagesWord(pageCount)}.${done.shrunk ? ` It was too wide for ${pagesWord(done.shrunk)} and was made smaller there.` : ""}${note}`,
				startPage: parsePageList(options.pages, pageCount)[0] + 1,
			};
		}, "The watermark could not be added.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} />
			<ToolPanel>
				<ToolSectionTitle title="Watermark" />
				<ToolModeTabs
					tabs={[
						{ value: "text", label: "Text" },
						{ value: "picture", label: "Picture or logo" },
					]}
					value={kind}
					ariaLabel="Kind of watermark"
					onChange={(value) => {
						clear();
						setKind(value);
					}}
				/>
				{kind === "text" ? (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<ToolField label="Text" maxLength={120} {...field("text")} />
						<ToolField label="Text size (pt)" type="number" min="4" max="400" inputMode="decimal" hint="Made smaller by itself where it does not fit." {...field("size")} />
						<ToolField label="Color" htmlFor="watermark-color">
							<input id="watermark-color" type="color" value={options.color} onChange={(event) => set("color")(event.target.value)} className="h-10 w-16 cursor-pointer rounded-(--radius-container) border border-(--color-border) bg-(--color-background-card) p-1" />
						</ToolField>
					</div>
				) : (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{picture ? (
							<ToolFileBar className="flex items-center justify-between gap-3">
								{/* biome-ignore lint/performance/noImgElement: a local file, shown once */}
								{pictureUrl && <img src={pictureUrl} alt="Watermark" className="max-h-16 max-w-24 object-contain" />}
								<span className="min-w-0 flex-1 break-all">{picture.name}</span>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => {
										clear();
										setPicture(null);
									}}
								>
									Change
								</Button>
							</ToolFileBar>
						) : (
							<ToolDropzone
								title="Choose a picture"
								subtitle="PNG with a transparent background works best"
								accept="image/*"
								enablePaste={false}
								className="p-4 md:p-6"
								onFiles={([next]) => {
									clear();
									setPicture(next ?? null);
								}}
							/>
						)}
						<ToolField label="Width (% of the page)" type="number" min="1" max="100" inputMode="decimal" {...field("width")} />
					</div>
				)}
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Choice id="watermark-layout" label="Layout" value={options.layout} options={[ONCE, REPEAT]} onChange={set("layout")} />
					<ToolField label="Pages" placeholder="All pages" hint="For example 2- to skip a cover, or 3-10, 12." {...field("pages")} />
					<ToolField label="Angle (degrees)" type="number" min="-360" max="360" inputMode="numeric" hint="45 climbs to the right, 0 is level." {...field("angle")} />
					<ToolField label="Opacity (%)" type="number" min="1" max="100" inputMode="numeric" hint="Lower is fainter. 15 to 30 keeps the page easy to read." {...field("opacity")} />
				</div>
			</ToolPanel>
			<RunButton busy={busy} busyLabel="Adding watermark..." disabled={!file} icon={<Stamp className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Add watermark
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Watermarked PDF" result={result} />
		</ToolShell>
	);
}
