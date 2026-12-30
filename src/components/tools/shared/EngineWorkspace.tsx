"use client";

import * as React from "react";
import {
	AlertTriangle,
	Check,
	CheckCircle2,
	Copy,
	Download,
	Eraser,
	FolderArchive,
	Info,
	Loader2,
	Play,
	RotateCcw,
	X,
} from "lucide-react";
import dynamic from "next/dynamic";
import {
	ContinueWith,
	ToolDropzone,
	ToolField,
	ToolFileList,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
	describeAccept,
	useRevealResult,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { trackToolAction } from "@/lib/analytics";
import { kindOfFile } from "@/lib/next-tools";
import { loadEngineTool, type EngineBundleKey } from "@/lib/engines/engine-loader";
import type { EngineOutputItem, EngineToolDefinition } from "@/lib/engines/types";
import {
	doneText,
	isOrdered,
	isShown,
	missingField,
	runLabel,
	runsLive,
	sameValues,
	sampleFields,
	startingValues,
	takesFolder,
	toPercent,
	type WorkspaceDefinition,
	type WorkspaceField,
	type WorkspaceValues,
} from "./engine-workspace-logic";
import { ColumnList, ColumnSelect, SELECT_CLASS } from "./ColumnFields";
import { useColumnNames } from "./useColumnNames";

const PdfPagePeek = dynamic(() => import("@/components/tools/pdf/PdfPagePeek"), { ssr: false });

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
	kind: "image" | "audio" | "video" | "html" | "pdf" | "binary" | "text";
}

interface RunProgress {
	percent: number | null;
	label?: string;
}

/** Pause after the last change before a live tool computes again. */
const LIVE_DELAY_MS = 300;
/** A run shorter than this finishes before a progress panel would be readable. */
const PROGRESS_AFTER_S = 2;
/**
 * Any of these inputs may get a password, a key or private text. Some browsers send text to an online spell
 * checker, and autocomplete keeps what was typed on a shared computer.
 */
const KEEP_PRIVATE = { autoComplete: "off", spellCheck: false } as const;
/** Single-line inputs where Enter runs the tool. */
const ENTER_TYPES = new Set(["text", "number", "password", "datetime-local", "search", "email", "url", "tel"]);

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
	if (type === "application/pdf" || lower.endsWith(".pdf")) {
		return "pdf";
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

/** These tools change or report the lock itself, or check a signature over the exact bytes. */
const KEEPS_LOCK = new Set(["pdf-unlock", "pdf-change-password", "pdf-verify-signatures"]);

function zoneTitle(field: WorkspaceField, chosen: number): string {
	if (chosen > 0) return field.multiple || field.directory ? "Add more files" : "Choose another file";
	if (field.directory) return "Drop files or a folder here, or click to choose";
	const kinds = describeAccept(field.accept);
	const what = /^(PDF|CSV|ZIP|SVG|JSON)$/.test(kinds) ? `${kinds} ${field.multiple ? "files" : "file"}` : field.multiple ? "files" : "file";
	return field.multiple ? `Drop ${what} here or click to choose` : `Drop a ${what} here or click to choose`;
}

/** The finished files of the first kind, for the next tool. */
function sameKind(outputs: NormalizedOutput[]): { blob: Blob; name: string }[] {
	const files = outputs.flatMap(({ blob, name }) => (blob && name ? [{ blob, name }] : []));
	const kind = files[0] && kindOfFile(files[0].name, files[0].blob.type);
	return files.filter(({ blob, name }) => kindOfFile(name, blob.type) === kind);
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
	const [engineDef, setEngineDef] = React.useState<WorkspaceDefinition | null>(null);
	const [loadError, setLoadError] = React.useState<string>("");
	const [values, setValues] = React.useState<WorkspaceValues>({});
	const [outputs, setOutputs] = React.useState<NormalizedOutput[]>([]);
	/** The values the shown result was made from, to tell when it is out of date. */
	const [resultValues, setResultValues] = React.useState<WorkspaceValues | null>(null);
	const [isRunning, setIsRunning] = React.useState(false);
	const [progress, setProgress] = React.useState<RunProgress | null>(null);
	const [elapsed, setElapsed] = React.useState(0);
	const [runError, setRunError] = React.useState<string>("");
	const [statusMsg, setStatusMsg] = React.useState<string>("");
	const [copiedId, setCopiedId] = React.useState<string | null>(null);
	const abortRef = React.useRef<AbortController | null>(null);
	const urlsRef = React.useRef<string[]>([]);
	/** Values of the latest run, whatever came of it, so a live tool never repeats one. */
	const attemptedRef = React.useRef<WorkspaceValues | null>(null);
	const hasTrackedLiveRef = React.useRef(false);
	const runButtonRef = React.useRef<HTMLButtonElement>(null);
	/** The finished run to scroll to. A live tool updates while the visitor types, so it never moves the page. */
	const [finished, setFinished] = React.useState<NormalizedOutput[] | null>(null);
	const resultRef = useRevealResult<HTMLDivElement>(finished);

	const revokeUrls = React.useCallback(() => {
		for (const url of urlsRef.current) {
			URL.revokeObjectURL(url);
		}
		urlsRef.current = [];
	}, []);

	const clearResults = React.useCallback(() => {
		revokeUrls();
		setOutputs([]);
		setFinished(null);
		setResultValues(null);
	}, [revokeUrls]);

	const isLive = engineDef ? runsLive(bundle, engineSlug, engineDef) : false;
	// On a phone the message can appear below the edge of the screen. A live tool reports while the visitor types, so it stays still.
	const errorRef = React.useRef<HTMLDivElement>(null);
	React.useEffect(() => {
		if (runError && !isLive) errorRef.current?.scrollIntoView({ block: "nearest" });
	}, [runError, isLive]);

	React.useEffect(() => {
		let cancelled = false;
		setLoadError("");
		setEngineDef(null);
		clearResults();
		attemptedRef.current = null;

		loadEngineTool(bundle, engineSlug)
			.then((def) => {
				if (cancelled) return;
				if (!def) {
					setLoadError(`Processing engine "${engineSlug}" could not be loaded.`);
					return;
				}
				setEngineDef(def);
				setValues(startingValues(def.fields || [], presetValues));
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
	}, [bundle, engineSlug, presetValues, revokeUrls, clearResults]);

	React.useEffect(() => {
		if (!isRunning) return;
		const startedAt = performance.now();
		const timer = setInterval(() => setElapsed(Math.floor((performance.now() - startedAt) / 1000)), 1000);
		return () => clearInterval(timer);
	}, [isRunning]);

	const columnNames = useColumnNames(engineDef?.fields, values, setValues);

	const handleFieldChange = (name: string, val: unknown) => {
		setValues((prev) => ({ ...prev, [name]: val }));
	};

	const discardRun = () => {
		abortRef.current?.abort();
		setIsRunning(false);
		setProgress(null);
		clearResults();
		setRunError("");
		setStatusMsg("");
	};

	const handleReset = () => {
		if (!engineDef) return;
		discardRun();
		attemptedRef.current = null;
		setValues(startingValues(engineDef.fields || [], presetValues));
		trackToolAction(toolId, "reset");
	};

	const handleClearText = (names: string[]) => {
		discardRun();
		setValues((prev) => ({ ...prev, ...Object.fromEntries(names.map((name) => [name, ""])) }));
		document.getElementById(`field-${names[0]}`)?.focus();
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

	/**
	 * A run from the button or Enter drops the old result first, so a failed or
	 * cancelled run never leaves the previous file under the message. A live run
	 * takes milliseconds: it keeps the old result until the new one replaces it.
	 */
	const runOperation = async (customFn?: EngineToolDefinition["run"], trigger: "visitor" | "live" = "visitor") => {
		const runner = customFn || engineDef?.run;
		if (!runner) return;
		const isLiveRun = trigger === "live";
		// The first live run happens on page load, before the visitor has done anything worth counting.
		const isTracked = !isLiveRun || (attemptedRef.current !== null && !hasTrackedLiveRef.current);
		if (isLiveRun && isTracked) hasTrackedLiveRef.current = true;

		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;
		attemptedRef.current = values;

		if (!isLiveRun) {
			clearResults();
			setElapsed(0);
			setIsRunning(true);
			setRunError("");
			setStatusMsg("");
		}
		setProgress(null);
		const startedAt = performance.now();
		let reportedAt = 0;
		const onProgress = (pct: number, label?: string) => {
			if (controller.signal.aborted) return;
			const percent = toPercent(pct);
			// Engines may report every frame; ten updates a second are enough to look smooth.
			const now = performance.now();
			if (percent !== 100 && now - reportedAt < 100) return;
			reportedAt = now;
			setProgress({ percent, label });
		};
		if (isTracked) trackToolAction(toolId, "start");

		try {
			const result = await runner(values, { signal: controller.signal, onProgress });
			if (controller.signal.aborted) return;

			const made = normalizeResults(result);
			setOutputs(made);
			if (!isLiveRun && made.length > 0) setFinished(made);
			setResultValues(values);
			setRunError("");
			setStatusMsg(isLiveRun ? "Updates as you change the values." : doneText(engineDef ?? {}, values));
			if (isTracked) trackToolAction(toolId, "complete", { durationMs: Math.round(performance.now() - startedAt) });
		} catch (err: any) {
			if (controller.signal.aborted) return;
			clearResults();
			setStatusMsg("");
			setRunError(err?.message || String(err) || "Operation failed.");
			if (isTracked) trackToolAction(toolId, "error", { errorType: err?.name || "Error" });
		} finally {
			if (!controller.signal.aborted) {
				setIsRunning(false);
				setProgress(null);
			}
		}
	};

	/** Engines that ignore the signal finish in the background; their result is dropped above. */
	const handleCancel = () => {
		discardRun();
		setStatusMsg("Cancelled. Your files and settings are still here.");
		// The Cancel button is about to go; keep keyboard focus in the same place.
		runButtonRef.current?.focus();
	};

	const handleEnter = (event: React.KeyboardEvent) => {
		if (event.key !== "Enter" || event.defaultPrevented || event.nativeEvent.isComposing) return;
		if (!(event.target instanceof HTMLInputElement) || !ENTER_TYPES.has(event.target.type)) return;
		event.preventDefault();
		if (!isRunning) void runOperation();
	};

	const computeLive = React.useEffectEvent(() => {
		if (attemptedRef.current === values) return;
		const missing = missingField((engineDef?.fields || []).filter((field) => isShown(field, values)), values);
		if (!missing) {
			void runOperation(undefined, "live");
			return;
		}
		abortRef.current?.abort();
		attemptedRef.current = values;
		setIsRunning(false);
		clearResults();
		setRunError("");
		setStatusMsg(`Fill in "${missing.label}" to see the result.`);
	});

	React.useEffect(() => {
		if (!isLive) return;
		const timer = setTimeout(computeLive, attemptedRef.current === null ? 0 : LIVE_DELAY_MS);
		return () => clearTimeout(timer);
	}, [isLive, values]);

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
							<p className="font-semibold">The tool did not load</p>
							<p className="mt-1 text-muted-foreground">Check your connection and load the page again. ({loadError})</p>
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
						<span>Opening the tool...</span>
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

	const fields: WorkspaceField[] = (engineDef.fields || []).filter((field) => isShown(field, values));
	const fileFields = fields.filter((f) => f.type === "file");
	const otherFields = fields.filter((f) => f.type !== "file");
	const downloadableCount = outputs.filter((o) => Boolean(o.blob)).length;
	const samples = sampleFields(fields);
	const firstPdf = outputs.findIndex((o) => o.kind === "pdf");
	const isStale = !isLive && outputs.length > 0 && resultValues !== null && !sameValues(resultValues, values);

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
							title={zoneTitle(field, selected.length)}
							subtitle={/^(PDF|CSV|ZIP|SVG|JSON)$/.test(describeAccept(field.accept)) ? undefined : describeAccept(field.accept)}
							accept={field.accept || undefined}
							compact={selected.length > 0}
							keepLocked={KEEPS_LOCK.has(engineSlug)}
							multiple={Boolean(field.multiple || field.directory)}
							directory={takesFolder(engineSlug, field)}
							disabled={isRunning}
							onFiles={(incoming) => {
								if (!incoming.length) return;
								const next = field.multiple || field.directory ? [...selected, ...incoming] : [incoming[0]];
								handleFieldChange(field.name, next);
							}}
						/>
						<ToolFileList
							files={selected}
							ordered={isOrdered(engineSlug, field)}
							disabled={isRunning}
							onChange={(next) => handleFieldChange(field.name, next)}
						/>
					</ToolPanel>
				);
			})}

			{otherFields.length > 0 && (
				<ToolPanel className="space-y-4">
					<ToolSectionTitle title={otherFields.some((field) => field.type === "textarea") ? "Text and settings" : "Settings"} />
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4" onKeyDown={handleEnter}>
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
											rows={field.columns ? 3 : 7}
											placeholder={field.placeholder}
											{...KEEP_PRIVATE}
											className="font-mono text-sm rounded-xl bg-background"
										/>
										{field.columns && columnNames[field.name] && (
											<ColumnList label={field.label} names={columnNames[field.name]} value={String(val ?? "")} onChange={(next) => handleFieldChange(field.name, next)} />
										)}
									</div>
								);
							}

							if (field.type === "select" && field.options?.length) {
								return (
									<ToolField key={field.name} label={field.label} htmlFor={`field-${field.name}`}>
										<select
											id={`field-${field.name}`}
											value={String(val ?? field.options[0])}
											onChange={(e) => handleFieldChange(field.name, e.target.value)}
											className={SELECT_CLASS}
										>
											{field.options.map((opt) => (
												<option key={opt} value={opt}>
													{opt}
												</option>
											))}
										</select>
									</ToolField>
								);
							}

							if (field.columns && columnNames[field.name]) {
								return (
									<ColumnSelect
										key={field.name}
										id={`field-${field.name}`}
										label={field.label}
										names={columnNames[field.name]}
										value={String(val ?? "")}
										isOptional={Boolean(field.columns.optional)}
										onChange={(next) => handleFieldChange(field.name, next)}
									/>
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
										<div id={`field-${field.name}-group`} className="flex items-center gap-2">
											<input
												id={`field-${field.name}`}
												type="color"
												value={String(val || "#2e4be8")}
												onChange={(e) => handleFieldChange(field.name, e.target.value)}
												className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-border bg-background p-1"
											/>
											<Input
												type="text"
												value={String(val ?? "")}
												onChange={(e) => handleFieldChange(field.name, e.target.value)}
												className="font-mono"
												{...KEEP_PRIVATE}
												enterKeyHint="go"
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
										{...KEEP_PRIVATE}
										enterKeyHint="go"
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
					ref={runButtonRef}
					type="button"
					size="lg"
					disabled={isRunning}
					onClick={() => void runOperation()}
					className="gap-2 rounded-xl"
				>
					{isRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
					{isRunning ? "Working..." : runLabel(engineDef.action, toolName)}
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
						onClick={handleCancel}
						className="gap-1.5 rounded-xl"
					>
						<X className="h-4 w-4" />
						Cancel
					</Button>
				) : (
					<>
						{samples.length > 0 && (
							<Button
								type="button"
								variant="outline"
								disabled={samples.every((name) => values[name] === "")}
								onClick={() => handleClearText(samples)}
								className="gap-1.5 rounded-xl"
							>
								<Eraser className="h-4 w-4" />
								Clear
							</Button>
						)}
						<Button type="button" variant="outline" onClick={handleReset} className="gap-1.5 rounded-xl">
							<RotateCcw className="h-4 w-4" />
							Reset
						</Button>
					</>
				)}

				{downloadableCount >= 2 && (
					<Button
						type="button"
						variant="outline"
						onClick={() => void handleDownloadAllZip()}
						className="gap-1.5 rounded-xl ml-auto"
					>
						<FolderArchive className="h-4 w-4" />
						Download all {downloadableCount} files (ZIP)
					</Button>
				)}
			</div>

			{isRunning && (progress !== null || elapsed >= PROGRESS_AFTER_S) && (
				<ToolPanel>
					<div className="space-y-2">
						<div className="flex items-center justify-between gap-3 text-sm text-foreground">
							<span className="min-w-0 truncate">{progress?.label || "Working on your device"}</span>
							{/* A screen reader reads the bar; a ticking clock would only interrupt it. */}
							<span aria-hidden="true" className="shrink-0 tabular-nums text-muted-foreground">
								{typeof progress?.percent === "number" ? `${progress.percent}% · ` : ""}
								{elapsed} s
							</span>
						</div>
						<Progress value={progress?.percent ?? null} aria-label={progress?.label || "Working on your device"} />
					</div>
				</ToolPanel>
			)}

			{/* Status & Errors */}
			{runError && (
				<div
					ref={errorRef}
					role="alert"
					className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
				>
					<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
					<span>{runError}</span>
				</div>
			)}

			{/* Always in the page, so screen readers hear the text when it changes. */}
			<div role="status" className={runError || !(isStale || statusMsg) ? "sr-only" : undefined}>
				{isStale ? (
					<div className="flex items-start gap-2.5 rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm text-foreground">
						<AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
						<span>
							You changed the input after this result was made. It still shows the earlier input: run the tool again to
							update it.
						</span>
					</div>
				) : statusMsg && !runError ? (
					<div
						className={
							outputs.length > 0
								? "flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400"
								: "flex items-center gap-2 text-sm text-muted-foreground"
						}
					>
						{outputs.length > 0 ? (
							<CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
						) : (
							<Info aria-hidden="true" className="h-4 w-4 shrink-0" />
						)}
						<span>{statusMsg}</span>
					</div>
				) : null}
			</div>

			{/* Results */}
			{outputs.length > 0 && (
				<div ref={resultRef} className="scroll-mt-20 space-y-4">
					{outputs.map((item, idx) => (
						<ToolPanel key={item.id} className="space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
								<div className="flex items-center gap-2 min-w-0">
									<span className="text-sm font-semibold text-foreground truncate">
										{item.name || (outputs.length > 1 ? `Output ${idx + 1}` : "Result")}
									</span>
									{item.blob && (
										<span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
											{formatBytes(item.blob.size)}
										</span>
									)}
									{isStale && (
										<span className="shrink-0 rounded-full border border-amber-500/50 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-foreground">
											Earlier input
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
									{/* Square corners: rounded ones would look like a part of the file. */}
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={item.objectUrl}
										alt={item.name || "Processed preview"}
										className="max-h-[26rem] max-w-full object-contain"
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

							{/* Several PDFs would each load the viewer; the first one shows that the settings were right. */}
							{item.kind === "pdf" && item.blob && idx === firstPdf && <PdfPagePeek file={item.blob} label={item.name || "Finished PDF"} />}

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
					{!isStale && <ContinueWith files={sameKind(outputs)} />}
				</div>
			)}
		</ToolShell>
	);
}
