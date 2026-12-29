"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Check, Copy, Download, ExternalLink, ListTree, MapPin, Trash2 } from "lucide-react";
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
import {
	allTagRows,
	type ExpandedTags,
	hasPhotoMetadata,
	photoFacts,
	readGps,
	toDecimal,
	toDms,
} from "@/lib/image/exif-summary";
import { baseName, looksLikeImage, saveBlob } from "@/lib/image/print-render";

interface Loaded {
	name: string;
	size: number;
	url: string;
	tags: ExpandedTags;
}

const TIFF_NAME = /\.tiff?$/i;

export default function ExifReaderTool() {
	const [photo, setPhoto] = useState<Loaded | null>(null);
	const [error, setError] = useState("");
	const [reading, setReading] = useState(false);
	const [previewFailed, setPreviewFailed] = useState(false);
	const [filter, setFilter] = useState("");
	const [copied, setCopied] = useState("");
	const loadId = useRef(0);
	const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	useEffect(() => {
		const url = photo?.url;
		return () => {
			if (url) URL.revokeObjectURL(url);
		};
	}, [photo?.url]);
	useEffect(() => () => clearTimeout(copyTimer.current), []);

	const openFiles = async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		const id = ++loadId.current;
		setError("");
		if (!looksLikeImage(file) && !TIFF_NAME.test(file.name)) {
			setError(`${file.name} is not an image. Choose a JPG, HEIC, PNG, WebP or TIFF file.`);
			return;
		}
		setReading(true);
		try {
			const ExifReader = (await import("exifreader")).default;
			let tags: ExpandedTags = {};
			try {
				tags = ExifReader.load(await file.arrayBuffer(), { expanded: true }) as unknown as ExpandedTags;
			} catch (reason) {
				// The library throws when a valid image simply has nothing to report.
				if (!/no exif data/i.test(reason instanceof Error ? reason.message : "")) throw reason;
			}
			if (id !== loadId.current) return;
			setPreviewFailed(false);
			setFilter("");
			setPhoto({ name: file.name, size: file.size, url: URL.createObjectURL(file), tags });
		} catch {
			if (id === loadId.current) setError(`${file.name} could not be read. The file may be damaged or not really an image.`);
		} finally {
			if (id === loadId.current) setReading(false);
		}
	};

	const facts = useMemo(() => (photo ? photoFacts(photo.tags) : []), [photo]);
	const gps = useMemo(() => (photo ? readGps(photo.tags) : null), [photo]);
	const rows = useMemo(() => (photo ? allTagRows(photo.tags) : []), [photo]);
	const needle = filter.trim().toLowerCase();
	const shown = needle ? rows.filter((row) => `${row.group} ${row.name} ${row.value}`.toLowerCase().includes(needle)) : rows;

	const copy = async (what: string, text: string) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(what);
			clearTimeout(copyTimer.current);
			copyTimer.current = setTimeout(() => setCopied(""), 2000);
		} catch {
			setError("The browser blocked copying. Select the text and copy it by hand.");
		}
	};

	const downloadJson = () => {
		if (!photo) return;
		const groups: Record<string, Record<string, string>> = {};
		for (const row of rows) {
			groups[row.group] ??= {};
			groups[row.group][row.name] = row.value;
		}
		const body = JSON.stringify({ file: photo.name, ...(gps ? { position: gps } : {}), tags: groups }, null, 2);
		saveBlob(new Blob([body], { type: "application/json" }), `${baseName(photo.name)}-metadata.json`);
	};

	return (
		<ToolShell>
			<ToolPanel>
				{photo ? (
					<ToolFileBar>
						<span className="min-w-0 break-all">
							<strong className="text-(--color-text-primary)">{photo.name}</strong> · {(photo.size / 1024).toFixed(1)} KB
						</span>
						<Button
							variant="ghost"
							size="sm"
							onClick={() => {
								loadId.current++;
								setPhoto(null);
							}}
						>
							<Trash2 aria-hidden="true" className="mr-1.5 h-4 w-4" />
							Choose another photo
						</Button>
					</ToolFileBar>
				) : (
					<ToolDropzone
						title="Choose a photo to read"
						subtitle="JPG, HEIC, PNG, WebP, AVIF or TIFF. Use the original file, not a copy from a chat app."
						accept="image/*,.heic,.heif,.tif,.tiff"
						onFiles={openFiles}
						disabled={reading}
					/>
				)}
				{error && (
					<p role="alert" className="break-words text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>

			{photo && (
				<>
					<ToolGrid>
						<ToolGridMain>
							<ToolPanel>
								<ToolSectionTitle icon={<MapPin aria-hidden="true" className="h-4 w-4" />} title="Location" />
								{gps ? (
									<div className="space-y-3">
										<p className="text-sm font-semibold text-(--color-text-warning)">This photo stores where it was taken.</p>
										<p className="font-mono text-lg font-semibold">{toDecimal(gps)}</p>
										<p className="text-sm text-(--color-text-secondary)">
											{toDms(gps.latitude, "latitude")}, {toDms(gps.longitude, "longitude")}
											{gps.altitude !== null && ` · ${gps.altitude.toFixed(1)} m ${gps.altitude < 0 ? "(below sea level)" : "above sea level"}`}
										</p>
										<div className="flex flex-wrap items-center gap-2">
											<Button size="sm" variant="outline" onClick={() => copy("gps", toDecimal(gps))}>
												{copied === "gps" ? (
													<Check aria-hidden="true" className="mr-1.5 h-4 w-4" />
												) : (
													<Copy aria-hidden="true" className="mr-1.5 h-4 w-4" />
												)}
												{copied === "gps" ? "Copied" : "Copy coordinates"}
											</Button>
											<a
												href={`https://www.openstreetmap.org/?mlat=${gps.latitude.toFixed(6)}&mlon=${gps.longitude.toFixed(6)}#map=16/${gps.latitude.toFixed(6)}/${gps.longitude.toFixed(6)}`}
												target="_blank"
												rel="noopener noreferrer nofollow"
												className="inline-flex min-h-9 items-center gap-1.5 text-sm underline underline-offset-4"
											>
												<ExternalLink aria-hidden="true" className="h-4 w-4" />
												Show on OpenStreetMap
											</a>
										</div>
										<p className="text-xs text-(--color-text-secondary)">
											The map link sends these coordinates to openstreetmap.org. Nothing is sent until you press it.
										</p>
									</div>
								) : (
									<p className="text-sm">No GPS location in this file.</p>
								)}
							</ToolPanel>

							<ToolPanel>
								<ToolSectionTitle icon={<Camera aria-hidden="true" className="h-4 w-4" />} title="Camera and date" />
								{facts.length > 0 ? (
									<dl className="divide-y divide-(--color-border) text-sm">
										{facts.map((fact) => (
											<div key={fact.label} className="grid grid-cols-[8rem_1fr] gap-3 py-2 first:pt-0 last:pb-0">
												<dt className="text-(--color-text-secondary)">{fact.label}</dt>
												<dd className="min-w-0 break-words font-medium">{fact.value}</dd>
											</div>
										))}
									</dl>
								) : (
									<p className="text-sm">
										{hasPhotoMetadata(photo.tags)
											? "No camera, date or exposure fields. The other tags are listed below."
											: "This file has no EXIF data. Many screenshots have none, and apps that shrink a photo before sending it usually remove it. Ask for the original file."}
									</p>
								)}
							</ToolPanel>
						</ToolGridMain>
						<ToolGridSide>
							<ToolPreviewFrame className="flex min-h-40 items-center justify-center">
								{previewFailed ? (
									<p className="text-center text-sm text-(--color-text-secondary)">
										This browser cannot show this format, but its tags were read.
									</p>
								) : (
									// eslint-disable-next-line @next/next/no-img-element
									<img
										src={photo.url}
										alt={`Preview of ${photo.name}`}
										onError={() => setPreviewFailed(true)}
										className="max-h-80 max-w-full object-contain"
									/>
								)}
							</ToolPreviewFrame>
						</ToolGridSide>
					</ToolGrid>

					{rows.length > 0 && (
						<ToolPanel>
							<div className="flex flex-wrap items-center justify-between gap-3">
								<ToolSectionTitle icon={<ListTree aria-hidden="true" className="h-4 w-4" />} title={rows.length === 1 ? "1 tag" : `All ${rows.length} tags`} />
								<div className="flex flex-wrap gap-2">
									<Button
										size="sm"
										variant="outline"
										onClick={() => copy("all", rows.map((row) => `${row.group}\t${row.name}\t${row.value}`).join("\n"))}
									>
										<Copy aria-hidden="true" className="mr-1.5 h-4 w-4" />
										{copied === "all" ? "Copied" : "Copy all"}
									</Button>
									<Button size="sm" variant="outline" onClick={downloadJson}>
										<Download aria-hidden="true" className="mr-1.5 h-4 w-4" />
										Download JSON
									</Button>
								</div>
							</div>
							<ToolField label="Filter tags" placeholder="For example: date, lens, gps" value={filter} onChange={(e) => setFilter(e.target.value)} />
							{/* Scrolls inside its own box, so it has to be reachable by keyboard. */}
							<div className="max-h-96 overflow-y-auto" tabIndex={0} role="region" aria-label="All tags">
								<table className="w-full table-fixed text-left text-sm">
									<thead className="text-xs text-(--color-text-secondary)">
										<tr>
											<th scope="col" className="w-2/5 py-2 pr-3 font-medium">Tag</th>
											<th scope="col" className="py-2 font-medium">Value</th>
										</tr>
									</thead>
									<tbody>
										{shown.map((row, index) => (
											<tr key={`${row.group}-${row.name}-${index}`} className="border-t border-(--color-border) align-top">
												<td className="break-words py-1.5 pr-3">
													{row.name}
													<span className="block text-xs text-(--color-text-secondary)">{row.group}</span>
												</td>
												<td className="break-words py-1.5">{row.value.length > 300 ? `${row.value.slice(0, 300)}…` : row.value}</td>
											</tr>
										))}
									</tbody>
								</table>
								{shown.length === 0 && <p className="py-3 text-sm text-(--color-text-secondary)">No tag matches “{filter}”.</p>}
							</div>
						</ToolPanel>
					)}
				</>
			)}
			<p role="status" className="sr-only">
				{reading ? "Reading photo" : photo ? `Tags found: ${rows.length}. ${gps ? "The photo has a GPS location." : "No GPS location."}` : ""}
			</p>
		</ToolShell>
	);
}
