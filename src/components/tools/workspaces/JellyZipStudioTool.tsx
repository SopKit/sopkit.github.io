"use client";

import * as React from "react";
import type JSZip from "jszip";
import { AlertTriangle, Download, FileText, Folder, Trash2 } from "lucide-react";
import {
	ToolDropzone,
	ToolField,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";

interface ZipEntryInfo {
	name: string;
	dir: boolean;
	date: Date;
}

function formatBytes(bytes: number, decimals = 2): string {
	if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
	const k = 1024;
	const sizes = ["B", "KB", "MB", "GB", "TB"];
	const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
	const val = bytes / Math.pow(k, i);
	return `${val.toFixed(i === 0 ? 0 : decimals)} ${sizes[i]}`;
}

function downloadBlob(blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = filename;
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function JellyZipStudioTool() {
	const [tab, setTab] = React.useState<"inspect" | "create">("inspect");
	const [loadedZip, setLoadedZip] = React.useState<JSZip | null>(null);
	const [entries, setEntries] = React.useState<ZipEntryInfo[]>([]);
	const [zipName, setZipName] = React.useState("");
	const [packFiles, setPackFiles] = React.useState<File[]>([]);
	const [archiveName, setArchiveName] = React.useState("archive.zip");
	const [busy, setBusy] = React.useState(false);
	const [error, setError] = React.useState("");

	const inspectZip = React.useCallback(async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		setError("");
		setBusy(true);
		try {
			const JSZipLib = (await import("jszip")).default;
			const zip = await JSZipLib.loadAsync(await file.arrayBuffer());
			const list: ZipEntryInfo[] = [];
			zip.forEach((relativePath, fileObj) => {
				list.push({ name: relativePath, dir: fileObj.dir, date: fileObj.date });
			});
			setLoadedZip(zip);
			setZipName(file.name);
			setEntries(list);
		} catch {
			setError("Invalid or unsupported ZIP archive.");
		} finally {
			setBusy(false);
		}
	}, []);

	const extractSingle = async (path: string) => {
		if (!loadedZip) return;
		const entry = loadedZip.file(path);
		if (!entry) return;
		const blob = await entry.async("blob");
		const cleanName = path.split("/").pop() || "file";
		downloadBlob(blob, cleanName);
	};

	const buildZip = async () => {
		if (packFiles.length === 0) return;
		setBusy(true);
		setError("");
		try {
			const JSZipLib = (await import("jszip")).default;
			const zip = new JSZipLib();
			for (const file of packFiles) {
				zip.file(file.name, await file.arrayBuffer());
			}
			const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
			const finalName = archiveName.trim().endsWith(".zip")
				? archiveName.trim()
				: `${archiveName.trim() || "archive"}.zip`;
			downloadBlob(blob, finalName);
		} catch (e) {
			setError(e instanceof Error ? e.message : String(e));
		} finally {
			setBusy(false);
		}
	};

	return (
		<ToolShell>
			<ToolPanel className="space-y-5">
				<ToolModeTabs
					ariaLabel="ZIP studio mode"
					value={tab}
					onChange={(val) => {
						setTab(val as "inspect" | "create");
						setError("");
					}}
					tabs={[
						{ value: "inspect", label: "Inspect & Extract ZIP" },
						{ value: "create", label: "Create ZIP Archive" },
					]}
				/>

				{error && (
					<div
						role="alert"
						className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
					>
						<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
						<span>{error}</span>
					</div>
				)}

				{tab === "inspect" ? (
					<div className="space-y-4">
						<ToolDropzone
							title="Drop a ZIP archive here or click to browse"
							subtitle="Inspect archive contents and extract individual files locally"
							accept=".zip,application/zip"
							disabled={busy}
							onFiles={inspectZip}
						/>

						{entries.length > 0 && (
							<div className="space-y-3">
								<ToolSectionTitle
									title={`${zipName} — ${entries.filter((entry) => !entry.dir).length} files`}
								/>
								<div className="max-h-96 space-y-2 overflow-y-auto pr-1">
									{entries.map((entry) => (
										<div
											key={entry.name}
											className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 px-3.5 py-2.5"
										>
											<div className="flex items-center gap-2.5 min-w-0 flex-1">
												{entry.dir ? (
													<Folder className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
												) : (
													<FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
												)}
												<div className="min-w-0 flex-1">
													<div className="truncate font-mono text-xs font-semibold text-foreground">
														{entry.name}
													</div>
													<div className="font-mono text-[11px] text-muted-foreground">
														{entry.date.toLocaleString()}
													</div>
												</div>
											</div>
											{!entry.dir && (
												<Button
													type="button"
													variant="outline"
													size="sm"
													onClick={() => void extractSingle(entry.name)}
													className="shrink-0 rounded-xl"
												>
													<Download className="h-3.5 w-3.5" />
													<span>Download</span>
												</Button>
											)}
										</div>
									))}
								</div>
							</div>
						)}
					</div>
				) : (
					<div className="space-y-4">
						<ToolDropzone
							title="Drop files to pack into a ZIP archive"
							subtitle="Select multiple files to compress locally using DEFLATE"
							multiple
							disabled={busy}
							onFiles={(files) => setPackFiles((prev) => [...prev, ...files])}
						/>

						{packFiles.length > 0 && (
							<div className="space-y-4">
								<ToolSectionTitle title={`Selected Files (${packFiles.length})`} />
								<div className="max-h-72 space-y-2 overflow-y-auto pr-1">
									{packFiles.map((file, idx) => (
										<div
											key={`${file.name}-${idx}`}
											className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 px-3.5 py-2"
										>
											<span className="truncate text-xs font-semibold text-foreground">
												{file.name}{" "}
												<span className="font-mono font-normal text-muted-foreground">
													({formatBytes(file.size)})
												</span>
											</span>
											<Button
												type="button"
												variant="ghost"
												size="icon"
												aria-label={`Remove ${file.name}`}
												onClick={() => setPackFiles((prev) => prev.filter((_, i) => i !== idx))}
												className="h-8 w-8 shrink-0 rounded-full"
											>
												<Trash2 className="h-3.5 w-3.5" />
											</Button>
										</div>
									))}
								</div>

								<div className="flex flex-wrap items-end gap-3">
									<ToolField
										label="Archive filename"
										htmlFor="jelly-zip-archive-name"
										type="text"
										value={archiveName}
										onChange={(e) => setArchiveName(e.target.value)}
										className="w-full sm:w-64 font-mono"
									/>
									<Button
										type="button"
										size="lg"
										onClick={() => void buildZip()}
										disabled={busy}
										className="rounded-xl"
									>
										<Download className="h-4 w-4" />
										<span>{busy ? "Processing..." : "Pack & Download ZIP"}</span>
									</Button>
								</div>
							</div>
						)}
					</div>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
