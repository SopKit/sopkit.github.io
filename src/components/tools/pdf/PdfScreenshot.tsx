"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Check, Copy, Download, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolField, ToolPanel, ToolPreviewFrame, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { loadEngineTool } from "@/lib/engines/engine-loader";
import type { EngineOutputItem } from "@/lib/engines/types";
import { explainViewerError } from "@/lib/pdf/open-pdf";
import { Choice, ErrorNote, fileSize, PdfFilePanel, RunButton } from "./pdf-parts";
import PdfStage, { type StageBox } from "./PdfStage";
import { usePdfView } from "./usePdfView";

const DENSITY: Record<string, number> = { "Screen, 144 DPI": 144, "Sharp, 220 DPI": 220, "Print, 300 DPI": 300, "Large print, 600 DPI": 600 };

interface Shot {
	blob: Blob;
	url: string;
	name: string;
	width: number;
	height: number;
}

export default function PdfScreenshot() {
	const [file, setFile] = useState<File | null>(null);
	const [password, setPassword] = useState("");
	const [secret, setSecret] = useState("");
	const { view, failed } = usePdfView(file, secret);
	const [page, setPage] = useState(1);
	const [box, setBox] = useState<StageBox | null>(null);
	const [size, setSize] = useState({ width: 595, height: 842 });
	const [density, setDensity] = useState("Sharp, 220 DPI");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [shot, setShot] = useState<Shot | null>(null);
	const [copied, setCopied] = useState("");
	const turn = useRef(0);

	useEffect(() => () => {
		if (shot) URL.revokeObjectURL(shot.url);
	}, [shot]);
	useEffect(() => () => {
		turn.current = -1;
	}, []);

	const drop = () => {
		turn.current++;
		setBusy(false);
		setShot(null);
		setError("");
		setCopied("");
	};
	const needsPassword = (failed as { name?: string } | null)?.name === "PasswordException";
	const problem = failed && file ? explainViewerError(failed, file.name, "Open password").message.replace("run the tool again", "press Open PDF") : "";
	const dpi = DENSITY[density];
	const area = box ?? { x: 0, y: 0, ...size };
	const pixels = (points: number) => Math.round((points * dpi) / 72);

	const capture = async () => {
		if (!file) return;
		const mine = ++turn.current;
		setBusy(true);
		setError("");
		setShot(null);
		setCopied("");
		try {
			const engine = await loadEngineTool("pdf", "pdf-screenshot");
			const [output] = (await engine?.run?.({ files: [file], password: secret, page, dpi, left: area.x, top: area.y, width: area.width, height: area.height })) as EngineOutputItem[];
			const blob = output.blob as Blob;
			const picture = await createImageBitmap(blob);
			const { width, height } = picture;
			picture.close();
			if (turn.current === mine) setShot({ blob, url: URL.createObjectURL(blob), width, height, name: `${file.name.replace(/\.[^.]+$/, "")}-page-${page}.png` });
		} catch (cause) {
			if (turn.current === mine) setError(cause instanceof Error ? cause.message.replace("Reduce DPI or page size.", "Choose a lower resolution.") : "The picture could not be made.");
		} finally {
			if (turn.current === mine) setBusy(false);
		}
	};

	return (
		<ToolShell>
			<PdfFilePanel
				file={file}
				pageCount={view?.numPages ?? 0}
				subtitle="Then drag a frame over the part you want"
				onFiles={([next]) => {
					drop();
					setFile(next);
					setPassword("");
					setSecret("");
					setPage(1);
					setBox(null);
				}}
				onRemove={() => {
					drop();
					setFile(null);
					setBox(null);
				}}
			/>
			{needsPassword && (
				<ToolPanel>
					<form
						className="flex flex-col gap-3 sm:flex-row sm:items-end"
						onSubmit={(event) => {
							event.preventDefault();
							setSecret(password);
						}}
					>
						<ToolField label="Open password" type="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} className="sm:w-72" />
						<Button type="submit" size="lg" disabled={!password}>Open PDF</Button>
					</form>
				</ToolPanel>
			)}
			<ErrorNote message={problem} />
			{file && view && (
				<ToolPanel>
					<ToolSectionTitle title="Part of the page" subtitle="Drag a frame with the mouse or a finger. Without a frame you get the whole page." />
					<PdfStage
						view={view}
						page={page}
						onPage={(next) => {
							drop();
							setPage(next);
						}}
						onSize={setSize}
						draw
						single
						boxName="Screenshot frame"
						boxes={box ? [box] : []}
						onBoxes={([next]) => {
							drop();
							setBox(next ?? null);
						}}
					/>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
						<Choice
							id="screenshot-density"
							label="Resolution"
							value={density}
							options={Object.keys(DENSITY)}
							onChange={(next) => {
								drop();
								setDensity(next);
							}}
						/>
						<p aria-live="polite" className="text-sm text-(--color-text-secondary) sm:pb-2.5">
							{box ? "Frame" : "Whole page"}: {pixels(area.width).toLocaleString("en-US")} × {pixels(area.height).toLocaleString("en-US")} pixels
						</p>
					</div>
					<div className="flex flex-wrap items-center gap-3">
						<RunButton busy={busy} busyLabel="Taking picture..." icon={<Camera className="h-4 w-4" aria-hidden="true" />} onClick={() => void capture()}>
							Take screenshot
						</RunButton>
						{box ? (
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									drop();
									setBox(null);
								}}
							>
								<Maximize2 className="h-4 w-4" aria-hidden="true" /> Whole page
							</Button>
						) : (
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									drop();
									setBox({ x: size.width / 4, y: size.height / 4, width: size.width / 2, height: size.height / 4 });
								}}
							>
								Place a frame
							</Button>
						)}
					</div>
				</ToolPanel>
			)}
			<ErrorNote message={error} />
			<div aria-live="polite">
				{shot && (
					<ToolPanel>
						<ToolSectionTitle title="Screenshot" subtitle={`PNG, ${shot.width.toLocaleString("en-US")} × ${shot.height.toLocaleString("en-US")} pixels, ${fileSize(shot.blob.size)}`} />
						<ToolPreviewFrame className="flex justify-center p-3">
							{/* biome-ignore lint/performance/noImgElement: a local picture */}
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img src={shot.url} alt={`Screenshot of page ${page}`} className="max-h-96 max-w-full object-contain" />
						</ToolPreviewFrame>
						<div className="flex flex-wrap items-center gap-3">
							<Button asChild size="lg">
								<a href={shot.url} download={shot.name}>
									<Download className="h-4 w-4" aria-hidden="true" /> Download PNG
								</a>
							</Button>
							<Button
								type="button"
								variant="outline"
								size="lg"
								onClick={async () => {
									try {
										await navigator.clipboard.write([new ClipboardItem({ "image/png": shot.blob })]);
										setCopied("Copied");
									} catch {
										setCopied("This browser did not allow copying pictures. Use Download PNG.");
									}
								}}
							>
								{copied === "Copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} Copy image
							</Button>
							<span role="status" className="text-sm text-(--color-text-secondary)">{copied}</span>
						</div>
					</ToolPanel>
				)}
			</div>
		</ToolShell>
	);
}
