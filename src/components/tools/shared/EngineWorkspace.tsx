"use client";

import * as React from "react";
import {
	AlertTriangle,
	Check,
	CheckCircle2,
	Copy,
	Download,
	FolderArchive,
	Info,
	Loader2,
	Play,
	RotateCcw,
	Trash2,
	X,
} from "lucide-react";
import {
	ToolDropzone,
	ToolField,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { trackToolAction } from "@/lib/analytics";
import { loadEngineTool, type EngineBundleKey } from "@/lib/engines/engine-loader";
import type { EngineFieldDefinition, EngineOutputItem, EngineToolDefinition } from "@/lib/engines/types";

export interface EngineWorkspaceProps {
	toolId: string;
	toolName?: string;
	toolDescription?: string;
	category?: string;
	bundle: EngineBundleKey;
	engineSlug: string;
	presetValues?: Record<string, unknown>;
}

interface NormalizedOutput {
	id: string;
	name?: string;
	text?: string;
	html?: string;
	blob?: Blob;
	objectUrl?: string;
	kind: "image" | "audio" | "video" | "html" | "binary" | "text";
}

function formatBytes(size: number): string {
	if (size < 1024) return `${size} B`;
	if (size < 1048576) return `${(size / 1024).toFixed(1)} KB`;
	return `${(size / 1048576).toFixed(2)} MB`;
}

function detectBlobKind(blob: Blob, name?: string): NormalizedOutput["kind"] {
	const type = (blob.type || "").toLowerCase();
	const lower = (name || "").toLowerCase();
	if (type.startsWith("image/") || /\.(png|jpe?g|webp|avif|gif|svg|bmp|ico)$/i.test(lower)) {
		return "image";
	}
	if (type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|opus)$/i.test(lower)) {
		return "audio";
	}
	if (type.startsWith("video/") || /\.(mp4|webm|mov|mkv)$/i.test(lower)) {
		return "video";
	}
	if (type.startsWith("text/") || type.includes("json") || type.includes("xml") || type.includes("sql") || type.includes("yaml") || type.includes("toml")) {
		return "text";
	}
	return "binary";
}

function triggerDownload(blob: Blob, filename: string) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 15_000);
}

export default function EngineWorkspace({
	toolId,
	toolName,
	toolDescription,
	category,
	bundle,
	engineSlug,
	presetValues,
}: EngineWorkspaceProps) {
	const [engineDef, setEngineDef] = React.useState<EngineToolDefinition | null>(null);
	const [loadError, setLoadError] = React.useState<string>("");
	const [values, setValues] = React.useState<Record<string, any>>({});
	const [outputs, setOutputs] = React.useState<NormalizedOutput[]>([]);
	const [isRunning, setIsRunning] = React.useState(false);
	const [runError, setRunError] = React.useState<string>("");
	const [statusMsg, setStatusMsg] = React.useState<string>("");
	const [copiedId, setCopiedId] = React.useState<string | null>(null);
	const abortRef = React.useRef<AbortController | null>(null);
	const urlsRef = React.useRef<string[]>([]);

	const revokeUrls = React.useCallback(() => {
		for (const url of urlsRef.current) {
			URL.revokeObjectURL(url);
		}
		urlsRef.current = [];
	}, []);

	React.useEffect(() => {
		let cancelled = false;
		setLoadError("");
		setEngineDef(null);

		loadEngineTool(bundle, engineSlug)
			.then((def) => {
				if (cancelled) return;
				if (!def) {
					setLoadError(`Processing engine "${engineSlug}" could not be loaded.`);
					return;
				}
				const defaults: Record<string, any> = {};
				for (const f of def.fields || []) {
					if (f.type === "file") {
						defaults[f.name] = [];
					} else if (presetValues && f.name in presetValues) {
						defaults[f.name] = presetValues[f.name];
					} else if (f.default !== undefined) {
						defaults[f.name] = f.default;
					} else if (f.type === "select" && f.options?.length) {
						defaults[f.name] = f.options[0];
					} else if (f.type === "checkbox") {
						defaults[f.name] = false;
					} else {
						defaults[f.name] = "";
					}
				}
				setEngineDef(def);
				setValues(defaults);
			})
			.catch((err) => {
				if (!cancelled) {
					setLoadError(err?.message || "Failed to load processing module.");
				}
			});

		return () => {
			cancelled = true;
			abortRef.current?.abort();
			revokeUrls();
		};
	}, [bundle, engineSlug, presetValues, revokeUrls]);

	const handleFieldChange = (name: string, val: unknown) => {
		setValues((prev) => ({ ...prev, [name]: val }));
	};

	const handleReset = () => {
		if (!engineDef) return;
		abortRef.current?.abort();
		revokeUrls();
		const defaults: Record<string, any> = {};
		for (const f of engineDef.fields || []) {
			if (f.type === "file") defaults[f.name] = [];
			else if (presetValues && f.name in presetValues) defaults[f.name] = presetValues[f.name];
			else if (f.default !== undefined) defaults[f.name] = f.default;
			else if (f.type === "select" && f.options?.length) defaults[f.name] = f.options[0];
			else if (f.type === "checkbox") defaults[f.name] = false;
			else defaults[f.name] = "";
		}
		setValues(defaults);
		setOutputs([]);
		setRunError("");
		setStatusMsg("");
		trackToolAction(toolId, "reset");
	};

	const normalizeResults = React.useCallback(
		(raw: unknown): NormalizedOutput[] => {
			revokeUrls();
			if (raw == null) return [];
			const list: EngineOutputItem[] =
				typeof raw === "string"
					? [{ text: raw }]
					: Array.isArray(raw)
						? raw
						: typeof raw === "object"
							? [raw as EngineOutputItem]
							: [{ text: String(raw) }];

			return list.map((item, idx) => {
				let objectUrl: string | undefined;
				let kind: NormalizedOutput["kind"] = "text";
				if (item.html) {
					kind = "html";
				} else if (item.blob instanceof Blob) {
					kind = detectBlobKind(item.blob, item.name);
					if (kind === "image" || kind === "audio" || kind === "video") {
						objectUrl = URL.createObjectURL(item.blob);
						urlsRef.current.push(objectUrl);
					}
				}
				return {
					id: `${toolId}-out-${idx}`,
					name: item.name,
					text: item.text,
					html: item.html,
					blob: item.blob,
					objectUrl,
					kind,
				};
			});
		},
		[revokeUrls, toolId],
	);

	const runOperation = async (customFn?: EngineToolDefinition["run"]) => {
		const runner = customFn || engineDef?.run;
		if (!runner) return;

		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;

		setIsRunning(true);
		setRunError("");
		setStatusMsg("");
		const startedAt = performance.now();
		trackToolAction(toolId, "start");

		try {
			const result = await runner(values, { signal: controller.signal });
			if (controller.signal.aborted) return;

			const normalized = normalizeResults(result);
			setOutputs(normalized);
			setStatusMsg("Completed locally in your browser.");
			trackToolAction(toolId, "complete", { durationMs: Math.round(performance.now() - startedAt) });
		} catch (err: any) {
			if (controller.signal.aborted) return;
			const message = err?.message || String(err) || "Operation failed.";
			setRunError(message);
			trackToolAction(toolId, "error", { errorType: err?.name || "Error" });
		} finally {
			if (!controller.signal.aborted) {
				setIsRunning(false);
			}
		}
	};

	const handleCopy = async (id: string, text: string) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopiedId(id);
			trackToolAction(toolId, "copy");
			setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
		} catch {
			setRunError("Clipboard write was blocked by the browser.");
		}
	};

	const handleDownloadAllZip = async () => {
		const downloadables = outputs.filter((o): o is NormalizedOutput & { blob: Blob } => Boolean(o.blob));
		if (downloadables.length < 2) return;
		const JSZip = (await import("jszip")).default;
		const zip = new JSZip();
		const used = new Set<string>();
		downloadables.forEach((item, index) => {
			let fname = item.name || `output-${index + 1}`;
			if (used.has(fname)) fname = `${index + 1}-${fname}`;
			used.add(fname);
			zip.file(fname, item.blob);
		});
		const archive = await zip.generateAsync({ type: "blob" });
		triggerDownload(archive, `${toolId}-outputs.zip`);
		trackToolAction(toolId, "download", { format: "zip" });
	};

	if (loadError) {
		return (
			<ToolShell>
				<ToolPanel>
					<div className="flex items-start gap-3 text-sm text-destructive">
						<AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
						<div>
							<p className="font-semibold">Failed to load tool module</p>
							<p className="mt-1 text-muted-foreground">{loadError}</p>
						</div>
					</div>
				</ToolPanel>
			</ToolShell>
		);
	}

	if (!engineDef) {
		return (
			<ToolShell>
				<ToolPanel>
					<div className="flex items-center justify-center py-14 gap-3 text-sm text-muted-foreground">
						<Loader2 className="h-5 w-5 animate-spin" />
						<span>Loading browser engine...</span>
					</div>
				</ToolPanel>
			</ToolShell>
		);
	}

	if (engineDef.Component) {
		const CustomComponent = engineDef.Component;
		return (
			<ToolShell>
				<CustomComponent
					tool={{
						id: toolId,
						slug: engineSlug,
						name: toolName || toolId,
						description: toolDescription,
						category,
					}}
				/>
			</ToolShell>
		);
	}

	const fields: EngineFieldDefinition[] = engineDef.fields || [];
	const fileFields = fields.filter((f) => f.type === "file");
	const otherFields = fields.filter((f) => f.type !== "file");
	const downloadableCount = outputs.filter((o) => Boolean(o.blob)).length;

	return (
		<ToolShell>
			{(engineDef.warning || engineDef.note) && (
				<ToolPanel className="bg-muted/40">
					<div className="flex items-start gap-2.5 text-sm text-foreground">
						{engineDef.warning ? (
							<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-500" />
						) : (
							<Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
						)}
						<span>{engineDef.warning || engineDef.note}</span>
					</div>
				</ToolPanel>
			)}

			{fileFields.map((field) => {
				const selected: File[] = Array.isArray(values[field.name]) ? values[field.name] : [];
				return (
					<ToolPanel key={field.name} className="space-y-4">
						<ToolSectionTitle title={field.label || "Select files"} />
						<ToolDropzone
							title={field.directory ? "Drop a folder or choose directory files" : `Drop ${field.multiple ? "files" : "a file"} or click to browse`}
							subtitle={field.accept ? `Accepted: ${field.accept}` : "Processed locally inside your browser"}
							accept={field.accept || undefined}
							multiple={Boolean(field.multiple || field.directory)}
							disabled={isRunning}
							onFiles={(incoming) => {
								if (!incoming.length) return;
								const next = field.multiple || field.directory ? [...selected, ...incoming] : [incoming[0]];
								handleFieldChange(field.name, next);
							}}
						/>
						{selected.length > 0 && (
							<div className="space-y-2">
								<div className="flex items-center justify-between text-xs text-muted-foreground">
									<span>
										{selected.length} {selected.length === 1 ? "file" : "files"} selected (
										{formatBytes(selected.reduce((sum, f) => sum + f.size, 0))})
									</span>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										onClick={() => handleFieldChange(field.name, [])}
										className="h-7 px-2 text-xs gap-1"
									>
										<Trash2 className="h-3.5 w-3.5" />
										Clear files
									</Button>
								</div>
								<div className="flex flex-wrap gap-2">
									{selected.slice(0, 16).map((file, idx) => (
										<span
											key={`${file.name}-${idx}`}
											className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-foreground"
										>
											<span className="truncate max-w-44">{file.webkitRelativePath || file.name}</span>
											<span className="text-muted-foreground">{formatBytes(file.size)}</span>
											<button
												type="button"
												aria-label={`Remove ${file.name}`}
												onClick={() =>
													handleFieldChange(
														field.name,
														selected.filter((_, i) => i !== idx),
													)
												}
												className="text-muted-foreground hover:text-foreground"
											>
												<X className="h-3.5 w-3.5" />
											</button>
										</span>
									))}
									{selected.length > 16 && (
										<span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
											+{selected.length - 16} more
										</span>
									)}
								</div>
							</div>
						)}
					</ToolPanel>
				);
			})}

			{otherFields.length > 0 && (
				<ToolPanel className="space-y-4">
					<ToolSectionTitle title="Input & Options" />
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						{otherFields.map((field) => {
							const val = values[field.name];
							const isWide = field.type === "textarea";

							if (field.type === "textarea") {
								return (
									<div key={field.name} className="md:col-span-2 space-y-2">
										<Label htmlFor={`field-${field.name}`}>{field.label}</Label>
										<Textarea
											id={`field-${field.name}`}
											value={String(val ?? "")}
											onChange={(e) => handleFieldChange(field.name, e.target.value)}
											rows={7}
											placeholder={field.placeholder}
											className="font-mono text-sm rounded-xl bg-background"
										/>
									</div>
								);
							}

							if (field.type === "select" && field.options?.length) {
								return (
									<div key={field.name} className="space-y-2">
										<Label htmlFor={`field-${field.name}`}>{field.label}</Label>
										<select
											id={`field-${field.name}`}
											value={String(val ?? field.options[0])}
											onChange={(e) => handleFieldChange(field.name, e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
										>
											{field.options.map((opt) => (
												<option key={opt} value={opt}>
													{opt}
												</option>
											))}
										</select>
									</div>
								);
							}

							if (field.type === "checkbox") {
								return (
									<div
										key={field.name}
										className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-2.5"
									>
										<Label htmlFor={`field-${field.name}`} className="cursor-pointer">
											{field.label}
										</Label>
										<Switch
											id={`field-${field.name}`}
											checked={Boolean(val)}
											onCheckedChange={(checked) => handleFieldChange(field.name, checked)}
										/>
									</div>
								);
							}

							if (field.type === "color") {
								return (
									<ToolField key={field.name} label={field.label} htmlFor={`field-${field.name}`}>
										<div className="flex items-center gap-2">
											<input
												id={`field-${field.name}`}
												type="color"
												value={String(val || "#2e4be8")}
												onChange={(e) => handleFieldChange(field.name, e.target.value)}
												className="h-10 w-14 cursor-pointer rounded-xl border border-border bg-background p-1"
											/>
											<Input
												type="text"
												value={String(val ?? "")}
												onChange={(e) => handleFieldChange(field.name, e.target.value)}
												className="font-mono"
												aria-label={`${field.label} hex value`}
											/>
										</div>
									</ToolField>
								);
							}

							return (
								<div key={field.name} className={isWide ? "md:col-span-2" : undefined}>
									<ToolField
										label={field.label}
										htmlFor={`field-${field.name}`}
										type={
											field.type === "number"
												? "number"
												: field.type === "password"
													? "password"
													: field.type === "datetime-local"
														? "datetime-local"
														: "text"
										}
										value={val === undefined || val === null ? "" : String(val)}
										onChange={(e) => handleFieldChange(field.name, e.target.value)}
										min={field.min}
										max={field.max}
										step={field.step}
										placeholder={field.placeholder}
									/>
								</div>
							);
						})}
					</div>
				</ToolPanel>
			)}

			{/* Action Controls */}
			<div className="flex flex-wrap items-center gap-3">
				<Button
					type="button"
					size="lg"
					disabled={isRunning}
					onClick={() => void runOperation()}
					className="gap-2 rounded-xl"
				>
					{isRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
					{isRunning ? "Processing..." : engineDef.action || `Run ${toolName || "Tool"}`}
				</Button>

				{engineDef.actions?.map((extra, idx) => (
					<Button
						key={`${extra.label}-${idx}`}
						type="button"
						variant="secondary"
						size="lg"
						disabled={isRunning}
						onClick={() => void runOperation(extra.run)}
						className="rounded-xl"
					>
						{extra.label}
					</Button>
				))}

				{isRunning ? (
					<Button
						type="button"
						variant="outline"
						onClick={() => {
							abortRef.current?.abort();
							setIsRunning(false);
							setStatusMsg("Cancelled.");
						}}
						className="gap-1.5 rounded-xl"
					>
						<X className="h-4 w-4" />
						Cancel
					</Button>
				) : (
					<Button type="button" variant="outline" onClick={handleReset} className="gap-1.5 rounded-xl">
						<RotateCcw className="h-4 w-4" />
						Reset
					</Button>
				)}

				{downloadableCount >= 2 && (
					<Button
						type="button"
						variant="outline"
						onClick={() => void handleDownloadAllZip()}
						className="gap-1.5 rounded-xl ml-auto"
					>
						<FolderArchive className="h-4 w-4" />
						Download All ({downloadableCount} files as ZIP)
					</Button>
				)}
			</div>

			{/* Status & Errors */}
			{runError && (
				<div
					role="alert"
					className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
				>
					<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
					<span>{runError}</span>
				</div>
			)}

			{statusMsg && !runError && outputs.length > 0 && (
				<div
					role="status"
					className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400"
				>
					<CheckCircle2 className="h-4 w-4 shrink-0" />
					<span>{statusMsg}</span>
				</div>
			)}

			{/* Results */}
			{outputs.length > 0 && (
				<div className="space-y-4">
					{outputs.map((item, idx) => (
						<ToolPanel key={item.id} className="space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
								<div className="flex items-center gap-2 min-w-0">
									<span className="text-sm font-semibold text-foreground truncate">
										{item.name || (outputs.length > 1 ? `Output ${idx + 1}` : "Result")}
									</span>
									{item.blob && (
										<span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
											{formatBytes(item.blob.size)}
										</span>
									)}
								</div>

								<div className="flex items-center gap-2">
									{item.text !== undefined && (
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={() => void handleCopy(item.id, item.text || "")}
											className="gap-1.5 rounded-xl"
										>
											{copiedId === item.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
											{copiedId === item.id ? "Copied" : "Copy"}
										</Button>
									)}
									{item.blob && (
										<Button
											type="button"
											variant="default"
											size="sm"
											onClick={() => {
												triggerDownload(item.blob!, item.name || `${toolId}-output`);
												trackToolAction(toolId, "download");
											}}
											className="gap-1.5 rounded-xl"
										>
											<Download className="h-3.5 w-3.5" />
											Download
										</Button>
									)}
								</div>
							</div>

							{item.kind === "image" && item.objectUrl && (
								<ToolPreviewFrame className="sopkit-checker flex items-center justify-center p-4 overflow-hidden">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={item.objectUrl}
										alt={item.name || "Processed preview"}
										className="max-h-[26rem] max-w-full rounded-lg object-contain"
									/>
								</ToolPreviewFrame>
							)}

							{item.kind === "audio" && item.objectUrl && (
								<div className="rounded-xl border border-border bg-background p-3">
									<audio controls src={item.objectUrl} className="w-full" />
								</div>
							)}

							{item.kind === "video" && item.objectUrl && (
								<ToolPreviewFrame className="p-2 bg-black">
									<video controls playsInline src={item.objectUrl} className="max-h-[28rem] w-full rounded-lg" />
								</ToolPreviewFrame>
							)}

							{item.kind === "html" && item.html && (
								<ToolPreviewFrame className="bg-background overflow-hidden">
									<iframe
										title={item.name || "Rendered preview"}
										sandbox=""
										srcDoc={item.html}
										className="w-full min-h-[24rem] border-0 bg-white rounded-lg"
									/>
								</ToolPreviewFrame>
							)}

							{item.text !== undefined && (
								<pre className="max-h-[28rem] overflow-auto rounded-xl border border-border bg-background p-4 font-mono text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words">
									{item.text}
								</pre>
							)}
						</ToolPanel>
					))}
				</div>
			)}
		</ToolShell>
	);
}
