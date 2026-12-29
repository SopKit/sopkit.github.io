"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FolderArchive, Images, Trash2 } from "lucide-react";
import {
	ToolDropzone,
	ToolFileBar,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import type { IconPicture } from "@/lib/image/ico";
import { baseName, saveBlob } from "@/lib/image/print-render";

interface Picture extends IconPicture {
	url: string;
	fileName: string;
}

interface OpenIcon {
	id: number;
	name: string;
	bytes: number;
	note: string;
	pictures: Picture[];
}

const pngBlob = (picture: IconPicture) => new Blob([picture.png as BlobPart], { type: "image/png" });

export default function IcoToPngTool() {
	const [icons, setIcons] = useState<OpenIcon[]>([]);
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	const [reading, setReading] = useState(false);
	const nextId = useRef(1);
	const urls = useRef<Set<string>>(new Set());

	useEffect(() => {
		const made = urls.current;
		return () => {
			for (const url of made) URL.revokeObjectURL(url);
			made.clear();
		};
	}, []);

	const openFiles = async (files: File[]) => {
		setReading(true);
		setError("");
		setStatus("");
		const { readIconFile } = await import("@/lib/image/ico");
		const problems: string[] = [];
		const opened: OpenIcon[] = [];
		for (const file of files) {
			try {
				const result = readIconFile(new Uint8Array(await file.arrayBuffer()));
				const seen = new Map<string, number>();
				const pictures = result.pictures.map((picture) => {
					const size = `${picture.width}x${picture.height}`;
					const copy = (seen.get(size) ?? 0) + 1;
					seen.set(size, copy);
					const url = URL.createObjectURL(pngBlob(picture));
					urls.current.add(url);
					return { ...picture, url, fileName: `${baseName(file.name)}-${size}${copy > 1 ? `-${picture.bits}bit` : ""}.png` };
				});
				const notes = [
					result.kind === "cursor" ? "This is a mouse cursor file." : "",
					result.kind === "png" ? "This file is really a PNG with an .ico name, so there is only one picture." : "",
					result.skipped > 0 ? `${result.skipped} damaged ${result.skipped === 1 ? "picture was" : "pictures were"} left out.` : "",
				];
				opened.push({ id: nextId.current++, name: file.name, bytes: file.size, note: notes.filter(Boolean).join(" "), pictures });
			} catch (reason) {
				problems.push(`${file.name}: ${reason instanceof Error ? reason.message : "could not be read."}`);
			}
		}
		setIcons((current) => [...current, ...opened]);
		setError(problems.join("\n"));
		setReading(false);
	};

	const remove = (icon: OpenIcon) => {
		for (const picture of icon.pictures) {
			URL.revokeObjectURL(picture.url);
			urls.current.delete(picture.url);
		}
		setIcons((current) => current.filter((other) => other.id !== icon.id));
		setStatus("");
	};

	const saveOne = (picture: Picture) => {
		saveBlob(pngBlob(picture), picture.fileName);
		setStatus(`Saved ${picture.fileName}.`);
	};

	const saveAll = async (icon: OpenIcon) => {
		const { zipSync } = await import("fflate");
		const entries: Record<string, Uint8Array> = {};
		icon.pictures.forEach((picture, index) => {
			entries[entries[picture.fileName] ? `${index + 1}-${picture.fileName}` : picture.fileName] = picture.png;
		});
		const name = `${baseName(icon.name)}-png.zip`;
		saveBlob(new Blob([zipSync(entries, { level: 0 }) as BlobPart], { type: "application/zip" }), name);
		setStatus(`Saved ${name} with ${icon.pictures.length} pictures.`);
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolDropzone
					title="Choose an ICO file"
					subtitle="Favicons, Windows app icons and .cur cursors. Every size inside is listed."
					accept=".ico,.cur,image/x-icon,image/vnd.microsoft.icon"
					multiple
					disabled={reading}
					onFiles={openFiles}
				/>
				{error && (
					<p role="alert" className="whitespace-pre-line break-words text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>
			{icons.map((icon) => (
				<ToolPanel key={icon.id}>
					<ToolSectionTitle
						icon={<Images aria-hidden="true" className="h-4 w-4" />}
						title={`${icon.pictures.length} ${icon.pictures.length === 1 ? "picture" : "pictures"} inside`}
					/>
					<ToolFileBar>
						<span className="min-w-0 break-all">
							<strong className="text-(--color-text-primary)">{icon.name}</strong> · {(icon.bytes / 1024).toFixed(1)} KB
						</span>
						<Button variant="ghost" size="sm" onClick={() => remove(icon)} aria-label={`Remove ${icon.name}`}>
							<Trash2 aria-hidden="true" className="mr-1.5 h-4 w-4" />
							Remove
						</Button>
					</ToolFileBar>
					{icon.note && <p className="text-sm text-(--color-text-secondary)">{icon.note}</p>}
					<ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
						{icon.pictures.map((picture, index) => (
							<li key={picture.url} className="flex flex-col gap-3">
								<ToolPreviewFrame className="sopkit-checker flex h-40 items-center justify-center p-3">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={picture.url}
										alt={`${picture.width} by ${picture.height} pixel version`}
										className="max-h-full max-w-full object-contain"
									/>
								</ToolPreviewFrame>
								<div className="text-sm">
									<p className="font-semibold">
										{picture.width} × {picture.height} px{index === 0 && icon.pictures.length > 1 ? " (largest)" : ""}
									</p>
									<p className="text-xs text-(--color-text-secondary)">
										{picture.bits}-bit color, stored as {picture.stored === "PNG" ? "PNG" : "a bitmap"}
									</p>
								</div>
								<Button size="sm" variant={index === 0 ? "default" : "outline"} onClick={() => saveOne(picture)}>
									<Download aria-hidden="true" className="mr-1.5 h-4 w-4" />
									Save {picture.width} × {picture.height} PNG
								</Button>
							</li>
						))}
					</ul>
					{icon.pictures.length > 1 && (
						<Button variant="outline" onClick={() => void saveAll(icon)}>
							<FolderArchive aria-hidden="true" className="mr-2 h-4 w-4" />
							Save all {icon.pictures.length} as ZIP
						</Button>
					)}
				</ToolPanel>
			))}
			<p role="status" className="text-sm text-(--color-text-success)">
				{status}
			</p>
		</ToolShell>
	);
}
