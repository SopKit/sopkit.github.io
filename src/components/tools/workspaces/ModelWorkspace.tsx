"use client";

import { Camera, Play, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AnimationClip, Object3D } from "three";
import { ErrorNote, NoteList, ResultHeader, saveFile, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import type { Look, Viewport, ViewName } from "@/lib/model/viewport";

interface Stats {
	format: string;
	fileBytes: number;
	meshCount: number;
	vertexCount: number;
	triangleCount: number;
	materialCount: number;
	textureCount: number;
	area: number | null;
	volume: number | null;
	/** False when the surface has holes; null when it was not checked. */
	closed: boolean | null;
	bounds: { size: number[]; center: number[] };
	units: "meters" | "millimeters" | "unspecified";
	warnings: string[];
}

interface Model {
	name: string;
	object: Object3D;
	stats: Stats;
	animations: AnimationClip[];
	dispose: () => void;
}

export interface ModelWorkspaceProps {
	incoming?: File[];
	remember?: (files: File[]) => void;
}

const VIEW_NAMES: ViewName[] = ["Perspective", "Front", "Back", "Top", "Right"];
const ACCEPT = ".glb,.gltf,.stl,.obj,.ply,.3mf,.bin,.mtl,.png,.jpg,.jpeg,.webp,model/*";
const START: Look = { wireframe: false, grid: false, light: false, zUp: false, turning: false };

const digits = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 5 });
const whole = (value: number) => value.toLocaleString("en-US");
const showBytes = (bytes: number) => (bytes < 1024 ? `${bytes} bytes` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export function ModelWorkspace({ incoming, remember }: ModelWorkspaceProps) {
	const [model, setModel] = useState<Model | null>(null);
	const [busy, setBusy] = useState(false);
	const [view, setView] = useState<ViewName>("Perspective");
	const [look, setLook] = useState<Look>(START);
	const [clip, setClip] = useState(0);
	const [playing, setPlaying] = useState(false);
	const [problem, setProblem] = useState("");
	const [noPreview, setNoPreview] = useState(false);

	const canvas = useRef<HTMLCanvasElement>(null);
	const viewport = useRef<Viewport | null>(null);
	const task = useRef<AbortController | null>(null);

	useEffect(() => () => task.current?.abort(), []);

	const show = (next: Model, zUp: boolean) => {
		setView("Perspective");
		setLook((current) => ({ ...current, wireframe: false, turning: false, zUp }));
		setClip(0);
		setPlaying(false);
		setNoPreview(false);
		setModel(next);
	};

	const open = useCallback(
		async (files: File[]) => {
			if (files.length === 0) return;
			task.current?.abort();
			const controller = new AbortController();
			task.current = controller;
			setBusy(true);
			setProblem("");
			try {
				const { loadModelPreview } = await import("@/lib/engines/model-preview.js");
				const next = (await loadModelPreview(files, { signal: controller.signal })) as Model;
				if (controller.signal.aborted) {
					next.dispose();
					return;
				}
				show(next, next.stats.format === "STL" || next.stats.format === "3MF");
				remember?.(files);
			} catch (error) {
				if (!controller.signal.aborted) setProblem(error instanceof Error ? error.message : String(error));
			} finally {
				if (!controller.signal.aborted) setBusy(false);
			}
		},
		[remember],
	);

	useEffect(() => {
		if (incoming?.length) void open(incoming);
	}, [incoming, open]);

	const openSample = async () => {
		setBusy(true);
		setProblem("");
		try {
			const [{ sampleModel }, { inspectModel }] = await Promise.all([import("@/lib/model/viewport"), import("@/lib/engines/model-preview.js")]);
			const object = sampleModel();
			const stats = inspectModel(object, "Sample", 0, []) as Stats;
			show({ name: "Sample vase", object, stats, animations: [], dispose: () => {} }, false);
		} finally {
			setBusy(false);
		}
	};

	useEffect(() => {
		if (!model) return;
		let gone = false;
		void import("@/lib/model/viewport").then(({ Viewport }) => {
			if (gone || !canvas.current) return;
			try {
				viewport.current = new Viewport(canvas.current, model.object, model.stats.bounds, model.animations);
				viewport.current.setLook(look);
				viewport.current.setView("Perspective");
			} catch {
				setNoPreview(true);
			}
		});
		return () => {
			gone = true;
			viewport.current?.dispose();
			viewport.current = null;
			model.dispose();
		};
		// Changes of the look go straight to the viewport.
	}, [model]);

	useEffect(() => viewport.current?.setLook(look), [look]);
	useEffect(() => viewport.current?.play(playing ? clip : -1), [playing, clip]);

	const stats = model?.stats;
	const unit = stats?.units === "meters" ? " m" : stats?.units === "millimeters" ? " mm" : "";
	const change = (part: Partial<Look>) => setLook((current) => ({ ...current, ...part }));

	const details: [string, string][] = stats
		? [
				["File", stats.fileBytes ? `${stats.format}, ${showBytes(stats.fileBytes)}` : "Made in the browser"],
				["Size (X × Y × Z)", `${stats.bounds.size.map((value) => digits.format(value)).join(" × ")}${unit || " units"}`],
				["Triangles", whole(stats.triangleCount)],
				["Vertices", whole(stats.vertexCount)],
				["Parts", whole(stats.meshCount)],
				["Materials, textures", `${stats.materialCount}, ${stats.textureCount}`],
				...(stats.area === null ? [] : ([["Surface area", `${digits.format(stats.area)}${unit ? `${unit}²` : " square units"}`]] as [string, string][])),
				...(stats.volume === null || stats.closed === false ? [] : ([["Volume", `${digits.format(stats.volume)}${unit ? `${unit}³` : " cubic units"}`]] as [string, string][])),
				...(stats.closed === null ? [] : ([["Closed surface", stats.closed ? "Yes" : "No, it has open edges, so there is no volume"]] as [string, string][])),
			]
		: [];

	return (
		<ToolShell>
			<ToolPanel>
				<ToolDropzone title={model ? "Drop another model here, or click to choose" : "Drop a 3D model here, or click to choose"} subtitle="GLB, glTF, STL, OBJ, PLY or 3MF. Select .bin, .mtl and texture files together with the model." accept={ACCEPT} multiple disabled={busy} className={model ? "p-4" : undefined} onFiles={(files) => void open(files)} />
				{problem && <ErrorNote>{problem}</ErrorNote>}
				<div role="status" className="text-sm text-(--color-text-secondary)">
					{busy ? "Reading the model…" : ""}
				</div>
				{!model && !busy && (
					<Button type="button" size="sm" variant="outline" onClick={() => void openSample()}>
						Show a sample model
					</Button>
				)}
			</ToolPanel>

			{model && stats && (
				<>
					<ToolPanel>
						<ResultHeader title={model.name}>
							<Button
								type="button"
								size="sm"
								variant="outline"
								disabled={noPreview}
								onClick={() => viewport.current?.snapshot().then((blob) => saveFile(blob, `${model.name.replace(/\.[^.]+$/, "")}.png`, "image/png"), (error: Error) => setProblem(error.message))}
							>
								<Camera className="h-3.5 w-3.5" aria-hidden="true" />
								Save picture
							</Button>
						</ResultHeader>
						<div className="relative h-[clamp(300px,60dvh,640px)] overflow-hidden rounded-(--radius-container) border border-(--color-border)" style={{ backgroundColor: look.light ? "#f3f4f6" : "#20252c" }}>
							<canvas ref={canvas} hidden={noPreview} tabIndex={0} role="img" aria-label={`3D view of ${model.name}`} aria-describedby="model-help" className="absolute inset-0 block h-full w-full touch-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--color-accent)" />
							{noPreview && <div className="p-6 text-sm text-white">This browser cannot draw 3D because WebGL is off or missing. The details below still come from your file.</div>}
						</div>
						<div id="model-help" className="text-xs text-(--color-text-secondary)">
							Drag to turn, scroll or pinch to zoom, drag with the right button or two fingers to move. With the keyboard, arrow keys move the view.
						</div>
						<div role="group" aria-label="View from" className="flex flex-wrap gap-1.5">
							{VIEW_NAMES.map((name) => (
								<Button
									key={name}
									type="button"
									size="sm"
									variant={name === view ? "default" : "outline"}
									aria-pressed={name === view}
									onClick={() => {
										setView(name);
										viewport.current?.setView(name);
									}}
								>
									{name}
								</Button>
							))}
						</div>
						<div className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
							<SwitchRow id="model-wire" label="Wireframe" checked={look.wireframe} onChange={(wireframe) => change({ wireframe })} />
							<SwitchRow id="model-zup" label="Z points up" checked={look.zUp} onChange={(zUp) => change({ zUp })} />
							<SwitchRow id="model-grid" label="Grid and axes" checked={look.grid} onChange={(grid) => change({ grid })} />
							<SwitchRow id="model-light" label="Light background" checked={look.light} onChange={(light) => change({ light })} />
							<SwitchRow id="model-turn" label="Turn slowly" checked={look.turning} onChange={(turning) => change({ turning })} />
						</div>
						{model.animations.length > 0 && (
							<div className="flex flex-wrap items-end gap-3">
								<SelectField label="Animation" value={String(clip)} onChange={(value) => setClip(Number(value))} options={model.animations.map((entry, index) => ({ value: String(index), label: `${entry.name || `Animation ${index + 1}`} (${entry.duration.toFixed(1)} s)` }))} className="w-64" />
								<Button type="button" size="sm" variant="outline" onClick={() => setPlaying(!playing)}>
									{playing ? <Square className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
									{playing ? "Stop" : "Play"}
								</Button>
							</div>
						)}
					</ToolPanel>

					<ToolPanel>
						<ResultHeader title="Details" />
						<dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
							{details.map(([term, detail]) => (
								<div key={term} className="min-w-0">
									<dt className="text-xs text-(--color-text-secondary)">{term}</dt>
									<dd className="break-words text-(--color-text-primary)">{detail}</dd>
								</div>
							))}
						</dl>
						<NoteList notes={[...(stats.units === "unspecified" && stats.fileBytes ? [`${stats.format} files do not name a unit. Slicers and most CAD programs read the numbers as millimeters.`] : []), ...stats.warnings]} />
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}

export default ModelWorkspace;
