"use client";

import { useState } from "react";
import { Minimize2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, ErrorNote, fileSize, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";

const LEVELS: Record<string, { dpi: number; quality: number; hint: string }> = {
	"Light (200 DPI)": { dpi: 200, quality: 0.82, hint: "For printing. Photos look the same at normal size." },
	"Medium (150 DPI)": { dpi: 150, quality: 0.72, hint: "For e-mail and reading on a screen. Zooming in shows softer photos." },
	"Strong (100 DPI)": { dpi: 100, quality: 0.55, hint: "For upload limits. Small print in scans can become hard to read." },
};

export default function PdfCompressor() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const [way, setWay] = useState("quality");
	const [level, setLevel] = useState("Medium (150 DPI)");
	const [limit, setLimit] = useState("500");
	const [asPictures, setAsPictures] = useState(false);
	const [step, setStep] = useState("");

	const run = () =>
		start(async () => {
			const { fileStem, numberBetween, PdfFileError } = await import("@/lib/pdf/open-pdf");
			if (!file) throw new PdfFileError("Choose a PDF file first.");
			setStep("Opening the PDF");
			const saved = (after: number) => `${fileSize(file.size)} before, ${fileSize(after)} now (${Math.max(0, Math.round((1 - after / file.size) * 100))}% smaller).`;
			const broken = "\nThis PDF was digitally signed. The new copy no longer passes a signature check, so keep the original too.";
			if (way === "limit") {
				const kb = numberBetween(limit, "Largest size", 10, 100000);
				const { shrinkPdf } = await import("@/lib/exam/pdf-pictures");
				const done = await shrinkPdf(file, 0, kb * 1000, { allowPages: asPictures, progress: setStep });
				if (done.over) throw new PdfFileError(`This PDF cannot be brought under ${kb} KB this way. The smallest copy is ${Math.ceil(done.bytes.length / 1000)} KB. ${asPictures ? "Split it into parts, or ask for a larger limit." : 'Turn on "Turn pages into pictures if nothing else helps", or split the file into parts.'}`);
				const how = {
					untouched: "The file already is under this size, so it was left as it is.",
					cleaned: "Packing the file more tightly was enough. Text and pictures are unchanged.",
					pictures: "The pictures inside were made smaller. Text is still text.",
					pages: `Every page is now a picture${done.setting ? ` at ${done.setting.step} DPI` : ""}. Text can no longer be selected or searched.`,
				}[done.method];
				return { blob: new Blob([done.bytes as BlobPart], { type: "application/pdf" }), name: `${fileStem(file.name)}-under-${kb}kb.pdf`, summary: `${done.method === "untouched" ? "" : `${saved(done.bytes.length)}\n`}${how}${done.signed && done.method !== "untouched" ? broken : ""}` };
			}
			const { compressPdf } = await import("@/lib/pdf/compress");
			const { dpi, quality } = LEVELS[level];
			const done = await compressPdf(file, { dpi, quality }, setStep);
			if (done.untouched) {
				throw new PdfFileError(
					done.pictures
						? `At this level the PDF would not get smaller: its ${done.pictures === 1 ? "picture is" : `${done.pictures} pictures are`} already compressed. Try a stronger level.`
						: "This PDF holds no pictures, only text and lines, and is already packed well. There is nothing to compress.",
				);
			}
			const pictures = done.pictures ? `${done.changed} of ${done.pictures} ${done.pictures === 1 ? "picture" : "pictures"} made smaller.` : "The file holds no pictures; it was packed more tightly.";
			return { blob: new Blob([done.bytes as BlobPart], { type: "application/pdf" }), name: `${fileStem(file.name)}-compressed.pdf`, summary: `${saved(done.bytes.length)}\n${pictures} Text is still text.${done.signed ? broken : ""}` };
		}, "The PDF could not be compressed.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} />
			<ToolPanel>
				<ToolSectionTitle title="How small" />
				<ToolModeTabs
					tabs={[
						{ value: "quality", label: "By quality" },
						{ value: "limit", label: "Under a size" },
					]}
					value={way}
					ariaLabel="How to choose the size"
					onChange={(next) => {
						clear();
						setWay(next);
					}}
				/>
				{way === "quality" ? (
					<Choice
						id="compress-level"
						label="Level"
						value={level}
						options={Object.keys(LEVELS)}
						hint={LEVELS[level].hint}
						onChange={(next) => {
							clear();
							setLevel(next);
						}}
					/>
				) : (
					<>
						<ToolField
							label="Largest size (KB)"
							type="number"
							min="10"
							inputMode="numeric"
							hint="1 MB is 1000 KB."
							value={limit}
							onChange={(event) => {
								clear();
								setLimit(event.target.value);
							}}
						/>
						<div className="flex items-center gap-3 text-sm">
							<Switch
								id="compress-pages"
								checked={asPictures}
								onCheckedChange={(next: boolean) => {
									clear();
									setAsPictures(next);
								}}
							/>
							<label htmlFor="compress-pages">Turn pages into pictures if nothing else helps</label>
						</div>
					</>
				)}
			</ToolPanel>
			<RunButton busy={busy} busyLabel={`${step}...`} disabled={!file} icon={<Minimize2 className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Compress PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Smaller PDF" result={result} />
		</ToolShell>
	);
}
