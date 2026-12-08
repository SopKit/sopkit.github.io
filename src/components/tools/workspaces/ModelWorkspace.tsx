"use client";

import * as React from "react";
import { AlertTriangle, Box, Camera, Download, FolderOpen, Loader2 } from "lucide-react";
import {
	Color,
	DirectionalLight,
	Group,
	HemisphereLight,
	type Material,
	type Object3D,
	PerspectiveCamera,
	Scene,
	Vector3,
	WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
	ToolDropzone,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { bytes } from "@/lib/engines/common.js";
import { loadModelPreview } from "@/lib/engines/model-preview.js";

const VIEWS = {
	Perspective: [1, 0.7, 1],
	Front: [0, 0, 1],
	Top: [0, 1, 0.0001],
	Right: [1, 0, 0],
} as const;

type ViewName = keyof typeof VIEWS;
type ShadingMode = "Solid" | "Wireframe";

const MODEL_ACCEPT = ".glb,.obj,.stl,model/gltf-binary,model/obj,model/stl";
const compact = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 5 });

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

interface ModelStats {
	format: string;
	fileBytes: number;
	meshCount: number;
	vertexCount: number;
	triangleCount: number;
	bounds: {
		min: number[];
		max: number[];
		size: number[];
		center: number[];
	};
	units: string;
	warnings: string[];
}

interface LoadedModel {
	name: string;
	object: Object3D;
	stats: ModelStats;
	dispose: () => void;
}

interface ViewportController {
	setView: (view: ViewName) => void;
	setShading: (shading: ShadingMode) => void;
	snapshot: () => Promise<Blob | null>;
	dispose: () => void;
}

export interface ModelWorkspaceProps {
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

function createViewport(canvas: HTMLCanvasElement, model: LoadedModel): ViewportController {
	const viewport = canvas.parentElement;
	if (!viewport) {
		throw new Error("Missing model viewport container.");
	}

	const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
	const scene = new Scene();
	scene.background = new Color("#20252c");
	scene.add(new HemisphereLight(0xfff9ef, 0x7d8fa8, 2.45));
	const sun = new DirectionalLight(0xfff4e3, 2.7);
	sun.position.set(3, 5, 4);
	scene.add(sun);

	const camera = new PerspectiveCamera(38, 1, 0.005, 60);
	const controls = new OrbitControls(camera, canvas);
	controls.minDistance = 0.45;
	controls.maxDistance = 25;
	controls.listenToKeyEvents(canvas);

	const { center, size } = model.stats.bounds;
	const normalization = 2 / (Math.hypot(...size) || 1);
	const display = new Group();
	display.scale.setScalar(normalization);
	display.position
		.set(center[0] ?? 0, center[1] ?? 0, center[2] ?? 0)
		.multiplyScalar(-normalization);
	display.add(model.object);
	scene.add(display);

	const materials = new Map<Material & { wireframe: boolean }, boolean>();
	display.traverse((item) => {
		const mesh = item as Object3D & { isMesh?: boolean; material?: Material | Material[] };
		if (!mesh.isMesh || !mesh.material) return;
		const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
		for (const material of list) {
			if (material && "wireframe" in material && typeof material.wireframe === "boolean") {
				materials.set(material as Material & { wireframe: boolean }, material.wireframe);
			}
		}
	});

	const render = () => renderer.render(scene, camera);

	function resize() {
		const { clientWidth, clientHeight } = viewport!;
		if (!clientWidth || !clientHeight) return;
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		renderer.setSize(clientWidth, clientHeight, false);
		camera.aspect = clientWidth / clientHeight;
		camera.updateProjectionMatrix();
		render();
	}

	const observer = new ResizeObserver(resize);
	observer.observe(viewport);
	controls.addEventListener("change", render);
	resize();

	function setView(view: ViewName) {
		const vertical = (camera.fov * Math.PI) / 360;
		const spread = Math.min(vertical, Math.atan(Math.tan(vertical) * camera.aspect));
		const distance = Math.min(24, 1.18 / Math.sin(spread));
		controls.target.set(0, 0, 0);
		const [vx, vy, vz] = VIEWS[view];
		camera.position.copy(new Vector3(vx, vy, vz).setLength(distance));
		controls.update();
		render();
	}

	function setShading(shading: ShadingMode) {
		for (const [material, original] of materials) {
			material.wireframe = shading === "Wireframe" || original;
		}
		render();
	}

	return {
		setView,
		setShading,
		snapshot() {
			render();
			return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
		},
		dispose() {
			observer.disconnect();
			controls.dispose();
			for (const [material, original] of materials) {
				material.wireframe = original;
			}
			display.remove(model.object);
			renderer.dispose();
		},
	};
}

export function ModelWorkspace({ incoming, remember }: ModelWorkspaceProps) {
	const [model, setModel] = React.useState<LoadedModel | null>(null);
	const [busy, setBusy] = React.useState(false);
	const [view, setView] = React.useState<ViewName>("Perspective");
	const [shading, setShading] = React.useState<ShadingMode>("Solid");
	const [error, setError] = React.useState("");
	const [renderError, setRenderError] = React.useState("");
	const [download, setDownload] = React.useState<{ blob: Blob; name: string } | null>(null);
	const [ready, setReady] = React.useState(false);

	const taskRef = React.useRef<AbortController | null>(null);
	const viewportRef = React.useRef<ViewportController | null>(null);
	const canvasRef = React.useRef<HTMLCanvasElement>(null);
	const fileInputRef = React.useRef<HTMLInputElement>(null);
	const wireframeId = React.useId();

	React.useEffect(() => () => taskRef.current?.abort(), []);

	const open = React.useCallback(
		async (file: File) => {
			if (!file) return;
			taskRef.current?.abort();
			const controller = new AbortController();
			taskRef.current = controller;
			setBusy(true);
			setError("");
			try {
				const next = (await loadModelPreview(file, {
					signal: controller.signal,
				})) as Omit<LoadedModel, "name">;
				if (controller.signal.aborted) {
					next.dispose();
					return;
				}
				setModel({ ...next, name: file.name });
				setView("Perspective");
				setShading("Solid");
				setDownload(null);
				remember?.([file]);
			} catch (issue: any) {
				if (!controller.signal.aborted) {
					setError(issue?.message || "Could not load 3D model.");
				}
			} finally {
				if (!controller.signal.aborted) {
					setBusy(false);
				}
			}
		},
		[remember],
	);

	React.useEffect(() => {
		if (incoming?.length) {
			void open(incoming[0]);
		}
	}, [incoming, open]);

	React.useEffect(() => {
		if (!model || !canvasRef.current) return;
		setRenderError("");
		setReady(false);
		try {
			viewportRef.current = createViewport(canvasRef.current, model);
			viewportRef.current.setView("Perspective");
			setReady(true);
		} catch {
			setRenderError("3D preview needs WebGL 2. Model details are available alongside.");
		}
		return () => {
			viewportRef.current?.dispose();
			viewportRef.current = null;
			model.dispose();
		};
	}, [model]);

	const changeView = (next: ViewName) => {
		viewportRef.current?.setView(next);
		setView(next);
	};

	const changeShading = (next: ShadingMode) => {
		viewportRef.current?.setShading(next);
		setShading(next);
	};

	const snapshot = async () => {
		const current = viewportRef.current;
		if (!current || !model) {
			setError("A WebGL 2 preview is needed to export an image.");
			return;
		}
		const blob = await current.snapshot();
		if (current !== viewportRef.current) return;
		if (!blob) {
			setError("The browser could not capture the 3D preview.");
			return;
		}
		setDownload({
			blob,
			name: `${model.name.replace(/\.[^.]+$/, "")}-preview.png`,
		});
	};

	const stats = model?.stats;

	return (
		<ToolShell>
			<input
				ref={fileInputRef}
				type="file"
				accept={MODEL_ACCEPT}
				aria-label="Select 3D model"
				className="hidden"
				tabIndex={-1}
				onChange={(event) => {
					const [file] = Array.from(event.currentTarget.files ?? []);
					event.currentTarget.value = "";
					if (file) void open(file);
				}}
			/>

			<ToolPanel>
				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="button"
						disabled={busy}
						onClick={() => fileInputRef.current?.click()}
						className="gap-1.5 rounded-xl"
					>
						<FolderOpen className="h-4 w-4" aria-hidden="true" />
						Open model
					</Button>

					<div className="flex flex-wrap items-center gap-1.5" aria-label="Camera view">
						{(Object.keys(VIEWS) as ViewName[]).map((name) => (
							<Button
								key={name}
								type="button"
								size="sm"
								variant={name === view ? "default" : "outline"}
								disabled={!ready || busy}
								aria-pressed={name === view}
								onClick={() => changeView(name)}
								className="rounded-xl"
							>
								{name}
							</Button>
						))}
					</div>

					<div className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-1.5">
						<Switch
							id={wireframeId}
							disabled={!ready || busy}
							checked={shading === "Wireframe"}
							onCheckedChange={(checked) =>
								changeShading(checked ? "Wireframe" : "Solid")
							}
						/>
						<Label htmlFor={wireframeId} className="cursor-pointer text-xs">
							Wireframe
						</Label>
					</div>

					<Button
						type="button"
						variant="secondary"
						disabled={!ready || busy}
						onClick={() => void snapshot()}
						className="gap-1.5 rounded-xl sm:ml-auto"
					>
						<Camera className="h-4 w-4" aria-hidden="true" />
						Export PNG
					</Button>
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
					<span>Reading the local model…</span>
				</div>
			)}

			{!model ? (
				<ToolPanel>
					<ToolDropzone
						title="Drop a GLB, OBJ, or STL file to inspect it"
						subtitle="Self-contained .glb, .stl, and .obj files up to 64 MiB processed locally"
						accept={MODEL_ACCEPT}
						disabled={busy}
						onFiles={(files) => {
							if (files[0]) void open(files[0]);
						}}
					/>
				</ToolPanel>
			) : (
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
					<div className={stats ? "lg:col-span-8" : "lg:col-span-12"}>
						<ToolPanel>
							<ToolPreviewFrame className="relative flex h-[clamp(300px,60dvh,640px)] items-center justify-center border-0 bg-[#20252c] p-0">
								<canvas
									ref={canvasRef}
									hidden={Boolean(renderError)}
									tabIndex={0}
									role="img"
									aria-label="Interactive 3D model"
									aria-describedby={ready ? "model-controls-help" : undefined}
									className="absolute inset-0 block h-full w-full touch-none focus-visible:outline-2 focus-visible:outline-offset-[-4px]"
								/>
								{ready && (
									<span
										id="model-controls-help"
										className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-[#20252c]/90 px-2.5 py-1 text-xs text-[#eceef1]"
									>
										Drag to orbit. Scroll or pinch to zoom.
									</span>
								)}
								{renderError && (
									<p className="max-w-xs p-4 text-center text-sm text-[#eceef1]">
										{renderError}
									</p>
								)}
							</ToolPreviewFrame>
						</ToolPanel>
					</div>

					{stats && (
						<aside className="lg:col-span-4" aria-label="Model details">
							<ToolPanel>
								<ToolSectionTitle
									icon={<Box className="h-3.5 w-3.5" aria-hidden="true" />}
									title="Model Details"
								/>
								<p className="text-sm font-semibold text-foreground break-all">
									{model.name}
								</p>

								<dl className="divide-y divide-border text-sm">
									<div className="py-2.5">
										<dt className="text-xs text-muted-foreground">File</dt>
										<dd className="mt-1 font-mono text-xs text-foreground">
											{stats.format} · {bytes(stats.fileBytes)}
										</dd>
									</div>
									<div className="py-2.5">
										<dt className="text-xs text-muted-foreground">Meshes</dt>
										<dd className="mt-1 font-mono text-xs text-foreground">
											{stats.meshCount.toLocaleString()}
										</dd>
									</div>
									<div className="py-2.5">
										<dt className="text-xs text-muted-foreground">Vertices</dt>
										<dd className="mt-1 font-mono text-xs text-foreground">
											{stats.vertexCount.toLocaleString()}
										</dd>
									</div>
									<div className="py-2.5">
										<dt className="text-xs text-muted-foreground">Triangles</dt>
										<dd className="mt-1 font-mono text-xs text-foreground">
											{stats.triangleCount.toLocaleString()}
										</dd>
									</div>
									<div className="py-2.5">
										<dt className="text-xs text-muted-foreground">Size (X × Y × Z)</dt>
										<dd className="mt-1 font-mono text-xs text-foreground break-words">
											{stats.bounds.size
												.map((value) => compact.format(value))
												.join(" × ")}
											{stats.units === "meters" ? " m" : ""}
										</dd>
									</div>
								</dl>

								{stats.warnings?.length > 0 && (
									<ul className="space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
										{stats.warnings.map((note) => (
											<li key={note}>{note}</li>
										))}
									</ul>
								)}
							</ToolPanel>
						</aside>
					)}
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

export default ModelWorkspace;
