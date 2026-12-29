"use client";

import * as React from "react";
import {
	AlertTriangle,
	ArrowDownToLine,
	ArrowLeft,
	ArrowLeftRight,
	ArrowRight,
	FileText,
	Loader2,
	Lock,
	RotateCw,
	Trash2,
	Undo2,
	Upload,
} from "lucide-react";
import {
	ToolDropzone,
	ToolFileBar,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loadPdfJs } from "@/lib/pdfjs";

type PdfJsModule = Awaited<ReturnType<typeof loadPdfJs>>;
type PdfDocumentProxy = Awaited<ReturnType<PdfJsModule["getDocument"]>["promise"]>;
type PdfLoadingTask = ReturnType<PdfJsModule["getDocument"]>;
type RenderTask = ReturnType<Awaited<ReturnType<PdfDocumentProxy["getPage"]>>["render"]>;

const CHUNK_SIZE = 24;

export interface PdfOrganizerToolProps {
	tool?: {
		id?: string;
		slug?: string;
		name?: string;
		description?: string;
	};
}

interface PageTile {
	index: number;
	rotation: number;
}

function triggerDownload(name: string, blob: Blob) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

interface PdfThumbnailCanvasProps {
	doc: PdfDocumentProxy;
	pageNumber: number;
	rotation: number;
}

function PdfThumbnailCanvas({ doc, pageNumber, rotation }: PdfThumbnailCanvasProps) {
	const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
	const renderKey = `${pageNumber}:${rotation}`;
	const [failedKey, setFailedKey] = React.useState<string | null>(null);
	const renderError = failedKey === renderKey;

	React.useEffect(() => {
		let mounted = true;
		let renderTask: RenderTask | undefined;

		void (async () => {
			const surface = document.createElement("canvas");
			try {
				const page = await doc.getPage(pageNumber);
				if (!mounted) return;
				const viewport = page.getViewport({
					scale: 0.28,
					rotation: (page.rotate + rotation) % 360,
				});
				surface.width = Math.max(1, Math.ceil(viewport.width));
				surface.height = Math.max(1, Math.ceil(viewport.height));
				const surfaceCtx = surface.getContext("2d");
				if (!surfaceCtx) throw new Error("Canvas context unavailable.");
				renderTask = page.render({ canvas: surface, canvasContext: surfaceCtx, viewport });
				await renderTask.promise;
				if (!mounted) return;
				const target = canvasRef.current;
				const targetCtx = target?.getContext("2d");
				if (!target || !targetCtx) return;
				target.width = surface.width;
				target.height = surface.height;
				targetCtx.drawImage(surface, 0, 0);
				setFailedKey(null);
			} catch (err: unknown) {
				if (!mounted) return;
				const name = err instanceof Error ? err.name : "";
				if (name === "RenderingCancelledException") return;
				setFailedKey(renderKey);
			} finally {
				surface.width = 0;
				surface.height = 0;
			}
		})();

		return () => {
			mounted = false;
			renderTask?.cancel();
		};
	}, [doc, pageNumber, rotation, renderKey]);

	if (renderError) {
		return <p className="text-xs text-destructive text-center py-6">Preview unavailable</p>;
	}

	return (
		<canvas
			ref={canvasRef}
			role="img"
			aria-label={`PDF page ${pageNumber}`}
			className="block max-w-full max-h-44 h-auto rounded-lg bg-white shadow-(--shadow-low)"
		/>
	);
}

export function PdfOrganizerWorkspace(_props: PdfOrganizerToolProps) {
	const [file, setFile] = React.useState<File | null>(null);
	const [password, setPassword] = React.useState("");
	const [secret, setSecret] = React.useState("");
	const [doc, setDoc] = React.useState<PdfDocumentProxy | null>(null);
	const [loading, setLoading] = React.useState(false);
	const [loadError, setLoadError] = React.useState("");
	const [locked, setLocked] = React.useState(false);

	const [tiles, setTiles] = React.useState<PageTile[]>([]);
	const [chunk, setChunk] = React.useState(0);
	const [busy, setBusy] = React.useState(false);
	const [exportError, setExportError] = React.useState("");

	const pickerRef = React.useRef<HTMLInputElement | null>(null);
	const draggedIndexRef = React.useRef<number | null>(null);
	const passwordInputId = React.useId();

	React.useEffect(() => {
		if (!file) return;
		let active = true;
		let loadingTask: PdfLoadingTask | undefined;

		void (async () => {
			try {
				const [pdfjs, bytes] = await Promise.all([loadPdfJs(), file.arrayBuffer()]);
				if (!active) return;
				loadingTask = pdfjs.getDocument({
					data: new Uint8Array(bytes),
					password: password || undefined,
					useSystemFonts: true,
					useWorkerFetch: false,
					useWasm: false,
					enableHWA: true,
				});
				const loaded = await loadingTask.promise;
				if (!active) return;
				draggedIndexRef.current = null;
				setDoc(loaded);
				setTiles(Array.from({ length: loaded.numPages }, (_, index) => ({ index, rotation: 0 })));
				setExportError("");
				setChunk(0);
				setLoadError("");
				setLocked(false);
				setLoading(false);
			} catch (err: unknown) {
				if (!active) return;
				const isLocked = err instanceof Error && err.name === "PasswordException";
				setDoc(null);
				setTiles([]);
				setLocked(isLocked);
				setLoadError(
					isLocked
						? password
							? "That password does not open this PDF. Check capital letters and try again."
							: "This PDF needs a password to open. Type it below."
						: "This file could not be opened as a PDF. It may be damaged, incomplete or a different kind of file.",
				);
				setLoading(false);
			}
		})();

		return () => {
			active = false;
			if (loadingTask) {
				void loadingTask.destroy().catch(() => {});
			}
		};
	}, [file, password]);

	const selectFile = React.useCallback((picked: File) => {
		draggedIndexRef.current = null;
		setFile(picked);
		setPassword("");
		setSecret("");
		setDoc(null);
		setTiles([]);
		setChunk(0);
		setExportError("");
		setLoadError("");
		setLocked(false);
		setLoading(true);
	}, []);

	const maxChunk = Math.max(0, Math.ceil(tiles.length / CHUNK_SIZE) - 1);
	const actualChunk = Math.min(chunk, maxChunk);

	const changed =
		doc !== null &&
		(tiles.length !== doc.numPages || tiles.some((tile, position) => tile.index !== position || tile.rotation !== 0));

	const moveTile = (from: number, to: number) => {
		setTiles((current) => {
			if (
				from === to ||
				from < 0 ||
				to < 0 ||
				from >= current.length ||
				to >= current.length
			) {
				return current;
			}
			const next = [...current];
			const [moved] = next.splice(from, 1);
			next.splice(to, 0, moved);
			return next;
		});
	};

	const exportPdf = async () => {
		if (!file || !tiles.length) return;
		setExportError("");
		setBusy(true);
		try {
			const { PDFDocument, degrees } = await import("pdf-lib");
			const bytes = await file.arrayBuffer();
			let source: Awaited<ReturnType<typeof PDFDocument.load>>;
			try {
				source = await PDFDocument.load(bytes, { updateMetadata: false });
			} catch (originalError) {
				try {
					const { pdf } = await import("@/lib/engines/pdf.js");
					const unlockedResult = await pdf["pdf-unlock"].run({
						files: [file],
						password,
					});
					const unlocked = Array.isArray(unlockedResult) ? unlockedResult[0] : undefined;
					if (!unlocked?.blob) throw originalError;
					source = await PDFDocument.load(await unlocked.blob.arrayBuffer(), {
						updateMetadata: false,
					});
				} catch {
					throw originalError;
				}
			}
			const output = await PDFDocument.create();
			const pages = await output.copyPages(
				source,
				tiles.map((tile) => tile.index),
			);
			pages.forEach((page, i) => {
				if (tiles[i].rotation) {
					page.setRotation(degrees((page.getRotation().angle + tiles[i].rotation) % 360));
				}
				output.addPage(page);
			});
			// A link from a kept page would otherwise carry a deleted page along, unseen.
			const { dropHiddenPages } = await import("@/lib/pdf/drop-hidden-pages");
			await dropHiddenPages(output);
			const saved = await output.save();
			const outputBytes = new Uint8Array(saved);
			triggerDownload(
				`${file.name.replace(/\.pdf$/i, "")}-organized.pdf`,
				new Blob([outputBytes], { type: "application/pdf" }),
			);
		} catch (err: unknown) {
			setExportError(err instanceof Error ? err.message : "Failed to save organized PDF.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<ToolShell>
			<input
				ref={pickerRef}
				type="file"
				accept=".pdf,application/pdf"
				aria-label="Open PDF file"
				className="hidden"
				onChange={(event) => {
					const picked = event.target.files?.[0];
					event.target.value = "";
					if (picked) selectFile(picked);
				}}
			/>

			{!file ? (
				<ToolPanel>
					<ToolDropzone
						title="Choose or drop a PDF to organize"
						subtitle="Reorder, rotate, and delete pages locally inside your browser"
						accept=".pdf,application/pdf"
						onFiles={(incoming) => {
							if (incoming[0]) selectFile(incoming[0]);
						}}
					/>
				</ToolPanel>
			) : (
				<ToolPanel className="space-y-4">
					<ToolFileBar>
						<div className="flex items-center gap-2 min-w-0">
							<FileText className="h-4 w-4 shrink-0 text-(--color-text-primary)" />
							<span className="truncate font-medium text-(--color-text-primary)">
								{file.name}
							</span>
							{doc && (
								<span className="shrink-0 text-(--color-text-secondary)">
									· {tiles.length} of {doc.numPages} {doc.numPages === 1 ? "page" : "pages"} kept
								</span>
							)}
						</div>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => pickerRef.current?.click()}
							className="gap-1.5 rounded-xl"
						>
							<Upload className="h-3.5 w-3.5" />
							Open PDF
						</Button>
					</ToolFileBar>

					{loading && (
						<div
							role="status"
							className="flex items-center gap-2 text-sm text-(--color-text-secondary) py-6 justify-center"
						>
							<Loader2 className="h-4 w-4 animate-spin" />
							<span>Loading page thumbnails locally...</span>
						</div>
					)}

					{loadError && (
						<div
							role="alert"
							className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
						>
							<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
							<span>{loadError}</span>
						</div>
					)}

					{locked && (
						<form
							onSubmit={(event) => {
								event.preventDefault();
								setLoading(true);
								setLoadError("");
								setLocked(false);
								setPassword(secret);
							}}
							className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-muted/40 p-4"
						>
							<div className="flex-1 min-w-52 space-y-1.5">
								<Label htmlFor={passwordInputId}>PDF password</Label>
								<Input
									id={passwordInputId}
									type="password"
									placeholder="Enter password to unlock locally"
									value={secret}
									onChange={(event) => setSecret(event.target.value)}
									required
								/>
							</div>
							<Button type="submit" className="gap-1.5 rounded-xl">
								<Lock className="h-4 w-4" />
								Unlock for this session
							</Button>
						</form>
					)}

					{doc && (
						<>
							<div className="flex flex-wrap items-center justify-between gap-3">
								<ToolSectionTitle
									title="Arrange & Rotate Pages"
									subtitle="Drag page cards or use the arrow buttons to reorder, rotate, or delete pages."
									className="mb-0"
								/>
								<div className="flex flex-wrap items-center gap-2">
									<Button
										type="button"
										variant="outline"
										disabled={busy || !changed}
										onClick={() => {
											setTiles(Array.from({ length: doc.numPages }, (_, index) => ({ index, rotation: 0 })));
											setChunk(0);
										}}
										className="gap-1.5 rounded-xl"
									>
										<Undo2 className="h-4 w-4" />
										Restore original
									</Button>
									<Button
										type="button"
										variant="outline"
										disabled={busy || tiles.length < 2}
										onClick={() => setTiles((current) => [...current].reverse())}
										className="gap-1.5 rounded-xl"
									>
										<ArrowLeftRight className="h-4 w-4" />
										Reverse order
									</Button>
									<Button
										type="button"
										variant="default"
										disabled={busy || !tiles.length}
										onClick={() => void exportPdf()}
										className="gap-1.5 rounded-xl"
									>
										<ArrowDownToLine className="h-4 w-4" />
										{busy ? "Saving..." : "Save PDF"}
									</Button>
								</div>
							</div>

							{exportError && (
								<div
									role="alert"
									className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
								>
									<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
									<span>{exportError}</span>
								</div>
							)}

							<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
								{tiles
									.slice(actualChunk * CHUNK_SIZE, (actualChunk + 1) * CHUNK_SIZE)
									.map((tile, localIndex) => {
										const position = actualChunk * CHUNK_SIZE + localIndex;
										return (
											<article
												key={tile.index}
												draggable
												onDragStart={(event) => {
													draggedIndexRef.current = position;
													event.dataTransfer.setData("text/plain", String(position));
													event.dataTransfer.effectAllowed = "move";
												}}
												onDragEnd={() => {
													draggedIndexRef.current = null;
												}}
												onDragOver={(event) => {
													if (draggedIndexRef.current != null) event.preventDefault();
												}}
												onDrop={(event) => {
													if (draggedIndexRef.current == null) return;
													event.preventDefault();
													event.stopPropagation();
													moveTile(draggedIndexRef.current, position);
													draggedIndexRef.current = null;
												}}
												className="flex flex-col items-center gap-2.5 rounded-xl border border-(--color-border) bg-(--color-background-card) p-3 shadow-(--shadow-low) cursor-grab active:cursor-grabbing"
											>
												<ToolPreviewFrame className="w-full min-h-44 flex items-center justify-center p-2">
													<PdfThumbnailCanvas
														doc={doc}
														pageNumber={tile.index + 1}
														rotation={tile.rotation}
													/>
												</ToolPreviewFrame>
												<div className="flex items-center gap-1.5 text-xs font-semibold text-(--color-text-primary)">
													<span>Page {tile.index + 1}</span>
													{tile.rotation > 0 && (
														<span className="rounded-full bg-(--color-background-muted) px-2 py-0.5 text-[11px] font-mono text-(--color-text-secondary)">
															{tile.rotation}°
														</span>
													)}
												</div>
												<div className="flex items-center justify-center gap-1">
													<Button
														type="button"
														variant="ghost"
														size="icon"
														aria-label={`Move page ${tile.index + 1} earlier`}
														disabled={position === 0}
														onClick={() => moveTile(position, position - 1)}
														className="h-8 w-8 rounded-xl"
													>
														<ArrowLeft className="h-4 w-4" />
													</Button>
													<Button
														type="button"
														variant="ghost"
														size="icon"
														aria-label={`Rotate page ${tile.index + 1}`}
														onClick={() =>
															setTiles((current) =>
																current.map((item) =>
																	item.index === tile.index
																		? { ...item, rotation: (item.rotation + 90) % 360 }
																		: item,
																),
															)
														}
														className="h-8 w-8 rounded-xl"
													>
														<RotateCw className="h-4 w-4" />
													</Button>
													<Button
														type="button"
														variant="ghost"
														size="icon"
														aria-label={`Remove page ${tile.index + 1}`}
														disabled={tiles.length <= 1}
														onClick={() =>
															setTiles((current) =>
																current.filter((item) => item.index !== tile.index),
															)
														}
														className="h-8 w-8 rounded-xl"
													>
														<Trash2 className="h-4 w-4" />
													</Button>
													<Button
														type="button"
														variant="ghost"
														size="icon"
														aria-label={`Move page ${tile.index + 1} later`}
														disabled={position === tiles.length - 1}
														onClick={() => moveTile(position, position + 1)}
														className="h-8 w-8 rounded-xl"
													>
														<ArrowRight className="h-4 w-4" />
													</Button>
												</div>
											</article>
										);
									})}
							</div>

							{maxChunk > 0 && (
								<div className="flex items-center justify-center gap-3 pt-2">
									<Button
										type="button"
										variant="outline"
										size="sm"
										disabled={actualChunk === 0}
										onClick={() => setChunk(actualChunk - 1)}
										className="rounded-xl"
									>
										Previous group
									</Button>
									<span className="text-xs font-mono text-(--color-text-secondary)">
										Group {actualChunk + 1} / {maxChunk + 1}
									</span>
									<Button
										type="button"
										variant="outline"
										size="sm"
										disabled={actualChunk === maxChunk}
										onClick={() => setChunk(actualChunk + 1)}
										className="rounded-xl"
									>
										Next group
									</Button>
								</div>
							)}
						</>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}

export default PdfOrganizerWorkspace;
