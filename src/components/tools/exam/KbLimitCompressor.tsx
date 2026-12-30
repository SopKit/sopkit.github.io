"use client";

/**
 * @file src/components/tools/exam/KbLimitCompressor.tsx
 * @description Brings one or many pictures under a KB limit. The shape of the
 * picture is kept unless an exact width and height is asked for.
 */

import { Download, FileArchive, Trash2 } from "lucide-react";
import * as React from "react";

import {
	ToolDropzone,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { jpegIsComplete } from "@/lib/exam/check-file";
import { closePhoto, encodeCanvas, hasTransparency, jpegBlob, openPhoto, renderUpload, shrinkPhoto } from "@/lib/exam/exam-canvas";
import { byteRange, formatKb, pixelProblem, rangeProblem } from "@/lib/exam/file-size";
import { CENTRED } from "@/lib/exam/frame";
import { isJpeg } from "@/lib/image/jpeg-pad";
import { baseName, saveBlob } from "@/lib/image/print-render";

import { Message } from "./parts";

interface Props {
	maxKb: number;
	minKb?: number;
	/** Exact output size. Left out, the picture keeps its shape. */
	width?: number;
	height?: number;
	dpi?: number;
}

interface Settings {
	minKb: number;
	maxKb: number;
	exact: { width: number; height: number } | null;
	dpi?: number;
}

interface Item {
	id: number;
	file: File;
	state: "waiting" | "working" | "done" | "failed";
	message?: string;
	result?: {
		blob: Blob;
		url: string;
		name: string;
		width: number;
		height: number;
		from: { width: number; height: number };
		quality: number | null;
		filler: number;
		over: boolean;
		untouched: boolean;
		/** The visitor set the pixel size, so it was not chosen to suit the limit. */
		exact: boolean;
		/** The original is inside the limit too, but is not a JPEG. */
		originalFits: boolean;
		/** See-through parts were filled with white. */
		flattened: boolean;
	};
}

async function compress(file: File, settings: Settings): Promise<NonNullable<Item["result"]>> {
	const { minKb, maxKb, exact } = settings;
	const photo = await openPhoto(file);
	try {
		const range = byteRange(minKb, maxKb);
		if (!exact && file.size <= range.maxBytes && file.size >= range.minBytes) {
			const bytes = new Uint8Array(await file.arrayBuffer());
			if (isJpeg(bytes) && jpegIsComplete(bytes)) {
				const blob = jpegBlob(bytes);
				return {
					blob,
					url: URL.createObjectURL(blob),
					name: `${baseName(file.name)}.jpg`,
					width: photo.original.width,
					height: photo.original.height,
					from: photo.original,
					quality: null,
					filler: 0,
					over: false,
					untouched: true,
					exact: false,
					originalFits: true,
					flattened: false,
				};
			}
		}
		const made = exact
			? { ...(await encodeCanvas(renderUpload(photo.canvas, exact, { mode: "crop", framing: CENTRED }), minKb, maxKb, settings.dpi)), ...exact }
			: await shrinkPhoto(photo, minKb, maxKb);
		const blob = jpegBlob(made.bytes);
		return {
			blob,
			url: URL.createObjectURL(blob),
			name: `${baseName(file.name)}-${maxKb}kb.jpg`,
			width: made.width,
			height: made.height,
			from: photo.original,
			quality: made.quality,
			filler: made.filler,
			over: made.status === "over",
			untouched: false,
			exact: exact !== null,
			originalFits: !photo.jpeg && file.size <= range.maxBytes && file.size >= range.minBytes,
			flattened: !photo.jpeg && hasTransparency(photo.canvas),
		};
	} finally {
		closePhoto(photo);
	}
}

export default function KbLimitCompressor({ maxKb, minKb = 0, width, height, dpi }: Props) {
	const id = React.useId();
	const [max, setMax] = React.useState(String(maxKb));
	const [min, setMin] = React.useState(minKb ? String(minKb) : "");
	const [exact, setExact] = React.useState(width !== undefined && height !== undefined);
	const [size, setSize] = React.useState({ width: String(width ?? 600), height: String(height ?? 600) });
	const [items, setItems] = React.useState<Item[]>([]);
	const [zipping, setZipping] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);
	const nextId = React.useRef(1);
	const live = React.useRef<Item[]>([]);
	React.useEffect(() => {
		live.current = items;
	});
	React.useEffect(() => () => live.current.forEach((item) => item.result && URL.revokeObjectURL(item.result.url)), []);

	const limits = { minKb: Number(min || "0"), maxKb: Number(max) };
	const box = { width: Number(size.width), height: Number(size.height) };
	const problem = rangeProblem(limits.minKb, limits.maxKb) ?? (exact ? pixelProblem(box.width, box.height) : null);

	const update = (itemId: number, change: Partial<Item>) =>
		setItems((all) => all.map((item) => (item.id === itemId ? { ...item, ...change } : item)));

	// One picture at a time: two large photos at once can use up a phone's memory.
	const waiting = items.find((item) => item.state === "waiting");
	const busy = items.some((item) => item.state === "working");
	const run = async (item: Item, settings: Settings) => {
		update(item.id, { state: "working" });
		try {
			const result = await compress(item.file, settings);
			if (live.current.some((entry) => entry.id === item.id)) update(item.id, { state: "done", result });
			else URL.revokeObjectURL(result.url);
		} catch (reason) {
			update(item.id, { state: "failed", message: reason instanceof Error ? reason.message : "This picture could not be compressed." });
		}
	};
	React.useEffect(() => {
		if (!waiting || busy || problem) return;
		// The short wait lets someone finish typing a limit before the work starts.
		const timer = setTimeout(() => void run(waiting, { ...limits, exact: exact ? box : null, dpi }), 250);
		return () => clearTimeout(timer);
	});

	const add = (files: File[]) => {
		setError(null);
		setItems((all) => [...all, ...files.map((file): Item => ({ id: nextId.current++, file, state: "waiting" }))]);
	};
	const drop = (item: Item) => {
		if (item.result) URL.revokeObjectURL(item.result.url);
		setItems((all) => all.filter((entry) => entry.id !== item.id));
	};
	const again = () => {
		for (const item of items) if (item.result) URL.revokeObjectURL(item.result.url);
		setItems((all) => all.map((item) => ({ id: nextId.current++, file: item.file, state: "waiting" })));
	};
	const settingsTouched = () => {
		if (items.length) again();
	};

	const ready = items.filter((item) => item.result && !item.result.over);
	const zip = async () => {
		setZipping(true);
		setError(null);
		try {
			const { makeZip } = await import("@/lib/files/zip-write");
			const files: { path: string; file: Blob }[] = [];
			const used = new Map<string, number>();
			for (const { result } of ready) {
				if (!result) continue;
				const seen = used.get(result.name) ?? 0;
				used.set(result.name, seen + 1);
				files.push({ path: seen ? result.name.replace(/\.jpg$/, `-${seen + 1}.jpg`) : result.name, file: result.blob });
			}
			saveBlob(await makeZip(files), `photos-${limits.maxKb}kb.zip`);
		} catch {
			setError("The ZIP file could not be made. Download the pictures one by one.");
		} finally {
			setZipping(false);
		}
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolDropzone
						title={`Choose pictures to bring under ${problem ? "your" : limits.maxKb} ${problem ? "limit" : "KB"}`}
						subtitle="JPG, PNG, WebP or HEIC. You can add several at once."
						accept="image/*,.heic,.heif"
						multiple
						onFiles={add}
					/>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>Limit</ToolSectionTitle>
						<div className="grid grid-cols-2 gap-4">
							<ToolField
								label="Maximum (KB)"
								fieldId={`${id}-max`}
								type="number"
								inputMode="decimal"
								min={1}
								value={max}
								onChange={(event) => {
									setMax(event.target.value);
									settingsTouched();
								}}
							/>
							<ToolField
								label="Minimum (KB)"
								fieldId={`${id}-min`}
								type="number"
								inputMode="decimal"
								min={0}
								placeholder="none"
								value={min}
								onChange={(event) => {
									setMin(event.target.value);
									settingsTouched();
								}}
							/>
						</div>
						<div className="flex items-start justify-between gap-4">
							<div>
								<p className="text-sm font-medium text-(--color-text-primary)">Exact pixel size</p>
								<p className="text-xs text-(--color-text-secondary)">
									{exact ? "The edges are cropped to fit this shape." : "Off: the picture keeps its shape."}
								</p>
							</div>
							<Switch
								aria-label="Exact pixel size"
								checked={exact}
								onCheckedChange={(on) => {
									setExact(on);
									settingsTouched();
								}}
							/>
						</div>
						{exact && (
							<div className="grid grid-cols-2 gap-4">
								<ToolField
									label="Width (px)"
									fieldId={`${id}-w`}
									type="number"
									inputMode="numeric"
									min={10}
									value={size.width}
									onChange={(event) => {
										setSize({ ...size, width: event.target.value });
										settingsTouched();
									}}
								/>
								<ToolField
									label="Height (px)"
									fieldId={`${id}-h`}
									type="number"
									inputMode="numeric"
									min={10}
									value={size.height}
									onChange={(event) => {
										setSize({ ...size, height: event.target.value });
										settingsTouched();
									}}
								/>
							</div>
						)}
						{problem && <Message tone="error">{problem}</Message>}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			{items.length > 0 && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToolSectionTitle>Results</ToolSectionTitle>
						{ready.length > 1 && (
							<Button type="button" size="sm" onClick={zip} disabled={zipping || busy}>
								<FileArchive aria-hidden="true" className="h-4 w-4" />
								{zipping ? "Packing…" : `Download all ${ready.length} (ZIP)`}
							</Button>
						)}
					</div>
					{error && <Message tone="error">{error}</Message>}
					<ul aria-live="polite" className="divide-y divide-(--color-border)">
						{items.map((item) => (
							<Row key={item.id} item={item} limits={limits} onRemove={() => drop(item)} />
						))}
					</ul>
				</ToolPanel>
			)}
		</ToolShell>
	);
}

/** What to look out for when the pixel size was fixed by the visitor. Null when the picture suits it. */
function fixedSizeNote({ from, width, height, quality }: NonNullable<Item["result"]>, maxKb: number): string | null {
	const enlarged = Math.max(width / from.width, height / from.height);
	if (quality !== null && quality < 50) {
		return `${width} × ${height} pixels is a lot for ${maxKb} KB, so blocks are visible in this picture. Use a smaller size if the form allows it.`;
	}
	if (enlarged > 1.3) return `Enlarged from ${from.width} × ${from.height} px, so it looks soft. A larger original would be sharper.`;
	return null;
}

function Row({ item, limits, onRemove }: { item: Item; limits: { minKb: number; maxKb: number }; onRemove: () => void }) {
	const { result } = item;
	const shrunk = result && !result.untouched && result.width !== result.from.width;
	return (
		<li className="flex flex-wrap items-center gap-4 py-4 sm:flex-nowrap">
			{result ? (
				// eslint-disable-next-line @next/next/no-img-element
				<img
					src={result.url}
					alt={`Compressed ${item.file.name}`}
					className="h-20 w-20 shrink-0 border border-(--color-border) bg-(--color-background-muted) object-contain"
				/>
			) : (
				<div aria-hidden="true" className="h-20 w-20 shrink-0 bg-(--color-background-muted)" />
			)}
			<div className="min-w-0 flex-1 basis-40 space-y-1 text-sm">
				<p className="font-medium text-(--color-text-primary) [overflow-wrap:anywhere]">{item.file.name}</p>
				{(item.state === "waiting" || item.state === "working") && <p className="text-(--color-text-secondary)">Compressing…</p>}
				{item.state === "failed" && (
					<p role="alert" className="text-(--color-text-error)">
						{item.message}
					</p>
				)}
				{result && (
					<>
						<p className="text-(--color-text-primary)">
							{formatKb(item.file.size)} to <strong>{formatKb(result.blob.size)}</strong> · {result.width} × {result.height} px
							{result.quality !== null && ` · JPEG quality ${result.quality}`}
						</p>
						{result.untouched && <p className="text-xs text-(--color-text-secondary)">Already inside your limit, so the file was left exactly as it is.</p>}
						{shrunk && !result.over && !result.exact && (
							<p className="text-xs text-(--color-text-secondary)">
								Made smaller from {result.from.width} × {result.from.height} px. At full size it would show blocks at {limits.maxKb} KB.
							</p>
						)}
						{result.originalFits && !result.untouched && !result.exact && (
							<p className="text-xs text-(--color-text-secondary)">
								The file you chose is already under {limits.maxKb} KB, but it is not a JPG. If the form takes it as it is, upload that one: it is sharper.
							</p>
						)}
						{result.flattened && <p className="text-xs text-(--color-text-secondary)">See-through parts are now white, because JPG has no transparency.</p>}
						{result.exact && !result.over && fixedSizeNote(result, limits.maxKb) && (
							<p className="text-xs text-(--color-text-warning)">{fixedSizeNote(result, limits.maxKb)}</p>
						)}
						{result.filler > 0 && (
							<p className="text-xs text-(--color-text-secondary)">
								{formatKb(result.filler)} of empty comment data was added to reach {limits.minKb} KB. The picture is unchanged.
							</p>
						)}
						{result.over && (
							<p role="alert" className="text-xs text-(--color-text-error)">
								This is as small as it gets at {result.width} × {result.height} pixels, still above {limits.maxKb} KB. Use a smaller exact size, or switch “Exact
								pixel size” off.
							</p>
						)}
					</>
				)}
			</div>
			<div className="flex shrink-0 gap-2">
				{result && !result.over && (
					<Button type="button" size="sm" onClick={() => saveBlob(result.blob, result.name)} aria-label={`Download ${result.name}`}>
						<Download aria-hidden="true" className="h-4 w-4" />
						Download
					</Button>
				)}
				<Button type="button" size="sm" variant="outline" onClick={onRemove} aria-label={`Remove ${item.file.name}`}>
					<Trash2 aria-hidden="true" className="h-4 w-4" />
				</Button>
			</div>
		</li>
	);
}
