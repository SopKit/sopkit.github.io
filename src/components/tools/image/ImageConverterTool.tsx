"use client";

import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import { Download, FolderArchive, ImageIcon, Loader2, SlidersHorizontal, Trash2, X } from "lucide-react";
import {
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Converted, ConvertSettings, ImageConverter } from "@/lib/image/convert-browser";
import {
	type ConvertPresetId,
	describeChange,
	formatBytes,
	isPageList,
	KIND_NAME,
	type OutputFormat,
	parseSide,
	presetFor,
	resultName,
	type Sizing,
	type SourceKind,
	withArticle,
} from "@/lib/image/convert-formats";
import { saveBlob } from "@/lib/image/print-render";

interface Props {
	/** Tool id of a page about one format; sets the file types, target and options. */
	preset?: ConvertPresetId;
	/** Target format for a page without a preset. */
	defaultOutputFormat?: string;
}

interface Result extends Converted {
	name: string;
	url: string;
	thumbnailUrl: string;
}

interface Item {
	id: number;
	file: File;
	state: "waiting" | "working" | "done" | "failed";
	/** The settings the results were made with; anything else means "convert again". */
	madeWith: string;
	kind: SourceKind | null;
	results: Result[];
	error: string;
}

const SELECT_CLASS =
	"h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base text-(--color-text-primary) sm:text-sm focus-visible:outline-2 focus-visible:outline-(--color-accent)";
const TARGETS: { value: OutputFormat; label: string }[] = [
	{ value: "jpeg", label: "JPG" },
	{ value: "png", label: "PNG" },
	{ value: "webp", label: "WebP" },
	{ value: "bmp", label: "BMP" },
];
const TARGET_NAME: Record<OutputFormat, string> = { jpeg: "JPG", png: "PNG", webp: "WebP", bmp: "BMP" };
const START_QUALITY = { jpeg: 90, webp: 80 };
/** Wait after a change of settings before converting again, so a moving slider starts one run. */
const SETTLE_MS = 350;

const sizeChoices = (isVector: boolean) =>
	isVector
		? [
				{ value: "1", label: "Original size" },
				{ value: "2", label: "2 times larger" },
				{ value: "4", label: "4 times larger" },
				{ value: "8", label: "8 times larger" },
				{ value: "box", label: "Set width or height" },
			]
		: [
				{ value: "1", label: "Original size" },
				{ value: "0.75", label: "75%" },
				{ value: "0.5", label: "50%" },
				{ value: "0.25", label: "25%" },
				{ value: "box", label: "Set width or height" },
			];

const messageOf = (error: unknown) => (error instanceof Error && error.message ? error.message : "This file could not be converted.");

function ToggleRow({ label, hint, checked, onChange }: { label: string; hint: ReactNode; checked: boolean; onChange: (on: boolean) => void }) {
	const id = useId();
	return (
		<div className="flex items-start justify-between gap-4">
			<div className="min-w-0">
				<Label htmlFor={id}>{label}</Label>
				<p id={`${id}-hint`} className="mt-1 text-xs text-(--color-text-secondary)">
					{hint}
				</p>
			</div>
			<Switch id={id} checked={checked} onCheckedChange={onChange} aria-describedby={`${id}-hint`} />
		</div>
	);
}

export default function ImageConverterTool({ preset: presetId, defaultOutputFormat }: Props) {
	const preset = presetFor(presetId, defaultOutputFormat);
	const isVector = preset.from === "svg";
	const qualityId = useId();

	const [items, setItems] = useState<Item[]>([]);
	const [format, setFormat] = useState<OutputFormat>(preset.to);
	const [quality, setQuality] = useState(START_QUALITY);
	const [background, setBackground] = useState("#ffffff");
	const [sizeChoice, setSizeChoice] = useState("1");
	const [width, setWidth] = useState("");
	const [height, setHeight] = useState("");
	const [keepJpeg, setKeepJpeg] = useState(true);
	const [keepExif, setKeepExif] = useState(false);
	const [pages, setPages] = useState("");
	const [allFrames, setAllFrames] = useState(false);
	/** What the ZIP button did, shown until the settings or the list change. */
	const [saved, setSaved] = useState({ key: "", text: "" });
	const [zipping, setZipping] = useState(false);

	const itemsRef = useRef<Item[]>([]);
	const nextId = useRef(1);
	const converter = useRef<ImageConverter | null>(null);
	const running = useRef(false);
	const wanted = useRef<{ key: string; settings: ConvertSettings } | null>(null);
	const stop = useRef<AbortController | null>(null);

	const side = { width: parseSide(width), height: parseSide(height) };
	const isSideWrong = sizeChoice === "box" && (side.width === "invalid" || side.height === "invalid");
	const isPagesWrong = !isPageList(pages);
	const sizing: Sizing =
		sizeChoice === "box"
			? { mode: "box", width: side.width === "invalid" ? null : side.width, height: side.height === "invalid" ? null : side.height }
			: { mode: "scale", factor: Number(sizeChoice) };
	const settings: ConvertSettings = {
		to: format,
		quality: format === "webp" ? quality.webp : quality.jpeg,
		background,
		sizing,
		keepJpeg,
		keepExif,
		pages,
		allFrames,
	};
	const key = JSON.stringify(settings);
	const isReady = !isSideWrong && !isPagesWrong;

	const update = useCallback((change: (current: Item[]) => Item[]) => {
		itemsRef.current = change(itemsRef.current);
		setItems(itemsRef.current);
	}, []);

	const dropUrls = (results: Result[]) => {
		for (const result of results) {
			URL.revokeObjectURL(result.url);
			URL.revokeObjectURL(result.thumbnailUrl);
		}
	};

	/** Converts one file at a time until every file matches the wanted settings. */
	const work = useCallback(async () => {
		if (running.current) return;
		running.current = true;
		const signal = stop.current?.signal;
		try {
			for (;;) {
				const target = wanted.current;
				const next = target && itemsRef.current.find((item) => item.madeWith !== target.key);
				if (!next || !target || !signal || signal.aborted) break;
				update((all) => all.map((item) => (item.id === next.id ? { ...item, state: "working" } : item)));
				let outcome: Partial<Item>;
				try {
					converter.current ??= new (await import("@/lib/image/convert-browser")).ImageConverter();
					const { kind, pictures } = await converter.current.convert(next.file, target.settings, signal);
					if (signal.aborted) break;
					const taken = new Set(itemsRef.current.filter((item) => item.id !== next.id).flatMap((item) => item.results.map((r) => r.name.toLowerCase())));
					const results = pictures.map((picture): Result => {
						const name = resultName(next.file.name, target.settings.to, taken, picture.part);
						taken.add(name.toLowerCase());
						return { ...picture, name, url: URL.createObjectURL(picture.blob), thumbnailUrl: URL.createObjectURL(picture.thumbnail) };
					});
					outcome = { state: "done", kind, results, error: "" };
				} catch (error) {
					if (signal.aborted) break;
					outcome = { state: "failed", results: [], error: messageOf(error) };
				}
				const stillListed = itemsRef.current.find((item) => item.id === next.id);
				if (!stillListed) {
					dropUrls(outcome.results ?? []);
					continue;
				}
				dropUrls(stillListed.results);
				update((all) => all.map((item) => (item.id === next.id ? { ...item, ...outcome, madeWith: target.key } : item)));
			}
		} finally {
			running.current = false;
		}
	}, [update]);

	useEffect(() => {
		stop.current = new AbortController();
		return () => {
			stop.current?.abort();
			converter.current?.dispose();
			converter.current = null;
			for (const item of itemsRef.current) dropUrls(item.results);
		};
	}, []);

	useEffect(() => {
		if (!isReady) return;
		const timer = setTimeout(
			() => {
				wanted.current = { key, settings: JSON.parse(key) as ConvertSettings };
				void work();
			},
			wanted.current === null ? 0 : SETTLE_MS,
		);
		return () => clearTimeout(timer);
	}, [key, isReady, work]);

	const addFiles = (files: File[]) => {
		update((all) => [
			...all,
			...files.map((file): Item => ({ id: nextId.current++, file, state: "waiting", madeWith: "", kind: null, results: [], error: "" })),
		]);
		void work();
	};
	const remove = (id: number) => {
		dropUrls(itemsRef.current.find((item) => item.id === id)?.results ?? []);
		update((all) => all.filter((item) => item.id !== id));
	};
	const clear = () => {
		for (const item of itemsRef.current) dropUrls(item.results);
		update(() => []);
	};

	const isCurrent = (item: Item) => item.madeWith === key;
	const results = items.filter((item) => isCurrent(item) && item.state === "done").flatMap((item) => item.results);
	const failed = items.filter((item) => isCurrent(item) && item.state === "failed").length;
	const finished = items.filter(isCurrent).length;
	const isBusy = items.length > 0 && finished < items.length && isReady;
	const before = items.filter((item) => isCurrent(item) && item.state === "done").reduce((sum, item) => sum + item.file.size, 0);
	const after = results.reduce((sum, result) => sum + result.blob.size, 0);
	const single = results.length === 1 && items.length === 1 ? results[0] : null;

	const savedKey = `${key} ${items.map((item) => item.id).join()}`;

	const saveAll = async () => {
		setZipping(true);
		try {
			const { zipResults } = await import("@/lib/image/convert-browser");
			saveBlob(await zipResults(results), `${TARGET_NAME[format].toLowerCase()}-pictures.zip`);
			setSaved({ key: savedKey, text: `Saved ${results.length} pictures in one ZIP.` });
		} catch {
			setSaved({ key: savedKey, text: "The ZIP could not be made. Download the pictures one by one." });
		} finally {
			setZipping(false);
		}
	};

	const usesQuality = format === "jpeg" || format === "webp";
	const fillsBackground = (format === "jpeg" || format === "bmp") && preset.from !== "jpeg" && preset.from !== "heic";
	const qualityNow = format === "webp" ? quality.webp : quality.jpeg;

	return (
		<ToolShell>
			<ToolDropzone title={preset.title} subtitle={preset.subtitle} accept={preset.accept} multiple directory onFiles={addFiles} icon={<ImageIcon aria-hidden="true" className="h-7 w-7" />} />

			<ToolPanel>
				<ToolSectionTitle icon={<SlidersHorizontal aria-hidden="true" className="h-4 w-4" />} title="Output" />
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<ToolField label="Save as">
						<select value={format} onChange={(event) => setFormat(event.target.value as OutputFormat)} className={SELECT_CLASS}>
							{TARGETS.map(({ value, label }) => (
								<option key={value} value={value}>
									{label}
								</option>
							))}
						</select>
					</ToolField>
					<ToolField label="Size">
						<select value={sizeChoice} onChange={(event) => setSizeChoice(event.target.value)} className={SELECT_CLASS}>
							{sizeChoices(isVector).map(({ value, label }) => (
								<option key={value} value={value}>
									{label}
								</option>
							))}
						</select>
					</ToolField>
					{sizeChoice === "box" && (
						<>
							<ToolField
								label="Width in pixels"
								inputMode="numeric"
								placeholder="Any"
								value={width}
								onChange={(event) => setWidth(event.target.value)}
								error={side.width === "invalid" ? "Use a whole number from 1 to 16384, or leave it empty." : undefined}
							/>
							<ToolField
								label="Height in pixels"
								inputMode="numeric"
								placeholder="Any"
								value={height}
								onChange={(event) => setHeight(event.target.value)}
								error={side.height === "invalid" ? "Use a whole number from 1 to 16384, or leave it empty." : undefined}
								hint="Fill one or both. The picture fits inside and is never stretched."
							/>
						</>
					)}
					{usesQuality && (
						<div className="space-y-1.5">
							<label htmlFor={qualityId} className="flex justify-between text-sm font-medium">
								<span>Quality</span>
								<span aria-hidden="true" className="tabular-nums">{qualityNow}</span>
							</label>
							<input
								id={qualityId}
								type="range"
								min={10}
								max={100}
								value={qualityNow}
								onChange={(event) => {
									const value = Number(event.target.value);
									setQuality((current) => (format === "webp" ? { ...current, webp: value } : { ...current, jpeg: value }));
								}}
								className="h-8 w-full cursor-pointer accent-(--color-text-primary)"
							/>
						</div>
					)}
					{fillsBackground && (
						<ToolField
							label="Color behind transparent areas"
							type="color"
							value={background}
							onChange={(event) => setBackground(event.target.value)}
						/>
					)}
					{preset.from === "tiff" && (
						<ToolField
							label="Pages"
							placeholder="All"
							value={pages}
							onChange={(event) => setPages(event.target.value)}
							error={isPagesWrong ? "Write page numbers like 2 or 1, 3-5, or leave it empty for all." : undefined}
							hint="Empty means every page. Or write 2, or 1, 3-5."
						/>
					)}
				</div>
				{preset.from === "gif" && (
					<ToggleRow
						label="Every frame"
						hint="Saves each frame of an animated GIF as its own PNG. Off: only the first frame."
						checked={allFrames}
						onChange={setAllFrames}
					/>
				)}
				{format === "jpeg" && preset.from === null && (
					<ToggleRow
						label="Leave JPG files as they are"
						hint="A .jpeg or .jfif only gets the .jpg ending. Turn off to compress JPGs again."
						checked={keepJpeg}
						onChange={setKeepJpeg}
					/>
				)}
				{format === "jpeg" && (preset.from === null || preset.from === "heic" || preset.from === "avif") && (
					<ToggleRow
						label="Keep date, camera and place"
						hint="Copies the photo's EXIF data, which can include where it was taken. Off: the JPG holds none of it."
						checked={keepExif}
						onChange={setKeepExif}
					/>
				)}
			</ToolPanel>

			<p role="status" className={items.length === 0 ? "sr-only" : "text-sm text-(--color-text-secondary)"}>
				{items.length === 0
					? ""
					: isBusy
						? `Converting ${finished + 1} of ${items.length}`
						: (saved.key === savedKey && saved.text) ||
							(results.length > 0
								? `${results.length} ${results.length === 1 ? "picture" : "pictures"} ready.${isVector ? "" : ` ${formatBytes(before)} became ${formatBytes(after)}, ${describeChange(before, after)}.`}`
								: "")}
			</p>
			{failed > 0 && !isBusy && (
				<p role="alert" className="text-sm font-medium text-(--color-text-error)">
					{failed === 1 ? "1 file was not converted. The reason is beside its name." : `${failed} files were not converted. The reason is beside each name.`}
				</p>
			)}

			{items.length > 0 && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToolSectionTitle className="[&>div]:mb-0" title={`${items.length} ${items.length === 1 ? "file" : "files"}`} />
						<div className="flex flex-wrap gap-2">
							{results.length > 1 && (
								<Button disabled={isBusy || zipping} onClick={() => void saveAll()}>
									<FolderArchive aria-hidden="true" className="mr-1.5 h-4 w-4" />
									{zipping ? "Packing" : `Download all ${results.length} as ZIP`}
								</Button>
							)}
							<Button variant="ghost" onClick={clear}>
								<Trash2 aria-hidden="true" className="mr-1.5 h-4 w-4" />
								Clear list
							</Button>
						</div>
					</div>
					<ul className="space-y-4">
						{items.map((item) => (
							<li key={item.id} className="space-y-3 border-t border-(--color-border) pt-4 first:border-t-0 first:pt-0">
								<ToolFileBar>
									<span className="min-w-0 break-all">
										<strong className="text-(--color-text-primary)">{item.file.name}</strong> · {item.kind ? `${KIND_NAME[item.kind]} · ` : ""}
										{formatBytes(item.file.size)}
									</span>
									<Button size="sm" variant="ghost" onClick={() => remove(item.id)} aria-label={`Remove ${item.file.name}`}>
										<X aria-hidden="true" className="h-4 w-4" />
									</Button>
								</ToolFileBar>
								{preset.from && item.kind && item.kind !== preset.from && (
									<p className="text-sm text-(--color-text-secondary)">
										This file is {withArticle(item.kind)}, not {withArticle(preset.from)}. It was converted all the same.
									</p>
								)}
								{!isCurrent(item) ? (
									isReady && (
										<p className="flex items-center gap-2 text-sm text-(--color-text-secondary)">
											{item.state === "working" && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />}
											{item.state === "working" ? "Converting" : "Waiting"}
										</p>
									)
								) : item.state === "failed" ? (
									<p className="break-words text-sm text-(--color-text-error)">{item.error}</p>
								) : (
									<ul className="space-y-3">
										{item.results.map((result) => (
											<li key={result.url} className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
												<span className="sopkit-checker flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-(--radius-element) border border-(--color-border)">
													{/* eslint-disable-next-line @next/next/no-img-element */}
													<img src={result.thumbnailUrl} alt="" className="max-h-full max-w-full" />
												</span>
												<span className="min-w-0 flex-1 basis-40 text-sm">
													<span className="block break-all font-medium">{result.name}</span>
													<span className="block text-(--color-text-secondary)">
														{result.width} × {result.height} px · {formatBytes(result.blob.size)}
														{item.results.length === 1 && item.kind !== "svg" ? `, ${describeChange(item.file.size, result.blob.size)}` : ""}
													</span>
													{result.notes.map((note) => (
														<span key={note} className="block text-xs text-(--color-text-secondary)">
															{note}
														</span>
													))}
												</span>
												<Button className="w-full sm:w-auto" onClick={() => saveBlob(result.blob, result.name)} aria-label={`Download ${result.name}`}>
													<Download aria-hidden="true" className="mr-1.5 h-4 w-4" />
													Download
												</Button>
											</li>
										))}
									</ul>
								)}
							</li>
						))}
					</ul>
					{single && (
						<ToolPreviewFrame className="sopkit-checker flex items-center justify-center">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img src={single.url} alt={`Result: ${single.name}`} className="max-h-[28rem] max-w-full object-contain" />
						</ToolPreviewFrame>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
