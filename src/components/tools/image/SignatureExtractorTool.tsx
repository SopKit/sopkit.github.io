"use client";

import { Download, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
	ToolDropzone,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { trackToolAction } from "@/lib/analytics";
import { baseName, decodePhoto, makeSurface, saveBlob } from "@/lib/image/print-render";
import { drawableSize, releaseDrawable } from "@/lib/image/resize-canvas";
import { liftInk, type Rgb, withMargin } from "@/lib/image/signature-ink";
import ChoiceField from "../video/ChoiceField";

const TOOL_ID = "signature-extractor";
/** More pixels than this add nothing to a pen stroke and slow phones down. */
const LONGEST_SIDE = 2400;

const INKS: Record<string, Rgb | null> = { pen: null, black: [17, 17, 17], blue: [23, 55, 148] };
const INK_NAMES = [
	["pen", "As written"],
	["black", "Black"],
	["blue", "Blue"],
] as const;

interface Page {
	name: string;
	canvas: HTMLCanvasElement;
}

interface Lifted {
	canvas: HTMLCanvasElement;
	url: string;
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
	return new Promise((resolve, reject) =>
		canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The browser could not save this picture."))), type, 0.95),
	);
}

export default function SignatureExtractorTool() {
	const [page, setPage] = useState<Page | null>(null);
	const [sensitivity, setSensitivity] = useState(50);
	const [ink, setInk] = useState("pen");
	const [clean, setClean] = useState(true);
	const [crop, setCrop] = useState(true);
	const [lifted, setLifted] = useState<Lifted | null>(null);
	const [working, setWorking] = useState(false);
	const [error, setError] = useState("");
	const shownUrl = useRef("");
	const attempt = useRef(0);

	const show = (next: Lifted | null) => {
		if (shownUrl.current) URL.revokeObjectURL(shownUrl.current);
		shownUrl.current = next?.url ?? "";
		setLifted(next);
	};

	useEffect(
		() => () => {
			if (shownUrl.current) URL.revokeObjectURL(shownUrl.current);
		},
		[],
	);

	const open = async (file: File) => {
		const mine = ++attempt.current;
		setError("");
		setWorking(true);
		try {
			const photo = await decodePhoto(file);
			const size = drawableSize(photo);
			const scale = Math.min(1, LONGEST_SIDE / Math.max(size.width, size.height));
			const { canvas, ctx } = makeSurface({ width: Math.max(1, Math.round(size.width * scale)), height: Math.max(1, Math.round(size.height * scale)) });
			// A see-through scan is read as if it lay on white paper.
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
			releaseDrawable(photo);
			if (mine === attempt.current) setPage({ name: file.name, canvas });
		} catch (reason) {
			if (mine !== attempt.current) return;
			setPage(null);
			show(null);
			setWorking(false);
			setError(reason instanceof Error ? reason.message : String(reason));
		}
	};

	useEffect(() => {
		if (!page) return;
		let isCurrent = true;
		setWorking(true);
		const timer = setTimeout(async () => {
			const { width, height } = page.canvas;
			const { canvas, ctx } = makeSurface({ width, height });
			ctx.drawImage(page.canvas, 0, 0);
			const pixels = ctx.getImageData(0, 0, width, height);
			const box = liftInk(pixels, { sensitivity, ink: INKS[ink], clean });
			if (!box) {
				show(null);
				setWorking(false);
				setError("No ink was found: nothing in this picture is clearly darker than the paper around it. Write with a darker pen or take a closer photo.");
				return;
			}
			ctx.putImageData(pixels, 0, 0);
			let output = canvas;
			if (crop) {
				const area = withMargin(box, 4, width, height);
				const cut = makeSurface({ width: area.width, height: area.height });
				cut.ctx.drawImage(canvas, -area.x, -area.y);
				output = cut.canvas;
			}
			const url = URL.createObjectURL(await toBlob(output, "image/png"));
			if (!isCurrent) return URL.revokeObjectURL(url);
			setError("");
			show({ canvas: output, url });
			setWorking(false);
			trackToolAction(TOOL_ID, "complete");
		}, 150);
		return () => {
			isCurrent = false;
			clearTimeout(timer);
		};
	}, [page, sensitivity, ink, clean, crop]);

	const save = async (kind: "png" | "jpg") => {
		if (!lifted || !page) return;
		const name = `${baseName(page.name)}-signature`;
		if (kind === "png") saveBlob(await toBlob(lifted.canvas, "image/png"), `${name}.png`);
		else {
			const { canvas, ctx } = makeSurface({ width: lifted.canvas.width, height: lifted.canvas.height });
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(lifted.canvas, 0, 0);
			saveBlob(await toBlob(canvas, "image/jpeg"), `${name}.jpg`);
		}
		trackToolAction(TOOL_ID, "download", { format: kind });
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolDropzone
					title={page ? "Drop another photo or click to browse" : "Drop a photo of your signature or click to browse"}
					subtitle="JPG, PNG, WebP or HEIC. Fill the frame with the signature and keep other writing out."
					accept="image/*,.heic,.heif"
					onFiles={([file]) => void open(file)}
				/>
				{page && (
					<ToolFileBar>
						<span className="min-w-0 truncate text-sm">{page.name}</span>
						<span className="shrink-0 text-xs text-(--color-text-secondary)">{`${page.canvas.width} × ${page.canvas.height} px`}</span>
					</ToolFileBar>
				)}
			</ToolPanel>

			{error && (
				<div role="alert" className="rounded-(--radius-container) border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
					{error}
				</div>
			)}

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<ToolSectionTitle title="Signature" />
							<span role="status" className="flex items-center gap-2 text-xs text-(--color-text-secondary)">
								{working ? (
									<>
										<Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
										Lifting the ink
									</>
								) : (
									lifted && `${lifted.canvas.width} × ${lifted.canvas.height} px`
								)}
							</span>
						</div>
						{/* White in both themes: ink is judged against paper. */}
						<ToolPreviewFrame className="flex min-h-44 items-center justify-center bg-white p-4">
							{lifted ? (
								// eslint-disable-next-line @next/next/no-img-element
								<img src={lifted.url} alt="Your signature without the paper" className="max-h-72 max-w-full object-contain" />
							) : (
								<p className="text-sm text-neutral-600">Your signature appears here without the paper.</p>
							)}
						</ToolPreviewFrame>
						<div className="flex flex-wrap gap-2">
							<Button type="button" disabled={!lifted || working} onClick={() => void save("png")}>
								<Download aria-hidden="true" className="h-4 w-4" />
								Transparent PNG
							</Button>
							<Button type="button" variant="outline" disabled={!lifted || working} onClick={() => void save("jpg")}>
								<Download aria-hidden="true" className="h-4 w-4" />
								JPG on white
							</Button>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Settings" />
						<div className="space-y-2">
							<Label htmlFor="sig-faint">Keep faint ink: {sensitivity}%</Label>
							<Slider id="sig-faint" aria-label="Keep faint ink" min={0} max={100} value={[sensitivity]} onValueChange={([value]) => setSensitivity(value)} />
							<p className="text-xs text-(--color-text-secondary)">Raise it if strokes break up. Lower it if paper texture or ruled lines show.</p>
						</div>
						<ChoiceField id="sig-ink" label="Ink colour" value={ink} onChange={setInk} options={INK_NAMES} />
						<div className="flex items-center justify-between gap-3">
							<Label htmlFor="sig-clean">Remove small specks</Label>
							<Switch id="sig-clean" checked={clean} onCheckedChange={setClean} />
						</div>
						<div className="flex items-center justify-between gap-3">
							<Label htmlFor="sig-crop">Crop to the signature</Label>
							<Switch id="sig-crop" checked={crop} onCheckedChange={setCrop} />
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
