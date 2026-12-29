"use client";

import * as React from "react";
import {
	AlertTriangle,
	ArrowDown,
	ArrowUp,
	Download,
	Eye,
	EyeOff,
	FolderOpen,
	ImagePlus,
	Layers,
	Loader2,
	Redo2,
	Trash2,
	Undo2,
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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { bytes } from "@/lib/engines/common.js";
import {
	addImageLayers,
	composeLayerDocument,
	createLayerDocument,
	exportLayerDocument,
	layerBlendModes,
	readLayerPsd,
	setLayerMask,
	validateLayerDocument,
} from "@/lib/engines/image-layers.js";

const RASTER_ACCEPT = ".png,.jpg,.jpeg,.webp,.avif,.gif,.bmp,.heic,.heif,.tiff,.tif,.qoi,.jxl";
const INITIAL_ACCEPT = `${RASTER_ACCEPT},.psd,image/vnd.adobe.photoshop`;
const HISTORY_LIMIT = 12;

const isPsdFile = (file: File) => /\.psd$/i.test(file.name);

function triggerDownload(name: string, blob: Blob) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 15_000);
}

interface LayerMaskState {
	pixels: HTMLCanvasElement;
	x: number;
	y: number;
	defaultColor: number;
	linked: boolean;
	disabled: boolean;
}

interface LayerItem {
	id: number;
	name: string;
	x: number;
	y: number;
	visible: boolean;
	opacity: number;
	blend: string;
	pixels: HTMLCanvasElement;
	mask?: LayerMaskState;
}

interface LayerProject {
	width: number;
	height: number;
	layers: LayerItem[];
	iccProfile?: Uint8Array;
}

interface HistoryState {
	past: LayerProject[];
	current: LayerProject | null;
	future: LayerProject[];
}

export interface ImageLayerWorkspaceProps {
	tool?: {
		id?: string;
		slug?: string;
		name?: string;
		description?: string;
		category?: string;
	};
	incoming?: File[];
	remember?: (files: File[]) => void;
}

interface EditValueProps {
	label: string;
	type?: "text" | "number";
	value: string | number;
	min?: number;
	max?: number;
	step?: number | string;
	maxLength?: number;
	onSave: (next: string | number) => void;
}

function EditValue({
	label,
	type = "text",
	value,
	min,
	max,
	step,
	maxLength,
	onSave,
}: EditValueProps) {
	const [draft, setDraft] = React.useState<string | null>(null);

	return (
		<ToolField
			label={label}
			type={type}
			value={draft ?? String(value)}
			min={min}
			max={max}
			step={step}
			maxLength={maxLength}
			onChange={(event) => setDraft(event.currentTarget.value)}
			onBlur={(event) => {
				const target = event.currentTarget;
				const next = type === "number" ? target.valueAsNumber : target.value;
				if (
					target.validity.valid &&
					(typeof next !== "number" || Number.isFinite(next)) &&
					next !== value
				) {
					onSave(next);
				}
				setDraft(null);
			}}
			onKeyDown={(event) => {
				if (event.key === "Enter") {
					event.currentTarget.blur();
				}
			}}
		/>
	);
}

function layerEdit(
	project: LayerProject,
	layer: LayerItem,
	changes: Partial<LayerItem>,
	topPosition?: number,
): LayerProject {
	const nextLayers = project.layers.slice();
	const index = nextLayers.findIndex((item) => item.id === layer.id);
	if (index === -1) return project;
	nextLayers[index] = { ...layer, ...changes };
	if (topPosition != null) {
		if (topPosition < 1 || topPosition > nextLayers.length) {
			throw new Error("Choose a position within the layer stack.");
		}
		const [moved] = nextLayers.splice(index, 1);
		nextLayers.splice(nextLayers.length - topPosition + 1, 0, moved);
	}
	return { ...project, layers: nextLayers };
}

function selectedFiles(event: React.ChangeEvent<HTMLInputElement>): File[] {
	const list = Array.from(event.currentTarget.files ?? []);
	event.currentTarget.value = "";
	return list;
}

export function ImageLayerWorkspace({ incoming, remember }: ImageLayerWorkspaceProps) {
	const [history, setHistory] = React.useState<HistoryState>({
		past: [],
		current: null,
		future: [],
	});
	const [active, setActive] = React.useState<number | "">("");
	const [download, setDownload] = React.useState<{ name: string; blob: Blob } | null>(null);
	const [error, setError] = React.useState("");
	const [busy, setBusy] = React.useState(false);
	/** How far the selected layer has been dragged; becomes one undo step when it is let go. */
	const [nudge, setNudge] = React.useState({ x: 0, y: 0 });

	const dragRef = React.useRef<{ x: number; y: number } | null>(null);
	const jobRef = React.useRef(false);
	const canvasRef = React.useRef<HTMLCanvasElement>(null);
	const pickImagesRef = React.useRef<HTMLInputElement>(null);
	const pickPsdRef = React.useRef<HTMLInputElement>(null);
	const pickMaskRef = React.useRef<HTMLInputElement>(null);

	const blendId = React.useId();
	const visibleId = React.useId();

	const project = history.current;
	const layers = React.useMemo(
		() => (project ? [...project.layers].reverse() : []),
		[project],
	);
	const layer = layers.find((item) => item.id === active) ?? layers[0];
	const selectedPosition = layer ? layers.indexOf(layer) + 1 : 0;

	const commit = React.useCallback((next: LayerProject, reset = false) => {
		validateLayerDocument(next);
		setDownload(null);
		setError("");
		setHistory(({ past, current }) => ({
			past: reset || !current ? [] : [...past, current].slice(-HISTORY_LIMIT),
			current: next,
			future: [],
		}));
	}, []);

	const undo = React.useCallback((redo = false) => {
		if (jobRef.current) return;
		setDownload(null);
		setError("");
		setHistory((state) => {
			const { past, current, future } = state;
			if (redo) {
				if (!future.length || !current) return state;
				return {
					past: [...past, current],
					current: future[0],
					future: future.slice(1),
				};
			}
			if (!past.length || !current) return state;
			return {
				past: past.slice(0, -1),
				current: past[past.length - 1],
				future: [current, ...future],
			};
		});
	}, []);

	const run = React.useCallback(async (task: () => Promise<void>) => {
		if (jobRef.current) return;
		jobRef.current = true;
		setBusy(true);
		setError("");
		try {
			await task();
		} catch (issue: any) {
			setError(issue?.message || "Failed to process layers.");
		} finally {
			jobRef.current = false;
			setBusy(false);
		}
	}, []);

	const openFiles = React.useCallback(
		(selected: File[], append = false) => {
			if (!selected.length) return;
			void run(async () => {
				const psds = selected.filter(isPsdFile);
				if (psds.length && selected.length !== 1) {
					throw new Error("Open one PSD at a time.");
				}
				const next = (
					psds.length
						? await readLayerPsd(psds[0])
						: await (append && project
								? addImageLayers(project, selected)
								: createLayerDocument(selected))
				) as LayerProject;
				commit(next, !append || Boolean(psds.length));
				setActive(next.layers[next.layers.length - 1]?.id ?? "");
				remember?.(selected);
			});
		},
		[commit, project, remember, run],
	);

	React.useEffect(() => {
		if (incoming?.length) {
			openFiles(incoming);
		}
	}, [incoming, openFiles]);

	const shownProject = React.useMemo(
		() =>
			project && layer && (nudge.x !== 0 || nudge.y !== 0)
				? layerEdit(project, layer, { x: layer.x + nudge.x, y: layer.y + nudge.y })
				: project,
		[project, layer, nudge],
	);

	React.useEffect(() => {
		if (!shownProject || !canvasRef.current) return;
		try {
			const preview = composeLayerDocument(shownProject);
			const view = canvasRef.current;
			view.width = preview.width;
			view.height = preview.height;
			const ctx = view.getContext("2d");
			ctx?.clearRect(0, 0, view.width, view.height);
			ctx?.drawImage(preview, 0, 0);
		} catch (issue: any) {
			setError(issue?.message || "Could not render layer preview.");
		}
	}, [shownProject]);

	const exportImage = async (format: "PNG" | "PSD") => {
		if (!project) return;
		const result = await exportLayerDocument(project, format);
		setDownload(result);
	};

	const update = (changes: Partial<LayerItem>, topPosition?: number) => {
		if (!project || !layer) return;
		try {
			commit(layerEdit(project, layer, changes, topPosition));
		} catch (issue: any) {
			setError(issue?.message || "Could not update layer.");
		}
	};

	const dropLayer = () => {
		dragRef.current = null;
		if (layer && (nudge.x !== 0 || nudge.y !== 0)) update({ x: layer.x + nudge.x, y: layer.y + nudge.y });
		setNudge({ x: 0, y: 0 });
	};

	const moveWithKeys = (event: React.KeyboardEvent) => {
		const directions: Record<string, [number, number]> = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1],
		};
		const direction = directions[event.key];
		if (!direction || !layer || busy) return;
		event.preventDefault();
		const step = event.shiftKey ? 10 : 1;
		setNudge((current) => ({ x: current.x + direction[0] * step, y: current.y + direction[1] * step }));
	};

	const resize = (width: number, height: number) => {
		if (!project) return;
		try {
			commit({ ...project, width, height });
		} catch (issue: any) {
			setError(issue?.message || "Could not resize canvas.");
		}
	};

	return (
		<ToolShell>
			<input
				ref={pickPsdRef}
				type="file"
				accept=".psd,image/vnd.adobe.photoshop"
				aria-label="Select PSD"
				className="hidden"
				tabIndex={-1}
				onChange={(event) => openFiles(selectedFiles(event))}
			/>
			<input
				ref={pickImagesRef}
				type="file"
				accept={RASTER_ACCEPT}
				aria-label="Select layer images"
				multiple
				className="hidden"
				tabIndex={-1}
				onChange={(event) => openFiles(selectedFiles(event), Boolean(project))}
			/>
			<input
				ref={pickMaskRef}
				type="file"
				accept={RASTER_ACCEPT}
				aria-label="Select raster mask"
				className="hidden"
				tabIndex={-1}
				onChange={(event) => {
					const [file] = selectedFiles(event);
					if (file && project && layer) {
						void run(async () => {
							const updated = (await setLayerMask(layer, file)) as LayerItem;
							commit(layerEdit(project, layer, updated));
							remember?.([file]);
						});
					}
				}}
			/>

			<ToolPanel>
				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="button"
						disabled={busy}
						onClick={() => pickImagesRef.current?.click()}
						className="gap-1.5 rounded-xl"
					>
						<ImagePlus className="h-4 w-4" aria-hidden="true" />
						Add images
					</Button>
					<Button
						type="button"
						variant="outline"
						disabled={busy}
						onClick={() => pickPsdRef.current?.click()}
						className="gap-1.5 rounded-xl"
					>
						<FolderOpen className="h-4 w-4" aria-hidden="true" />
						Open PSD
					</Button>

					<div className="flex items-center gap-1.5 border-l border-border pl-2 ml-1" aria-label="Edit history">
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label="Undo"
							title="Undo"
							disabled={busy || !history.past.length}
							onClick={() => undo()}
							className="rounded-xl"
						>
							<Undo2 className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label="Redo"
							title="Redo"
							disabled={busy || !history.future.length}
							onClick={() => undo(true)}
							className="rounded-xl"
						>
							<Redo2 className="h-4 w-4" aria-hidden="true" />
						</Button>
					</div>

					{project && (
						<span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
							{project.width} × {project.height} px
						</span>
					)}

					<div className="flex flex-wrap items-center gap-2 sm:ml-auto" aria-label="Export">
						{(["PNG", "PSD"] as const).map((format) => (
							<Button
								key={format}
								type="button"
								variant="secondary"
								disabled={busy || !project || (format === "PSD" && !layers.length)}
								onClick={() => void run(() => exportImage(format))}
								className="rounded-xl"
							>
								Export {format}
							</Button>
						))}
					</div>
				</div>
			</ToolPanel>

			{error && (
				<div
					role="alert"
					className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
				>
					<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
					<span>{error}</span>
				</div>
			)}

			{busy && (
				<div role="status" className="flex items-center gap-2 text-xs text-muted-foreground">
					<Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
					<span>Processing in the browser…</span>
				</div>
			)}

			{!project ? (
				<ToolPanel>
					<ToolDropzone
						title="Drop images or a PSD to start a layer stack"
						subtitle="Supports PNG, JPEG, WebP, AVIF, GIF, BMP, HEIC, TIFF, QOI, JPEG XL, and 8-bit RGB PSD"
						accept={INITIAL_ACCEPT}
						multiple
						disabled={busy}
						onFiles={(files) => openFiles(files)}
					/>
				</ToolPanel>
			) : (
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
					<div className="lg:col-span-8">
						<ToolPanel>
							<ToolSectionTitle
								icon={<Layers className="h-3.5 w-3.5" aria-hidden="true" />}
								title="Composite Canvas"
								description="Drag the picture to move the selected layer. With the keyboard: arrow keys, or Shift and an arrow key for 10 px."
							/>
							<ToolPreviewFrame className="sopkit-checker flex min-h-[22rem] items-center justify-center p-4">
								<canvas
									ref={canvasRef}
									aria-label={`Layered picture. The arrow keys move the selected layer${layer ? `, ${layer.name || "unnamed layer"}` : ""}.`}
									role="application"
									tabIndex={0}
									onPointerDown={(event) => {
										if (!layer || busy || event.button !== 0) return;
										event.currentTarget.setPointerCapture(event.pointerId);
										dragRef.current = { x: event.clientX, y: event.clientY };
									}}
									onPointerMove={(event) => {
										if (!dragRef.current || !project) return;
										const perPixel = project.width / event.currentTarget.getBoundingClientRect().width;
										setNudge({
											x: Math.round((event.clientX - dragRef.current.x) * perPixel),
											y: Math.round((event.clientY - dragRef.current.y) * perPixel),
										});
									}}
									onPointerUp={dropLayer}
									onPointerCancel={dropLayer}
									onKeyDown={moveWithKeys}
									onKeyUp={(event) => {
										if (event.key.startsWith("Arrow")) dropLayer();
									}}
									onBlur={dropLayer}
									className="max-h-[65dvh] max-w-full w-auto h-auto cursor-move touch-none rounded-lg object-contain shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
								/>
							</ToolPreviewFrame>
						</ToolPanel>
					</div>

					<aside className="lg:col-span-4 space-y-6" aria-label="Layer controls">
						<ToolPanel>
							<ToolSectionTitle title={`Layers (${layers.length})`} />

							{layers.length > 0 ? (
								<ol className="max-h-56 divide-y divide-border overflow-y-auto rounded-xl border border-border bg-background/60">
									{layers.map((item) => {
										const isSelected = item.id === layer?.id;
										return (
											<li key={item.id}>
												<button
													type="button"
													aria-pressed={isSelected}
													onClick={() => setActive(item.id)}
													className={`flex w-full items-center gap-2.5 border-l-4 px-3 py-2 text-left text-sm transition-colors ${
														isSelected
															? "border-l-primary bg-muted/70 font-medium text-foreground"
															: "border-l-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground"
													}`}
												>
													{item.visible ? (
														<Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
													) : (
														<EyeOff className="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
													)}
													<span className="truncate">{item.name || "Unnamed layer"}</span>
												</button>
											</li>
										);
									})}
								</ol>
							) : (
								<p className="text-xs text-muted-foreground">
									No layers remain. Add images to continue editing.
								</p>
							)}

							{layer && (
								<fieldset className="space-y-3 border-t border-border pt-4" disabled={busy} key={layer.id}>
									<EditValue
										label="Layer name"
										value={layer.name}
										maxLength={255}
										onSave={(name) => update({ name: String(name) })}
									/>

									<div className="grid grid-cols-2 gap-3">
										<EditValue
											label="X (px)"
											type="number"
											value={layer.x}
											min={-1000000}
											max={1000000}
											step={1}
											onSave={(x) => update({ x: Number(x) })}
										/>
										<EditValue
											label="Y (px)"
											type="number"
											value={layer.y}
											min={-1000000}
											max={1000000}
											step={1}
											onSave={(y) => update({ y: Number(y) })}
										/>
									</div>

									<EditValue
										label="Opacity (%)"
										type="number"
										value={Math.round(layer.opacity * 100) / 100}
										min={0}
										max={100}
										step="any"
										onSave={(opacity) => update({ opacity: Number(opacity) })}
									/>

									<div className="space-y-1.5">
										<Label htmlFor={blendId}>Blend mode</Label>
										<select
											id={blendId}
											value={layer.blend}
											onChange={(event) => update({ blend: event.currentTarget.value })}
											className="flex h-9 w-full rounded-xl border border-border bg-background px-3 py-1 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
										>
											{layerBlendModes.map((mode) => (
												<option key={mode} value={mode}>
													{mode.replace(/-/g, " ")}
												</option>
											))}
										</select>
									</div>

									<div className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2">
										<Label htmlFor={visibleId} className="cursor-pointer">
											Visible
										</Label>
										<Switch
											id={visibleId}
											checked={layer.visible}
											onCheckedChange={(checked) => update({ visible: checked })}
										/>
									</div>

									<div className="space-y-1.5">
										<div className="flex flex-wrap gap-2">
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => pickMaskRef.current?.click()}
												className="rounded-xl"
											>
												{layer.mask ? "Replace mask" : "Add mask"}
											</Button>
											{layer.mask && (
												<Button
													type="button"
													variant="outline"
													size="sm"
													onClick={() => update({ mask: undefined })}
													className="rounded-xl"
												>
													Remove mask
												</Button>
											)}
										</div>
										<p className="text-xs text-muted-foreground">White reveals and black hides.</p>
									</div>

									<div className="flex items-center gap-2 pt-1">
										<Button
											type="button"
											variant="outline"
											size="icon"
											aria-label="Raise layer"
											title="Raise layer"
											disabled={selectedPosition <= 1}
											onClick={() => update({}, selectedPosition - 1)}
											className="rounded-xl"
										>
											<ArrowUp className="h-4 w-4" aria-hidden="true" />
										</Button>
										<Button
											type="button"
											variant="outline"
											size="icon"
											aria-label="Lower layer"
											title="Lower layer"
											disabled={selectedPosition >= layers.length}
											onClick={() => update({}, selectedPosition + 1)}
											className="rounded-xl"
										>
											<ArrowDown className="h-4 w-4" aria-hidden="true" />
										</Button>
										<Button
											type="button"
											variant="outline"
											size="icon"
											aria-label="Delete layer"
											title="Delete layer"
											onClick={() =>
												commit({
													...project,
													layers: project.layers.filter((item) => item.id !== layer.id),
												})
											}
											className="rounded-xl text-destructive hover:text-destructive ml-auto"
										>
											<Trash2 className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
								</fieldset>
							)}

							<details className="border-t border-border pt-3">
								<summary className="cursor-pointer text-xs font-medium text-foreground select-none">
									Canvas size
								</summary>
								<fieldset className="mt-3 grid grid-cols-2 gap-3" disabled={busy}>
									<EditValue
										label="Width (px)"
										type="number"
										value={project.width}
										min={1}
										max={8192}
										step={1}
										onSave={(width) => resize(Number(width), project.height)}
									/>
									<EditValue
										label="Height (px)"
										type="number"
										value={project.height}
										min={1}
										max={8192}
										step={1}
										onSave={(height) => resize(project.width, Number(height))}
									/>
								</fieldset>
							</details>
						</ToolPanel>
					</aside>
				</div>
			)}

			{download && (
				<ToolPanel>
					<div role="status" className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex items-center gap-2 text-sm">
							<span className="font-semibold text-foreground">{download.name}</span>
							<span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
								{bytes(download.blob.size)}
							</span>
						</div>
						<Button
							type="button"
							onClick={() => triggerDownload(download.name, download.blob)}
							className="gap-1.5 rounded-xl"
						>
							<Download className="h-4 w-4" aria-hidden="true" />
							Download {download.name}
						</Button>
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}

export default ImageLayerWorkspace;
