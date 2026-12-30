"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileImage, FolderArchive, Trash2, X } from "lucide-react";
import {
	ToolDropzone,
	ToolField,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { detectDensityFormat, readDensity, setDensity } from "@/lib/image/density";
import { baseName, decodePhoto, looksLikeImage, makeSurface, type PrintFormat, saveBlob, toBlob } from "@/lib/image/print-render";
import { formatLength, fromPixels, MAX_PRINT_DPI } from "@/lib/image/print-size";
import { drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import ResizeImageCm from "./ResizeImageCm";

const QUICK_DPI = [72, 96, 150, 200, 300, 600];
const MAX_FILES = 50;

interface Item {
	id: number;
	name: string;
	bytes: Uint8Array;
	format: PrintFormat;
	width: number;
	height: number;
	/** DPI found in the uploaded file; null when it had none. */
	before: number | null;
	/** Set when the upload was another format and had to be saved as PNG. */
	savedAsPng: boolean;
}

/** Any format without a DPI field of its own is decoded and stored as a lossless PNG. */
async function readItem(file: File, id: number): Promise<Item> {
	if (!looksLikeImage(file)) throw new Error("not an image");
	const bytes = new Uint8Array(await file.arrayBuffer());
	const format = detectDensityFormat(bytes);
	const image = await decodePhoto(file);
	try {
		const size = drawableSize(image);
		if (format) {
			return { id, name: file.name, bytes, format, ...size, before: readDensity(bytes)?.x ?? null, savedAsPng: false };
		}
		const { canvas, ctx } = makeSurface(size);
		ctx.drawImage(image, 0, 0);
		const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
		if (!blob) throw new Error("too large for this browser to save");
		return {
			id,
			name: file.name,
			bytes: new Uint8Array(await blob.arrayBuffer()),
			format: "png",
			...size,
			before: null,
			savedAsPng: true,
		};
	} finally {
		releaseDrawable(image);
	}
}

const outputName = (item: Item, dpi: number) => `${baseName(item.name)}-${dpi}dpi.${item.format === "png" ? "png" : "jpg"}`;

const printSize = (item: Item, dpi: number) =>
	`${formatLength(fromPixels(item.width, "cm", dpi), "cm")} × ${formatLength(fromPixels(item.height, "cm", dpi), "cm")} cm (${formatLength(fromPixels(item.width, "inch", dpi), "inch")} × ${formatLength(fromPixels(item.height, "inch", dpi), "inch")} in)`;

function DpiTagEditor() {
	const [items, setItems] = useState<Item[]>([]);
	const [dpiText, setDpiText] = useState("300");
	const [reading, setReading] = useState(false);
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	const nextId = useRef(1);
	const mounted = useRef(true);
	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, []);

	const dpi = Number(dpiText);
	const dpiError =
		dpiText.trim() !== "" && Number.isInteger(dpi) && dpi >= 1 && dpi <= MAX_PRINT_DPI
			? ""
			: `Use a whole number from 1 to ${MAX_PRINT_DPI}.`;

	const addFiles = async (files: File[]) => {
		setReading(true);
		setError("");
		setStatus("");
		const failed: string[] = [];
		const added: Item[] = [];
		const room = MAX_FILES - items.length;
		for (const file of files.slice(0, room)) {
			try {
				added.push(await readItem(file, nextId.current++));
			} catch (reason) {
				failed.push(`${file.name}: ${errorMessage(reason)}`);
			}
			if (!mounted.current) return;
		}
		if (files.length > room) failed.push(`Only ${MAX_FILES} files fit in one batch; the rest were left out.`);
		setItems((current) => [...current, ...added]);
		setError(failed.join("\n"));
		setReading(false);
	};

	const convert = (item: Item) => toBlob(setDensity(item.bytes, dpi), item.format);

	const download = (item: Item) => {
		try {
			const blob = convert(item);
			saveBlob(blob, outputName(item, dpi));
			setStatus(`Saved ${outputName(item, dpi)} with ${dpi} DPI.`);
			setError("");
		} catch (reason) {
			setError(`${item.name}: ${errorMessage(reason)}`);
		}
	};

	const downloadAll = async () => {
		try {
			const { makeZip } = await import("@/lib/files/zip-write");
			const entries = new Map<string, Blob>();
			for (const item of items) {
				let name = outputName(item, dpi);
				for (let copy = 2; entries.has(name); copy++) name = outputName({ ...item, name: `${baseName(item.name)}-${copy}.x` }, dpi);
				entries.set(name, new Blob([setDensity(item.bytes, dpi) as BlobPart]));
			}
			saveBlob(await makeZip([...entries].map(([path, file]) => ({ path, file }))), `images-${dpi}dpi.zip`);
			setStatus(`Saved ${items.length} files with ${dpi} DPI.`);
			setError("");
		} catch (reason) {
			setError(errorMessage(reason));
		}
	};

	return (
		<>
			<ToolPanel>
				<ToolDropzone
					title="Choose images"
					subtitle="JPG and PNG keep their format. WebP, HEIC and others are saved as PNG."
					accept="image/*,.heic,.heif"
					multiple
					disabled={reading}
					onFiles={addFiles}
					className="p-6 md:p-8"
				/>
				<div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[12rem_1fr]">
					<ToolField
						label="New DPI"
						inputMode="numeric"
						value={dpiText}
						error={dpiError}
						onChange={(e) => setDpiText(e.target.value)}
					/>
					<div role="group" aria-label="Common DPI values" className="flex flex-wrap gap-2 sm:pb-1">
						{QUICK_DPI.map((value) => (
							<Button
								key={value}
								size="sm"
								variant={dpi === value ? "default" : "outline"}
								aria-pressed={dpi === value}
								onClick={() => setDpiText(String(value))}
							>
								{value}
							</Button>
						))}
					</div>
				</div>
				{error && (
					<p role="alert" className="whitespace-pre-line break-words text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>

			<ToolPanel>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<ToolSectionTitle icon={<FileImage aria-hidden="true" className="h-4 w-4" />} title="Files" />
					{items.length > 1 && (
						<div className="flex flex-wrap gap-2">
							<Button size="sm" variant="outline" onClick={() => setItems([])}>
								<Trash2 aria-hidden="true" className="mr-1.5 h-4 w-4" />
								Clear list
							</Button>
							<Button size="sm" disabled={Boolean(dpiError)} onClick={downloadAll}>
								<FolderArchive aria-hidden="true" className="mr-1.5 h-4 w-4" />
								Download all ({items.length}) as ZIP
							</Button>
						</div>
					)}
				</div>
				{reading && <p className="text-sm text-(--color-text-secondary)">Reading files…</p>}
				{items.length === 0 && !reading && (
					<p className="text-sm text-(--color-text-secondary)">
						Nothing here yet. For example, a 3000 × 2000 px photo prints 105.83 × 70.56 cm at 72 DPI and 25.4 × 16.93 cm at 300 DPI, with
						the same pixels in both files.
					</p>
				)}
				<ul className="divide-y divide-(--color-border)">
					{items.map((item) => (
						<li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0">
							<div className="min-w-0 flex-1 basis-60 space-y-1 text-sm">
								<p className="break-all font-semibold">{item.name}</p>
								<p className="text-(--color-text-secondary)">
									{item.width} × {item.height} px{item.savedAsPng ? " · will be saved as PNG, because this format has no DPI field" : ""}
								</p>
								<p>
									<span className="text-(--color-text-secondary)">Before: </span>
									{item.before === null
										? "no DPI in the file, so programs assume 72 or 96"
										: `${Number(item.before.toFixed(1))} DPI, prints ${printSize(item, item.before)}`}
								</p>
								{!dpiError && (
									<p>
										<span className="text-(--color-text-secondary)">After: </span>
										<strong>{dpi} DPI</strong>, prints {printSize(item, dpi)}
									</p>
								)}
							</div>
							<div className="flex gap-2">
								<Button size="sm" disabled={Boolean(dpiError)} onClick={() => download(item)} aria-label={`Download ${item.name}`}>
									<Download aria-hidden="true" className="mr-1.5 h-4 w-4" />
									Download
								</Button>
								<Button
									size="icon"
									variant="ghost"
									aria-label={`Remove ${item.name}`}
									onClick={() => setItems((current) => current.filter((other) => other.id !== item.id))}
								>
									<X aria-hidden="true" className="h-4 w-4" />
								</Button>
							</div>
						</li>
					))}
				</ul>
				<p role="status" className="text-sm text-(--color-text-success)">
					{status}
				</p>
			</ToolPanel>
		</>
	);
}

type Mode = "tag" | "resize";

export default function ImageDpiConverter() {
	const [mode, setMode] = useState<Mode>("tag");
	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to change"
				value={mode}
				onChange={(value) => setMode(value as Mode)}
				tabs={[
					{ value: "tag", label: "Change only the DPI" },
					{ value: "resize", label: "Resize to a print size" },
				]}
			/>
			<p className="text-sm text-(--color-text-secondary)">
				{mode === "tag"
					? "Changes the DPI number in the file and nothing else. The pixels, sharpness and dimensions stay exactly as they are. Pick this when a printer or form asks for a 300 DPI file."
					: "Makes a new picture with the right number of pixels for a paper size at your DPI, and stores that DPI in the file. Pick this when the print size in cm or inches is fixed."}
			</p>
			{mode === "tag" ? <DpiTagEditor /> : <ResizeImageCm defaultUnit="inch" defaultDpi="300" />}
		</ToolShell>
	);
}
