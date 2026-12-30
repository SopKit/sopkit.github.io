"use client";

/**
 * @file src/components/tools/image/ImageCompressorTool.tsx
 * @description Compresses one or many pictures, by quality or under a KB limit,
 * and shows the original next to the result. The work is done by
 * `src/lib/image/compress-picture.ts`.
 */

import { Check, Copy, Download, FileArchive, ImageIcon, Trash2 } from "lucide-react";
import * as React from "react";

import {
	ToolDropzone,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { formatKb, rangeProblem } from "@/lib/exam/file-size";
import { type CompressedPicture, compressPicture, type CompressSettings, type FormatChoice, writableFormat } from "@/lib/image/compress-picture";
import { openPngShrinker, type PngShrinker } from "@/lib/image/png-shrink";
import { saveBlob } from "@/lib/image/print-render";
import { cn } from "@/lib/utils";

interface Item {
	id: number;
	file: File;
	originalUrl: string;
	state: "waiting" | "working" | "done" | "failed";
	message?: string;
	result?: CompressedPicture & { url: string };
}

const START: CompressSettings = { format: "same", mode: "quality", quality: 80, colors: 256, limitKb: 200, mayShrink: true };

const change = (before: number, after: number): string => {
	const share = Math.round((1 - after / before) * 100);
	if (share === 0) return "same size";
	return share > 0 ? `${share}% smaller` : `${-share}% larger`;
};

const release = (item: Item) => {
	URL.revokeObjectURL(item.originalUrl);
	if (item.result) URL.revokeObjectURL(item.result.url);
};

export default function ImageCompressorTool() {
	const id = React.useId();
	const [settings, setSettings] = React.useState(START);
	const [limit, setLimit] = React.useState(String(START.limitKb));
	const [items, setItems] = React.useState<Item[]>([]);
	const [shownId, setShownId] = React.useState<number | null>(null);
	const [zipping, setZipping] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);
	const nextId = React.useRef(1);
	const live = React.useRef<Item[]>([]);
	const shrinker = React.useRef<PngShrinker | null>(null);

	React.useEffect(() => {
		live.current = items;
	});
	const stopPng = () => {
		shrinker.current?.close();
		shrinker.current = null;
	};
	React.useEffect(
		() => () => {
			live.current.forEach(release);
			live.current = [];
			stopPng();
		},
		[],
	);

	const limitKb = Number(limit);
	const problem = settings.mode === "limit" ? rangeProblem(0, limitKb) : null;
	const update = (itemId: number, next: Partial<Item>) => setItems((all) => all.map((item) => (item.id === itemId ? { ...item, ...next } : item)));

	// One picture at a time: several large photos at once can use up a phone's memory.
	const waiting = items.find((item) => item.state === "waiting");
	const busy = items.some((item) => item.state === "working");
	const run = async (item: Item, using: CompressSettings) => {
		update(item.id, { state: "working" });
		const isCurrent = () => live.current.some((entry) => entry.id === item.id);
		try {
			const made = await compressPicture(item.file, using, () => (shrinker.current ??= openPngShrinker()));
			if (isCurrent()) update(item.id, { state: "done", result: { ...made, url: URL.createObjectURL(made.blob) } });
		} catch (reason) {
			if (isCurrent()) update(item.id, { state: "failed", message: reason instanceof Error ? reason.message : "This picture could not be compressed." });
		}
	};
	React.useEffect(() => {
		if (!waiting || busy || problem) return;
		// The short wait lets a slider come to rest before the work starts.
		const timer = setTimeout(() => void run(waiting, { ...settings, limitKb }), 250);
		return () => clearTimeout(timer);
	});

	const add = (files: File[]) => {
		setError(null);
		setItems((all) => [
			...all,
			...files.map((file): Item => ({ id: nextId.current++, file, originalUrl: URL.createObjectURL(file), state: "waiting" })),
		]);
	};
	const remove = (item: Item) => {
		release(item);
		setItems((all) => all.filter((entry) => entry.id !== item.id));
	};
	const clear = () => {
		items.forEach(release);
		stopPng();
		setItems([]);
		setError(null);
	};
	/** New ids drop whatever is still being worked on with the old settings. */
	const again = () => {
		if (items.length === 0) return;
		stopPng();
		for (const item of items) if (item.result) URL.revokeObjectURL(item.result.url);
		const position = items.findIndex((item) => item.id === shownId);
		const renewed = items.map((item): Item => ({ id: nextId.current++, file: item.file, originalUrl: item.originalUrl, state: "waiting" }));
		setItems(renewed);
		setShownId(renewed[position]?.id ?? null);
	};
	const set = (next: Partial<CompressSettings>) => {
		setSettings({ ...settings, ...next });
		again();
	};

	const done = items.filter((item) => item.result && !item.result.over);
	const total = done.reduce((sum, { file, result }) => ({ before: sum.before + file.size, after: sum.after + (result?.blob.size ?? 0) }), { before: 0, after: 0 });
	const zip = async () => {
		setZipping(true);
		setError(null);
		try {
			const { makeZip } = await import("@/lib/files/zip-write");
			const files: { path: string; file: Blob }[] = [];
			const used = new Set<string>();
			for (const { result } of done) {
				if (!result) continue;
				let name = result.name;
				for (let copy = 2; used.has(name.toLowerCase()); copy++) name = result.name.replace(/(\.[^.]+)?$/, `-${copy}$1`);
				used.add(name.toLowerCase());
				files.push({ path: name, file: result.blob });
			}
			saveBlob(await makeZip(files), "compressed-images.zip");
		} catch {
			setError("The ZIP file could not be made. Download the pictures one by one.");
		} finally {
			setZipping(false);
		}
	};

	const shown = items.find((item) => item.id === shownId) ?? items[0];
	const hasPng = items.some((item) => writableFormat(item.file.type, item.file.name) === "png");
	const usesQuality = settings.format !== "png";
	const usesColors = settings.format === "png" || (settings.format === "same" && (hasPng || items.length === 0));

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolDropzone
						title={items.length ? "Add more pictures" : "Choose pictures to compress"}
						subtitle="JPG, PNG, WebP, HEIC or AVIF. One picture, several, or a whole folder."
						accept="image/*,.heic,.heif"
						multiple
						directory
						onFiles={add}
						icon={<ImageIcon aria-hidden="true" className="h-7 w-7 text-(--color-text-primary)" />}
					/>
					{shown && <Compare key={shown.originalUrl} item={shown} />}
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>Settings</ToolSectionTitle>
						<ToolModeTabs
							ariaLabel="How to compress"
							value={settings.mode}
							onChange={(mode) => set({ mode: mode as CompressSettings["mode"] })}
							tabs={[
								{ value: "quality", label: "By quality" },
								{ value: "limit", label: "Under a KB limit" },
							]}
						/>
						<div className="space-y-4">
							{settings.mode === "quality" ? (
								<>
									{usesQuality && (
										<div className="space-y-2">
											<div className="flex items-center justify-between text-sm">
												<span className="font-medium text-(--color-text-primary)">Quality of JPG and WebP</span>
												<span className="tabular-nums text-(--color-text-secondary)">{settings.quality}</span>
											</div>
											<Slider aria-label="Quality of JPG and WebP" min={5} max={100} step={1} value={[settings.quality]} onValueChange={([quality]) => set({ quality })} />
											<p className="text-xs text-(--color-text-secondary)">75 to 85 looks the same as the original on most photos.</p>
										</div>
									)}
									{usesColors && (
										<ToolField label="Colors in PNG files" fieldId={`${id}-colors`} hint="Fewer colors make a PNG much smaller. Quality has no effect on PNG.">
											<Select value={String(settings.colors)} onValueChange={(colors) => set({ colors: Number(colors) })}>
												<SelectTrigger id={`${id}-colors`} className="w-full" aria-label="Colors in PNG files">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="0">Keep all (no loss)</SelectItem>
													<SelectItem value="256">256 colors</SelectItem>
													<SelectItem value="64">64 colors</SelectItem>
													<SelectItem value="16">16 colors</SelectItem>
												</SelectContent>
											</Select>
										</ToolField>
									)}
								</>
							) : (
								<>
									<ToolField
										label="Largest file size (KB)"
										fieldId={`${id}-limit`}
										type="number"
										inputMode="decimal"
										min={1}
										value={limit}
										error={problem ?? undefined}
										onChange={(event) => {
											setLimit(event.target.value);
											again();
										}}
									/>
									<div className="flex flex-wrap gap-2">
										{[50, 100, 200, 500].map((kb) => (
											<Button
												key={kb}
												type="button"
												size="sm"
												variant={limitKb === kb ? "default" : "outline"}
												aria-pressed={limitKb === kb}
												onClick={() => {
													setLimit(String(kb));
													again();
												}}
											>
												{kb} KB
											</Button>
										))}
									</div>
									<div className="flex items-start justify-between gap-4">
										<div>
											<p className="text-sm font-medium text-(--color-text-primary)">Allow fewer pixels</p>
											<p className="text-xs text-(--color-text-secondary)">
												{settings.mayShrink ? "The picture shrinks if the limit is too tight for its size." : "Off: the size stays, and the picture may not reach the limit."}
											</p>
										</div>
										<Switch aria-label="Allow fewer pixels" checked={settings.mayShrink} onCheckedChange={(mayShrink) => set({ mayShrink })} />
									</div>
								</>
							)}
							<ToolField label="Save as" fieldId={`${id}-format`}>
								<Select value={settings.format} onValueChange={(format) => set({ format: format as FormatChoice })}>
									<SelectTrigger id={`${id}-format`} className="w-full" aria-label="Save as">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="same">Same format</SelectItem>
										<SelectItem value="jpeg">JPG</SelectItem>
										<SelectItem value="webp">WebP</SelectItem>
										<SelectItem value="png">PNG</SelectItem>
									</SelectContent>
								</Select>
							</ToolField>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			{items.length > 0 && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToolSectionTitle
							description={
								done.length > 1 ? `${done.length} pictures: ${formatKb(total.before)} before, ${formatKb(total.after)} after, ${change(total.before, total.after)}.` : undefined
							}
						>
							Results
						</ToolSectionTitle>
						<div className="flex flex-wrap gap-2">
							{done.length > 1 && (
								<Button type="button" size="sm" onClick={zip} disabled={zipping || busy}>
									<FileArchive aria-hidden="true" className="h-4 w-4" />
									{zipping ? "Packing…" : `Download all ${done.length} (ZIP)`}
								</Button>
							)}
							<Button type="button" size="sm" variant="outline" onClick={clear}>
								Clear list
							</Button>
						</div>
					</div>
					{error && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{error}
						</p>
					)}
					<ul aria-live="polite" className="divide-y divide-(--color-border)">
						{items.map((item) => (
							<Row key={item.id} item={item} limitKb={limitKb} isShown={item.id === shown?.id} onShow={() => setShownId(item.id)} onRemove={() => remove(item)} />
						))}
					</ul>
				</ToolPanel>
			)}
		</ToolShell>
	);
}

function Row({ item, limitKb, isShown, onShow, onRemove }: { item: Item; limitKb: number; isShown: boolean; onShow: () => void; onRemove: () => void }) {
	const { result } = item;
	return (
		<li className="flex flex-wrap items-center gap-3 py-4 sm:flex-nowrap">
			<div className="w-full min-w-0 space-y-1 text-sm sm:w-auto sm:flex-1">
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
							{formatKb(item.file.size)} to <strong>{formatKb(result.blob.size)}</strong> ({change(item.file.size, result.blob.size)}) · {result.width} × {result.height} px
						</p>
						{result.over ? (
							<p role="alert" className="text-xs text-(--color-text-error)">
								This is as small as it gets at {result.width} × {result.height} pixels, still above {limitKb} KB. Switch on “Allow fewer pixels”, or raise the limit.
							</p>
						) : (
							result.notes.length > 0 && <p className="text-xs text-(--color-text-secondary)">{result.notes.join(" ")}</p>
						)}
					</>
				)}
			</div>
			<div className="flex shrink-0 gap-2">
				{result && (
					<Button type="button" size="sm" variant="outline" onClick={onShow} aria-pressed={isShown} aria-label={`Compare ${item.file.name}`}>
						Compare
					</Button>
				)}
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

/** Clipboards only take PNG, so other formats are drawn once more. */
async function pngOf(blob: Blob): Promise<Blob> {
	if (blob.type === "image/png") return blob;
	const bitmap = await createImageBitmap(blob);
	const canvas = document.createElement("canvas");
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;
	canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
	bitmap.close();
	return new Promise((resolve, reject) => canvas.toBlob((made) => (made ? resolve(made) : reject(new Error("No picture"))), "image/png"));
}

function Compare({ item }: { item: Item }) {
	const { result } = item;
	const [zoom, setZoom] = React.useState<"whole" | "actual">("whole");
	const [copy, setCopy] = React.useState<{ url: string; worked: boolean } | null>(null);
	const copied = copy && copy.url === result?.url ? copy : null;
	const [originalHidden, setOriginalHidden] = React.useState(false);
	const picture = cn("h-56 w-full sm:h-72", zoom === "whole" ? "object-contain" : "object-none");
	const copyResult = async () => {
		if (!result) return;
		try {
			await navigator.clipboard.write([new ClipboardItem({ "image/png": pngOf(result.blob) })]);
			setCopy({ url: result.url, worked: true });
		} catch {
			setCopy({ url: result.url, worked: false });
		}
	};
	return (
		<ToolPanel>
			<div className="space-y-3">
				<ToolSectionTitle>Compare</ToolSectionTitle>
				<ToolModeTabs
					ariaLabel="Zoom"
					value={zoom}
					onChange={(value) => setZoom(value as typeof zoom)}
					tabs={[
						{ value: "whole", label: "Whole picture" },
						{ value: "actual", label: "Center at 100%" },
					]}
				/>
				<div className="grid gap-4 sm:grid-cols-2">
					<figure className="min-w-0 space-y-1.5">
						<ToolPreviewFrame className="overflow-hidden">
							{originalHidden ? (
								<p className="flex h-56 items-center justify-center p-4 text-center text-sm text-(--color-text-secondary) sm:h-72">
									Your browser cannot show this file type. The result on the other side was made from it.
								</p>
							) : (
								// eslint-disable-next-line @next/next/no-img-element
								<img src={item.originalUrl} alt={`Original ${item.file.name}`} className={picture} onError={() => setOriginalHidden(true)} />
							)}
						</ToolPreviewFrame>
						<figcaption className="text-xs text-(--color-text-secondary)">Original, {formatKb(item.file.size)}</figcaption>
					</figure>
					<figure className="min-w-0 space-y-1.5">
						<ToolPreviewFrame className="overflow-hidden">
							{result ? (
								// eslint-disable-next-line @next/next/no-img-element
								<img src={result.url} alt={`Compressed ${item.file.name}`} className={picture} />
							) : (
								<p className="flex h-56 items-center justify-center text-sm text-(--color-text-secondary) sm:h-72">
									{item.state === "failed" ? "No result" : "Compressing…"}
								</p>
							)}
						</ToolPreviewFrame>
						<figcaption className="text-xs text-(--color-text-secondary)">{result ? `Result, ${formatKb(result.blob.size)}` : "Result"}</figcaption>
					</figure>
				</div>
				{result && (
					<div className="flex flex-wrap items-center gap-3">
						<Button type="button" size="sm" variant="outline" onClick={copyResult}>
							{copied?.worked ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
							{copied?.worked ? "Copied" : "Copy result"}
						</Button>
						{copied && !copied.worked && (
							<p role="alert" className="text-xs text-(--color-text-error)">
								The browser did not allow copying. Download the file instead.
							</p>
						)}
					</div>
				)}
			</div>
		</ToolPanel>
	);
}
