"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, Download, FolderArchive, Loader2, MapPin, Settings2, Trash2 } from "lucide-react";
import {
	DS,
	ToolDropzone,
	ToolFileBar,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { type CleanedPhoto, cleanPhoto } from "@/lib/image/clean-photo";
import { saveBlob } from "@/lib/image/print-render";
import { errorMessage } from "@/lib/image/resize-canvas";

interface Entry {
	id: number;
	file: File;
	result?: CleanedPhoto & { url: string };
	error?: string;
}

const formatSize = (bytes: number): string =>
	bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(2)} MB`;

const FORMAT_NAME: Record<string, string> = {
	jpeg: "JPG", png: "PNG", webp: "WebP", gif: "GIF", heic: "HEIC", avif: "AVIF", bmp: "BMP", tiff: "TIFF", jxl: "JPEG XL",
};

function PhotoResult({ entry, onRemove }: { entry: Entry; onRemove: () => void }) {
	const { file, result, error } = entry;
	return (
		<ToolPanel>
			<ToolFileBar>
				<span className="min-w-0 break-all">
					<strong className="text-(--color-text-primary)">{file.name}</strong> · {formatSize(file.size)}
					{result ? ` before, ${formatSize(result.blob.size)} after` : ""}
				</span>
				<Button type="button" variant="ghost" size="sm" onClick={onRemove} aria-label={`Remove ${file.name} from the list`}>
					<Trash2 aria-hidden="true" className="h-4 w-4" />
				</Button>
			</ToolFileBar>

			{error && (
				<p role="alert" className="break-words text-sm text-(--color-text-error)">
					{error}
				</p>
			)}
			{!result && !error && (
				<p className="flex items-center gap-2 text-sm text-(--color-text-secondary)">
					<Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
					Cleaning…
				</p>
			)}

			{result && (
				<>
					<div className="flex flex-col gap-4 sm:flex-row">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={result.url}
							alt={`Cleaned copy of ${file.name}`}
							className="sopkit-checker h-28 w-28 shrink-0 rounded-lg border border-(--color-border) object-contain"
						/>
						<div className="min-w-0 flex-1 space-y-3 text-sm">
							{result.found.length > 0 ? (
								<div>
									<p className="font-semibold">Your original told people:</p>
									<ul className="mt-1 space-y-1">
										{result.found.map((item) => (
											<li key={item.label} className="flex items-start gap-1.5 break-words">
												{item.isLocation && <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-warning)" />}
												<span className="min-w-0 [overflow-wrap:anywhere]">
													<span className="text-(--color-text-secondary)">{item.label}:</span> {item.value}
												</span>
											</li>
										))}
									</ul>
								</div>
							) : (
								<p>
									{result.removed.length > 0
										? "This page could not read a location, date, camera or name in this file, but it held the blocks below."
										: "No location, date, camera or name was found in the original."}
								</p>
							)}
							{result.isRedrawn ? (
								<p>
									{FORMAT_NAME[result.format]} cannot be edited block by block here, so the picture was drawn again and saved as a new{" "}
									{result.name.endsWith(".png") ? "PNG" : "JPG"}. None of the old file was copied.
								</p>
							) : result.removed.length > 0 ? (
								<div>
									<p className="font-semibold">Cut out of the file:</p>
									<ul className="mt-1 list-disc space-y-0.5 pl-5">
										{result.removed.map((block, index) => (
											<li key={`${block.label}-${index}`}>
												{block.label} <span className="text-(--color-text-secondary)">({formatSize(block.bytes)})</span>
											</li>
										))}
									</ul>
								</div>
							) : (
								<p>There was nothing to cut out. The copy is the same picture.</p>
							)}
							{result.leftovers.length === 0 ? (
								<p className="flex items-start gap-1.5 text-(--color-text-success)">
									<CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
									<span>
										Read again after cleaning: no metadata left.
										{result.kept.length > 0 && ` Still in the file, because the picture needs it: ${result.kept.join(", ").toLowerCase()}.`}
									</span>
								</p>
							) : (
								<p role="alert" className="text-(--color-text-error)">
									Still in the file: {result.leftovers.map((block) => block.label).join(", ")}. Do not share this copy.
								</p>
							)}
						</div>
					</div>
					<div className={DS.actionRow}>
						<span className="min-w-0 break-all text-xs text-(--color-text-secondary)">{result.name}</span>
						<Button type="button" onClick={() => saveBlob(result.blob, result.name)}>
							<Download aria-hidden="true" className="h-4 w-4" />
							Download clean copy
						</Button>
					</div>
				</>
			)}
		</ToolPanel>
	);
}

export default function ImageMetadataRemoverTool() {
	const [entries, setEntries] = useState<Entry[]>([]);
	const [removeColorProfile, setRemoveColorProfile] = useState(false);
	const [neutralNames, setNeutralNames] = useState(false);
	const [zipError, setZipError] = useState("");
	const nextId = useRef(1);
	const runId = useRef(0);
	const urls = useRef(new Set<string>());
	const colorId = useId();
	const nameId = useId();

	useEffect(() => {
		const held = urls.current;
		return () => {
			runId.current++;
			for (const url of held) URL.revokeObjectURL(url);
			held.clear();
		};
	}, []);

	const dropUrl = (entry: Entry) => {
		if (!entry.result) return;
		URL.revokeObjectURL(entry.result.url);
		urls.current.delete(entry.result.url);
	};

	/** Cleans the list one file at a time. A later call takes over, so changing a switch midway is safe. */
	const run = async (list: Entry[], options: { removeColorProfile: boolean; neutralNames: boolean }) => {
		const id = ++runId.current;
		setZipError("");
		setEntries(list);
		for (const [index, entry] of list.entries()) {
			if (entry.result || entry.error) continue;
			let update: Partial<Entry>;
			try {
				const result = await cleanPhoto(entry.file, {
					removeColorProfile: options.removeColorProfile,
					neutralName: options.neutralNames ? `photo-${index + 1}` : null,
				});
				if (id !== runId.current) return;
				const url = URL.createObjectURL(result.blob);
				urls.current.add(url);
				update = { result: { ...result, url } };
			} catch (reason) {
				if (id !== runId.current) return;
				update = { error: errorMessage(reason) };
			}
			setEntries((current) => current.map((item) => (item.id === entry.id ? { ...item, ...update } : item)));
		}
	};

	const addFiles = (files: File[]) => {
		void run([...entries, ...files.map((file) => ({ id: nextId.current++, file }))], { removeColorProfile, neutralNames });
	};

	const redo = (options: { removeColorProfile: boolean; neutralNames: boolean }) => {
		entries.forEach(dropUrl);
		void run(entries.map(({ id, file }) => ({ id, file })), options);
	};

	const remove = (entry: Entry) => {
		dropUrl(entry);
		setEntries((current) => current.filter((item) => item.id !== entry.id));
	};

	const done = entries.filter((entry): entry is Entry & { result: NonNullable<Entry["result"]> } => Boolean(entry.result));
	const isWorking = entries.some((entry) => !entry.result && !entry.error);

	const downloadZip = async () => {
		try {
			const { makeZip } = await import("@/lib/files/zip-write");
			const files: { path: string; file: Blob }[] = [];
			const used = new Set<string>();
			for (const { result } of done) {
				let name = result.name;
				for (let copy = 2; used.has(name); copy++) name = result.name.replace(/(\.\w+)$/, `-${copy}$1`);
				used.add(name);
				files.push({ path: name, file: result.blob });
			}
			saveBlob(await makeZip(files), "clean-photos.zip");
		} catch (reason) {
			setZipError(errorMessage(reason));
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolDropzone
					title="Choose photos to clean"
					subtitle="JPG, PNG, WebP and GIF keep their quality. HEIC, AVIF, BMP and TIFF are saved as a new JPG or PNG."
					accept="image/*,.heic,.heif,.avif,.tif,.tiff,.jxl"
					multiple
					onFiles={addFiles}
				/>
				<div className="space-y-3">
					<ToolSectionTitle icon={<Settings2 aria-hidden="true" className="h-4 w-4" />} title="Options" />
					<div className="flex items-start justify-between gap-3">
						<div className="min-w-0">
							<Label htmlFor={nameId}>Replace file names</Label>
							<p className="text-xs text-(--color-text-secondary)">
								Names such as IMG_20240517_083122 give away the date. Copies become photo-1, photo-2 and so on.
							</p>
						</div>
						<Switch
							id={nameId}
							checked={neutralNames}
							onCheckedChange={(checked) => {
								setNeutralNames(checked);
								redo({ removeColorProfile, neutralNames: checked });
							}}
						/>
					</div>
					<div className="flex items-start justify-between gap-3">
						<div className="min-w-0">
							<Label htmlFor={colorId}>Remove the color profile too</Label>
							<p className="text-xs text-(--color-text-secondary)">
								The profile holds no personal data. Without it, photos from recent phones look duller or shift in color.
							</p>
						</div>
						<Switch
							id={colorId}
							checked={removeColorProfile}
							onCheckedChange={(checked) => {
								setRemoveColorProfile(checked);
								redo({ removeColorProfile: checked, neutralNames });
							}}
						/>
					</div>
				</div>
			</ToolPanel>

			<p role="status" className={entries.length > 0 ? "text-sm text-(--color-text-secondary)" : "sr-only"}>
				{entries.length > 0 &&
					(isWorking
						? `Cleaning ${entries.length} ${entries.length === 1 ? "photo" : "photos"}…`
						: `${done.length} of ${entries.length} ${entries.length === 1 ? "photo" : "photos"} cleaned.`)}
			</p>
			{done.length > 1 && (
				<div className={DS.actionRow}>
					<Button type="button" disabled={isWorking} onClick={() => void downloadZip()}>
						<FolderArchive aria-hidden="true" className="h-4 w-4" />
						Download all {done.length} as ZIP
					</Button>
					<Button type="button" variant="outline" onClick={() => {
						runId.current++;
						entries.forEach(dropUrl);
						setEntries([]);
					}}>
						Clear list
					</Button>
				</div>
			)}
			{zipError && (
				<p role="alert" className="text-sm text-(--color-text-error)">
					{zipError}
				</p>
			)}

			{entries.map((entry) => (
				<PhotoResult key={entry.id} entry={entry} onRemove={() => remove(entry)} />
			))}
		</ToolShell>
	);
}
