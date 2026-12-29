"use client";

/**
 * @file src/components/tools/exam/PhotoCompressor50kb.tsx
 * @description One photo, one KB limit, several finished versions side by side,
 * so the visitor chooses between more pixels and a cleaner picture.
 */

import { Download, Trash2 } from "lucide-react";
import * as React from "react";

import {
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { closePhoto, jpegBlob, type OpenedPhoto, openPhoto, shrinkPhoto } from "@/lib/exam/exam-canvas";
import { CLEAN_QUALITY, formatKb, pickVersions, rangeProblem, versionSides } from "@/lib/exam/file-size";
import { baseName, saveBlob } from "@/lib/image/print-render";
import { cn } from "@/lib/utils";

import { Message } from "./parts";

const WINDOWS = [
	{ label: "Under 50 KB", min: 0, max: 50 },
	{ label: "20 to 50 KB", min: 20, max: 50 },
	{ label: "30 to 50 KB", min: 30, max: 50 },
];

interface Made {
	side: number;
	width: number;
	height: number;
	quality: number;
	size: number;
	filler: number;
	blob: Blob;
	url: string;
}

const describe = (quality: number) =>
	quality >= 85 ? "Clean" : quality >= CLEAN_QUALITY ? "Good" : quality >= 50 ? "Some blocks" : "Visible blocks";

export default function PhotoCompressor50kb() {
	const id = React.useId();
	const [photo, setPhoto] = React.useState<OpenedPhoto | null>(null);
	const [limits, setLimits] = React.useState({ min: "0", max: "50" });
	const [made, setMade] = React.useState<{ versions: Made[]; suggested: number; tooBig: boolean } | null>(null);
	const [chosen, setChosen] = React.useState<number | null>(null);
	const [status, setStatus] = React.useState<"idle" | "opening" | "working">("idle");
	const [error, setError] = React.useState<string | null>(null);

	const photoRef = React.useRef<OpenedPhoto | null>(null);
	const urls = React.useRef<string[]>([]);
	const openRun = React.useRef(0);
	const dropUrls = () => {
		for (const url of urls.current) URL.revokeObjectURL(url);
		urls.current = [];
	};
	React.useEffect(
		() => () => {
			openRun.current++;
			closePhoto(photoRef.current);
			dropUrls();
		},
		[],
	);

	const minKb = Number(limits.min || "0");
	const maxKb = Number(limits.max);
	const problem = rangeProblem(minKb, maxKb);

	const open = async (files: File[]) => {
		if (!files[0]) return;
		const run = ++openRun.current;
		setError(null);
		setStatus("opening");
		try {
			const next = await openPhoto(files[0]);
			if (run !== openRun.current) return closePhoto(next);
			closePhoto(photoRef.current);
			photoRef.current = next;
			setMade(null);
			setChosen(null);
			setPhoto(next);
		} catch (reason) {
			if (run === openRun.current) setError(reason instanceof Error ? reason.message : "The picture could not be opened.");
		} finally {
			if (run === openRun.current) setStatus((now) => (now === "opening" ? "idle" : now));
		}
	};

	React.useEffect(() => {
		if (!photo || problem) return;
		let current = true;
		const timer = setTimeout(async () => {
			setStatus("working");
			try {
				const found: Made[] = [];
				for (const side of versionSides(Math.max(photo.canvas.width, photo.canvas.height))) {
					const result = await shrinkPhoto(photo, minKb, maxKb, { longestSide: side, keepSize: true });
					if (!current) return;
					if (result.status === "over") continue;
					const blob = jpegBlob(result.bytes);
					found.push({ side, width: result.width, height: result.height, quality: result.quality, size: blob.size, filler: result.filler, blob, url: "" });
					// Smaller versions only repeat a picture that is already clean.
					if (found.filter((version) => version.quality >= 85).length >= 2) break;
				}
				const { versions, suggested } = pickVersions(found);
				dropUrls();
				for (const version of versions) urls.current.push((version.url = URL.createObjectURL(version.blob)));
				setMade({ versions, suggested: suggested?.side ?? 0, tooBig: versions.length === 0 });
				setChosen(suggested?.side ?? null);
				setError(null);
			} catch (reason) {
				if (current) setError(reason instanceof Error ? reason.message : "The photo could not be compressed.");
			} finally {
				if (current) setStatus("idle");
			}
		}, 250);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [photo, minKb, maxKb, problem]);

	const remove = () => {
		openRun.current++;
		closePhoto(photoRef.current);
		photoRef.current = null;
		dropUrls();
		setPhoto(null);
		setMade(null);
		setChosen(null);
		setError(null);
		setStatus("idle");
	};

	const pick = made?.versions.find((version) => version.side === chosen) ?? null;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					{photo ? (
						<ToolPanel>
							<ToolSectionTitle>Preview</ToolSectionTitle>
							<div aria-live="polite" aria-busy={status === "working"} className="space-y-4">
								{pick ? (
									<>
										<ToolPreviewFrame className={cn("flex justify-center transition-opacity", status === "working" && "opacity-50")}>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={pick.url}
												width={pick.width}
												height={pick.height}
												alt={`Compressed photo, ${pick.width} × ${pick.height} pixels`}
												className="h-auto max-h-96 w-auto max-w-full object-contain"
											/>
										</ToolPreviewFrame>
										<p className="text-sm text-(--color-text-primary)">
											<strong>{formatKb(pick.size)}</strong>, {pick.width} × {pick.height} pixels, JPEG quality {pick.quality} of 100.
										</p>
										{pick.filler > 0 && (
											<p className="text-xs text-(--color-text-secondary)">
												The picture alone is {formatKb(pick.size - pick.filler)}. Empty comment data lifts the file over {minKb} KB without changing how it looks.
											</p>
										)}
									</>
								) : (
									<p className="text-sm text-(--color-text-secondary)">{made?.tooBig ? "No version fits this limit." : "Compressing…"}</p>
								)}
							</div>
							{photo.jpeg && !problem && photo.bytes <= maxKb * 1000 && photo.bytes >= minKb * 1024 && (
								<Message tone="ok">Your original is a JPEG of {formatKb(photo.bytes)}, already inside this limit. You can upload it as it is.</Message>
							)}
							{made?.tooBig && (
								<Message tone="error" title={`Nothing fits under ${maxKb} KB`}>
									Even a 150-pixel version of this photo is larger. Raise the maximum.
								</Message>
							)}
							{pick && (
								<Button
									type="button"
									className="w-full"
									disabled={status === "working"}
									onClick={() => saveBlob(pick.blob, `${baseName(photo.name)}-${pick.width}x${pick.height}.jpg`)}
								>
									<Download aria-hidden="true" className="h-4 w-4" />
									Download JPG ({formatKb(pick.size)})
								</Button>
							)}
							<ToolFileBar>
								<span className="min-w-0 [overflow-wrap:anywhere]">
									{photo.name} · {photo.original.width} × {photo.original.height} px · {formatKb(photo.bytes)}
								</span>
								<Button type="button" size="sm" variant="outline" onClick={remove}>
									<Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
									Remove
								</Button>
							</ToolFileBar>
						</ToolPanel>
					) : (
						<ToolDropzone
							title={status === "opening" ? "Opening the photo…" : "Choose or drop one photo"}
							subtitle="JPG, PNG, WebP or HEIC, straight from your phone"
							accept="image/*,.heic,.heif"
							disabled={status === "opening"}
							onFiles={open}
						/>
					)}
					{error && <Message tone="error">{error}</Message>}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle description="Many forms set a minimum too. Read the line next to the upload button.">What the form accepts</ToolSectionTitle>
						<div className="flex flex-wrap gap-2">
							{WINDOWS.map((option) => {
								const on = option.min === minKb && option.max === maxKb;
								return (
									<Button
										key={option.label}
										type="button"
										size="sm"
										variant={on ? "default" : "outline"}
										aria-pressed={on}
										onClick={() => setLimits({ min: String(option.min), max: String(option.max) })}
									>
										{option.label}
									</Button>
								);
							})}
						</div>
						<div className="grid grid-cols-2 gap-4">
							<ToolField
								label="From (KB)"
								fieldId={`${id}-min`}
								type="number"
								inputMode="decimal"
								min={0}
								value={limits.min}
								onChange={(event) => setLimits({ ...limits, min: event.target.value })}
							/>
							<ToolField
								label="Up to (KB)"
								fieldId={`${id}-max`}
								type="number"
								inputMode="decimal"
								min={1}
								value={limits.max}
								onChange={(event) => setLimits({ ...limits, max: event.target.value })}
							/>
						</div>
						{problem && <Message tone="error">{problem}</Message>}
					</ToolPanel>
					{made && made.versions.length > 0 && (
						<ToolPanel>
							<ToolSectionTitle description="Every version fits your limit. Fewer pixels means a cleaner picture.">Pick a version</ToolSectionTitle>
							<ul className="space-y-2">
								{made.versions.map((version) => {
									const on = version.side === chosen;
									return (
										<li key={version.side}>
											<button
												type="button"
												aria-pressed={on}
												onClick={() => setChosen(version.side)}
												className={cn(
													"flex min-h-11 w-full items-center gap-3 border p-2 text-left text-sm rounded-(--radius-container) focus-visible:outline-2 focus-visible:outline-(--color-accent)",
													on ? "border-(--color-accent) bg-(--color-background-muted)" : "border-(--color-border)",
												)}
											>
												{/* eslint-disable-next-line @next/next/no-img-element */}
												<img src={version.url} alt="" className="h-14 w-14 shrink-0 bg-(--color-background-muted) object-contain" />
												<span className="min-w-0 flex-1">
													<span className="block font-medium text-(--color-text-primary)">
														{version.width} × {version.height} px
														{version.side === made.suggested && " (suggested)"}
													</span>
													<span className="block text-xs text-(--color-text-secondary)">
														{formatKb(version.size)} · {describe(version.quality)}
														{on && " · showing now"}
													</span>
												</span>
											</button>
										</li>
									);
								})}
							</ul>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
