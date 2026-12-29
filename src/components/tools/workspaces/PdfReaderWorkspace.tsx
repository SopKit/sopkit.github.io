"use client";

import * as React from "react";
import {
	AlertTriangle,
	ArrowLeft,
	ArrowRight,
	FileText,
	Loader2,
	Lock,
	Maximize,
	RotateCw,
	Search,
	Upload,
} from "lucide-react";
import {
	ToolDropzone,
	ToolFileBar,
	ToolPanel,
	ToolPreviewFrame,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { loadPdfJs } from "@/lib/pdfjs";

type PdfJsModule = Awaited<ReturnType<typeof loadPdfJs>>;
type PdfDocumentProxy = Awaited<ReturnType<PdfJsModule["getDocument"]>["promise"]>;
type PdfLoadingTask = ReturnType<PdfJsModule["getDocument"]>;
type RenderTask = ReturnType<Awaited<ReturnType<PdfDocumentProxy["getPage"]>>["render"]>;

const PDF_ZOOMS = [50, 75, 100, 125, 150, 200, 300] as const;

const subscribeNoop = () => () => {};
const getFullscreenClient = () =>
	typeof document !== "undefined" && Boolean(document.fullscreenEnabled);
const getFullscreenServer = () => false;

export interface PdfWorkspaceToolProps {
	/** "presentation" (from /pdf-presentation) starts fullscreen-first with
	 *  slide navigation and the reader chrome hidden. */
	mode?: string;
	tool?: {
		id?: string;
		slug?: string;
		name?: string;
		description?: string;
	};
}

interface PdfPageCanvasProps {
	doc: PdfDocumentProxy;
	pageNumber: number;
	scale: number;
	rotation?: number;
	/** Slides: scale the page to fit this box (CSS pixels) instead of using `scale`. */
	fit?: { width: number; height: number };
}

function PdfPageCanvas({ doc, pageNumber, scale, rotation = 0, fit }: PdfPageCanvasProps) {
	const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
	const fitWidth = fit?.width ?? 0;
	const fitHeight = fit?.height ?? 0;
	const renderKey = `${pageNumber}:${scale}:${rotation}:${fitWidth}x${fitHeight}`;
	const [errorState, setErrorState] = React.useState<{ key: string; message: string } | null>(null);
	const renderError = errorState?.key === renderKey ? errorState.message : "";

	React.useEffect(() => {
		let mounted = true;
		let renderTask: RenderTask | undefined;

		void (async () => {
			const surface = document.createElement("canvas");
			try {
				const page = await doc.getPage(pageNumber);
				if (!mounted) return;
				const pageRotation = (page.rotate + rotation) % 360;
				let viewport = page.getViewport({ scale, rotation: pageRotation });
				let shownWidth = 0;
				if (fitWidth > 0 && fitHeight > 0) {
					const natural = page.getViewport({ scale: 1, rotation: pageRotation });
					const fitScale = Math.min(fitWidth / natural.width, fitHeight / natural.height);
					shownWidth = Math.floor(natural.width * fitScale);
					// Extra pixels keep slides sharp on high-density screens.
					const density = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
					viewport = page.getViewport({ scale: fitScale * density, rotation: pageRotation });
				}
				surface.width = Math.max(1, Math.ceil(viewport.width));
				surface.height = Math.max(1, Math.ceil(viewport.height));
				if (
					surface.width > 14000 ||
					surface.height > 14000 ||
					surface.width * surface.height > 64_000_000
				) {
					throw new Error("Try a lower zoom level for this page.");
				}
				const surfaceCtx = surface.getContext("2d");
				if (!surfaceCtx) throw new Error("Could not create a 2D canvas context.");
				renderTask = page.render({ canvas: surface, canvasContext: surfaceCtx, viewport });
				await renderTask.promise;
				if (!mounted) return;
				const target = canvasRef.current;
				const targetCtx = target?.getContext("2d");
				if (!target || !targetCtx) return;
				target.width = surface.width;
				target.height = surface.height;
				target.style.width = shownWidth ? `${shownWidth}px` : "";
				targetCtx.drawImage(surface, 0, 0);
				setErrorState(null);
			} catch (err: unknown) {
				if (!mounted) return;
				const name = err instanceof Error ? err.name : "";
				if (name === "RenderingCancelledException") return;
				setErrorState({
					key: renderKey,
					message: err instanceof Error ? err.message : "This page could not be rendered.",
				});
			} finally {
				surface.width = 0;
				surface.height = 0;
			}
		})();

		return () => {
			mounted = false;
			renderTask?.cancel();
		};
	}, [doc, pageNumber, scale, rotation, fitWidth, fitHeight, renderKey]);

	if (renderError) {
		return (
			<p role="alert" className="text-sm text-destructive py-8 text-center">
				{renderError}
			</p>
		);
	}

	return (
		<canvas
			ref={canvasRef}
			role="img"
			aria-label={`PDF page ${pageNumber}`}
			className="block h-auto max-w-none rounded-lg bg-white shadow-(--shadow-low)"
		/>
	);
}

export function PdfReaderWorkspace({ mode }: PdfWorkspaceToolProps) {
	const isPresentation = mode === "presentation";
	const [file, setFile] = React.useState<File | null>(null);
	const [password, setPassword] = React.useState("");
	const [secret, setSecret] = React.useState("");
	const [doc, setDoc] = React.useState<PdfDocumentProxy | null>(null);
	const [loading, setLoading] = React.useState(false);
	const [loadError, setLoadError] = React.useState("");
	const [locked, setLocked] = React.useState(false);

	const [pageNumber, setPageNumber] = React.useState(1);
	// Zoom 0 means "fit": slides fill the frame, or the screen when presenting.
	const [zoom, setZoom] = React.useState<number>(isPresentation ? 0 : 100);
	const [stageSize, setStageSize] = React.useState({ width: 0, height: 0, full: false });
	const [showControls, setShowControls] = React.useState(!isPresentation);
	const [rotation, setRotation] = React.useState(0);
	const [query, setQuery] = React.useState("");
	const [matches, setMatches] = React.useState<number[]>([]);
	const [searchStatus, setSearchStatus] = React.useState("");
	const [findBusy, setFindBusy] = React.useState(false);

	const canFullscreen = React.useSyncExternalStore(
		subscribeNoop,
		getFullscreenClient,
		getFullscreenServer,
	);

	const pickerRef = React.useRef<HTMLInputElement | null>(null);
	const stageRef = React.useRef<HTMLDivElement | null>(null);
	const searchVersionRef = React.useRef(0);
	const pageInputId = React.useId();
	const zoomSelectId = React.useId();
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
				searchVersionRef.current += 1;
				setDoc(loaded);
				setLoadError("");
				setLocked(false);
				setLoading(false);
				setPageNumber(1);
				setRotation(0);
				setMatches([]);
				setSearchStatus("");
				setFindBusy(false);
			} catch (err: unknown) {
				if (!active) return;
				const isLocked = err instanceof Error && err.name === "PasswordException";
				setDoc(null);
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

	// Presentation only: measure the frame or the full screen, and take the
	// keyboard as soon as the slides open so a clicker works without a click.
	React.useEffect(() => {
		if (!isPresentation || !doc) return;
		const measure = () => {
			const stage = stageRef.current;
			if (!stage) return;
			const full = document.fullscreenElement === stage;
			setStageSize({
				width: Math.max(1, (full ? window.innerWidth : stage.clientWidth)),
				height: Math.max(1, full ? window.innerHeight : Math.round(window.innerHeight * 0.75)),
				full,
			});
		};
		measure();
		stageRef.current?.focus({ preventScroll: true });
		window.addEventListener("resize", measure);
		document.addEventListener("fullscreenchange", measure);
		return () => {
			window.removeEventListener("resize", measure);
			document.removeEventListener("fullscreenchange", measure);
		};
	}, [isPresentation, doc]);

	const selectFile = React.useCallback((picked: File) => {
		searchVersionRef.current += 1;
		setFile(picked);
		setPassword("");
		setSecret("");
		setDoc(null);
		setLoadError("");
		setLocked(false);
		setLoading(true);
		setPageNumber(1);
		setRotation(0);
		setMatches([]);
		setSearchStatus("");
		setFindBusy(false);
	}, []);

	const totalPages = doc?.numPages ?? 0;
	const currentPage = Math.min(totalPages || 1, Math.max(1, pageNumber));

	const goRelative = (delta: number) => {
		if (!totalPages) return;
		setPageNumber(Math.min(totalPages, Math.max(1, currentPage + delta)));
	};

	const runSearch = async (text: string) => {
		if (!doc) return;
		const needle = text.trim().toLocaleLowerCase();
		if (!needle) {
			setMatches([]);
			setSearchStatus("");
			return;
		}
		const version = ++searchVersionRef.current;
		setFindBusy(true);
		setSearchStatus("Searching...");
		setMatches([]);
		const foundPages: number[] = [];

		try {
			for (let i = 1; i <= totalPages; i++) {
				const pdfPage = await doc.getPage(i);
				const { items } = await pdfPage.getTextContent();
				if (searchVersionRef.current !== version) return;
				const pageText = items
					.map((item) => ("str" in item && typeof item.str === "string" ? item.str : ""))
					.join(" ")
					.toLocaleLowerCase();
				if (pageText.includes(needle)) {
					foundPages.push(i);
				}
			}
			setMatches(foundPages);
			setSearchStatus(
				foundPages.length
					? `Found on ${foundPages.length} page${foundPages.length === 1 ? "" : "s"}.`
					: "No matches in selectable text.",
			);
			if (foundPages.length) {
				setPageNumber(foundPages[0]);
			}
		} catch (err: unknown) {
			if (searchVersionRef.current === version) {
				setSearchStatus(err instanceof Error ? err.message : "Search failed.");
			}
		} finally {
			if (searchVersionRef.current === version) {
				setFindBusy(false);
			}
		}
	};

	const handleSearchSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (findBusy) return;
		void runSearch(query);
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
						title={isPresentation ? "Choose or drop a PDF to present" : "Choose or drop a PDF to view"}
						subtitle="Processed locally inside your browser — nothing is uploaded"
						accept=".pdf,application/pdf"
						onFiles={(incoming) => {
							if (incoming[0]) selectFile(incoming[0]);
						}}
					/>
				</ToolPanel>
			) : (
				<ToolPanel className="space-y-4">
					{showControls && (
					<ToolFileBar>
						<div className="flex items-center gap-2 min-w-0">
							<FileText className="h-4 w-4 shrink-0 text-(--color-text-primary)" />
							<span className="truncate font-medium text-(--color-text-primary)">
								{file.name}
							</span>
							{doc && (
								<span className="shrink-0 text-(--color-text-secondary)">
									· {doc.numPages} {doc.numPages === 1 ? "page" : "pages"}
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
					)}

					{loading && (
						<div
							role="status"
							className="flex items-center gap-2 text-sm text-(--color-text-secondary) py-6 justify-center"
						>
							<Loader2 className="h-4 w-4 animate-spin" />
							<span>Opening PDF locally...</span>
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
							{isPresentation && (
								<div
									onKeyDown={(event) => {
										// Keep slide keys working after a click on Prev or Next.
										const back = event.key === "ArrowLeft" || event.key === "PageUp";
										if (!back && event.key !== "ArrowRight" && event.key !== "PageDown") return;
										event.preventDefault();
										goRelative(back ? -1 : 1);
									}}
									className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3 py-3 text-(--color-text-primary)"
								>
									<div className="flex flex-wrap items-center gap-2">
										<Button type="button" variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => goRelative(-1)} className="rounded-xl">
											<ArrowLeft className="h-4 w-4" /> Prev slide
										</Button>
										<span aria-live="polite" className="whitespace-nowrap text-sm font-mono">Slide {currentPage} / {totalPages}</span>
										<Button type="button" variant="outline" size="sm" disabled={currentPage >= totalPages} onClick={() => goRelative(1)} className="rounded-xl">
											Next slide <ArrowRight className="h-4 w-4" />
										</Button>
									</div>
									<div className="flex flex-wrap items-center gap-2">
										<span className="hidden text-xs text-(--color-text-secondary) sm:inline">Arrow keys, Space, Page Down or click for next slide</span>
										<Button type="button" variant="outline" size="sm" onClick={() => setShowControls((v) => !v)} className="rounded-xl">
											{showControls ? "Hide controls" : "Show controls"}
										</Button>
										{canFullscreen && (
											<Button
												type="button"
												size="sm"
												className="gap-1.5 rounded-xl"
												onClick={() => {
													void stageRef.current
														?.requestFullscreen()
														.then(() => stageRef.current?.focus())
														.catch((err: unknown) => {
															setSearchStatus(err instanceof Error ? err.message : "Fullscreen unavailable.");
														});
												}}
											>
												<Maximize className="h-4 w-4" /> Present full screen
											</Button>
										)}
									</div>
								</div>
							)}
							{showControls && (
							<>
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="flex flex-wrap items-center gap-2">
									<Button
										type="button"
										variant="outline"
										size="icon"
										aria-label="Previous page"
										disabled={currentPage <= 1}
										onClick={() => goRelative(-1)}
										className="rounded-xl"
									>
										<ArrowLeft className="h-4 w-4" />
									</Button>
									<div className="flex items-center gap-1.5">
										<Label htmlFor={pageInputId} className="text-xs text-(--color-text-secondary)">
											Page
										</Label>
										<Input
											id={pageInputId}
											type="number"
											min={1}
											max={totalPages}
											value={currentPage}
											onChange={(event) => {
												const next = Number(event.target.value);
												if (Number.isFinite(next) && next >= 1) {
													setPageNumber(Math.min(totalPages, Math.trunc(next)));
												}
											}}
											className="w-20 h-9 text-center"
										/>
										<span className="text-xs font-mono text-(--color-text-secondary)">
											/ {totalPages}
										</span>
									</div>
									<Button
										type="button"
										variant="outline"
										size="icon"
										aria-label="Next page"
										disabled={currentPage >= totalPages}
										onClick={() => goRelative(1)}
										className="rounded-xl"
									>
										<ArrowRight className="h-4 w-4" />
									</Button>
								</div>

								<div className="flex flex-wrap items-center gap-2">
									<Label htmlFor={zoomSelectId} className="text-xs text-(--color-text-secondary)">
										Zoom
									</Label>
									<Select
										value={String(zoom)}
										onValueChange={(value) => setZoom(Number(value))}
									>
										<SelectTrigger id={zoomSelectId} aria-label="Zoom level" className="w-28">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{isPresentation && <SelectItem value="0">Fit</SelectItem>}
											{PDF_ZOOMS.map((value) => (
												<SelectItem key={value} value={String(value)}>
													{value}%
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<Button
										type="button"
										variant="outline"
										size="icon"
										aria-label="Rotate view 90 degrees"
										onClick={() => setRotation((prev) => (prev + 90) % 360)}
										className="rounded-xl"
									>
										<RotateCw className="h-4 w-4" />
									</Button>
									{canFullscreen && (
										<Button
											type="button"
											variant="outline"
											size="icon"
											aria-label="Present full screen"
											onClick={() => {
												void stageRef.current
													?.requestFullscreen()
													.then(() => stageRef.current?.focus())
													.catch((err: unknown) => {
														setSearchStatus(
															err instanceof Error ? err.message : "Fullscreen unavailable.",
														);
													});
											}}
											className="rounded-xl"
										>
											<Maximize className="h-4 w-4" />
										</Button>
									)}
								</div>
							</div>

							<form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2">
								<Input
									type="search"
									aria-label="Search PDF text"
									placeholder="Search PDF text..."
									value={query}
									onChange={(event) => setQuery(event.target.value)}
									className="flex-1 min-w-48"
								/>
								<Button type="submit" variant="secondary" disabled={findBusy} className="gap-1.5 rounded-xl">
									<Search className="h-4 w-4" />
									{findBusy ? "Searching..." : "Search"}
								</Button>
								{matches.map((match) => (
									<Button
										key={match}
										type="button"
										variant={match === currentPage ? "default" : "outline"}
										size="sm"
										onClick={() => setPageNumber(match)}
										className="rounded-xl"
									>
										Page {match}
									</Button>
								))}
								{searchStatus && (
									<span role="status" className="text-xs text-(--color-text-secondary)">
										{searchStatus}
									</span>
								)}
							</form>
							</>
							)}

							<ToolPreviewFrame className="p-0 overflow-hidden">
								<div
									ref={stageRef}
									aria-label="PDF preview. Use arrow keys to turn pages."
									tabIndex={0}
									onClick={() => {
										if (isPresentation) goRelative(1);
									}}
									onKeyDown={(event) => {
										if (["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown", " "].includes(event.key)) {
											event.preventDefault();
											goRelative(["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1);
										} else if (isPresentation && ["PageDown", "PageUp", "Home", "End"].includes(event.key)) {
											// Presenter remotes send Page Up and Page Down.
											event.preventDefault();
											if (event.key === "Home") setPageNumber(1);
											else if (event.key === "End") setPageNumber(totalPages);
											else goRelative(event.key === "PageUp" ? -1 : 1);
										}
									}}
									className={`flex overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) ${isPresentation ? `cursor-pointer bg-black ${stageSize.full ? "h-screen w-screen items-center" : "max-h-[85vh] items-start"} ${zoom === 0 || stageSize.full ? "justify-center" : "justify-start"}` : "justify-center items-start p-4 sm:p-6 max-h-[75vh]"}`}
								>
									<PdfPageCanvas
										doc={doc}
										pageNumber={currentPage}
										scale={(zoom || 100) / 100}
										rotation={rotation}
										fit={isPresentation && (zoom === 0 || stageSize.full) && stageSize.width > 0 ? stageSize : undefined}
									/>
								</div>
							</ToolPreviewFrame>
						</>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}

export default PdfReaderWorkspace;
