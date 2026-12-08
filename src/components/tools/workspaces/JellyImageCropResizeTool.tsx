"use client";

import * as React from "react";
import { AlertTriangle, Download, FlipHorizontal, FlipVertical, RotateCw } from "lucide-react";
import {
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type AspectPreset = "original" | "1:1" | "16:9" | "4:3" | "9:16";

const ASPECT_RATIOS: Record<Exclude<AspectPreset, "original">, number> = {
	"1:1": 1,
	"16:9": 16 / 9,
	"4:3": 4 / 3,
	"9:16": 9 / 16,
};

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

export default function JellyImageCropResizeTool() {
	const [img, setImg] = React.useState<HTMLImageElement | null>(null);
	const [fileName, setFileName] = React.useState("image");
	const [aspect, setAspect] = React.useState<AspectPreset>("original");
	const [width, setWidth] = React.useState(800);
	const [height, setHeight] = React.useState(600);
	const [rotation, setRotation] = React.useState(0);
	const [flipH, setFlipH] = React.useState(false);
	const [flipV, setFlipV] = React.useState(false);
	const [error, setError] = React.useState("");
	const canvasRef = React.useRef<HTMLCanvasElement>(null);

	const loadImage = React.useCallback((files: File[]) => {
		const file = files[0];
		if (!file) return;
		setError("");
		setFileName(file.name.replace(/\.[^.]+$/, "") || "image");
		const url = URL.createObjectURL(file);
		const el = new Image();
		el.onload = () => {
			setImg(el);
			setWidth(el.naturalWidth);
			setHeight(el.naturalHeight);
			setRotation(0);
			setFlipH(false);
			setFlipV(false);
			setAspect("original");
			URL.revokeObjectURL(url);
		};
		el.onerror = () => {
			URL.revokeObjectURL(url);
			setError("The selected file could not be decoded as an image.");
		};
		el.src = url;
	}, []);

	const handleAspectChange = React.useCallback(
		(nextAspect: AspectPreset) => {
			setAspect(nextAspect);
			if (!img) return;
			if (nextAspect === "original") {
				setWidth(img.naturalWidth);
				setHeight(img.naturalHeight);
			} else {
				const ratio = ASPECT_RATIOS[nextAspect];
				const base = Math.min(img.naturalWidth, Math.round(img.naturalHeight * ratio));
				setWidth(Math.max(1, base));
				setHeight(Math.max(1, Math.round(base / ratio)));
			}
		},
		[img],
	);

	React.useEffect(() => {
		if (!img || !canvasRef.current) return;
		const canvas = canvasRef.current;
		const targetW = Math.max(1, Math.min(8000, width));
		const targetH = Math.max(1, Math.min(8000, height));
		const swapped = rotation % 180 !== 0;
		canvas.width = swapped ? targetH : targetW;
		canvas.height = swapped ? targetW : targetH;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const srcRatio = img.naturalWidth / img.naturalHeight;
		const dstRatio = targetW / targetH;
		let sx = 0;
		let sy = 0;
		let sw = img.naturalWidth;
		let sh = img.naturalHeight;
		if (srcRatio > dstRatio) {
			sw = img.naturalHeight * dstRatio;
			sx = (img.naturalWidth - sw) / 2;
		} else {
			sh = img.naturalWidth / dstRatio;
			sy = (img.naturalHeight - sh) / 2;
		}

		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.save();
		ctx.translate(canvas.width / 2, canvas.height / 2);
		ctx.rotate((rotation * Math.PI) / 180);
		ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
		ctx.drawImage(img, sx, sy, sw, sh, -targetW / 2, -targetH / 2, targetW, targetH);
		ctx.restore();
	}, [img, width, height, rotation, flipH, flipV]);

	const handleExport = () => {
		canvasRef.current?.toBlob((blob) => {
			if (blob) downloadBlob(blob, `${fileName}-edited.png`);
		}, "image/png");
	};

	return (
		<ToolShell>
			<ToolPanel className="space-y-4">
				<ToolDropzone
					title="Drop an image here or click to browse"
					subtitle="Supports PNG, JPEG, WebP, GIF, and SVG — edited locally in your browser"
					accept="image/*"
					onFiles={loadImage}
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
			</ToolPanel>

			{img && (
				<>
					<ToolFileBar>
						<span className="font-medium text-foreground truncate">{fileName}</span>
						<span className="font-mono">
							Original: {img.naturalWidth} × {img.naturalHeight} px
						</span>
					</ToolFileBar>

					<ToolPanel className="space-y-5">
						<ToolSectionTitle title="Dimensions & Transform" />

						<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
							<div className="space-y-1.5">
								<Label htmlFor="jelly-crop-aspect">Aspect Ratio</Label>
								<Select value={aspect} onValueChange={(value) => handleAspectChange(value as AspectPreset)}>
									<SelectTrigger id="jelly-crop-aspect" className="w-full">
										<SelectValue placeholder="Aspect Ratio" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="original">Original</SelectItem>
										<SelectItem value="1:1">1:1 (Square)</SelectItem>
										<SelectItem value="16:9">16:9 (Widescreen)</SelectItem>
										<SelectItem value="4:3">4:3</SelectItem>
										<SelectItem value="9:16">9:16 (Portrait)</SelectItem>
									</SelectContent>
								</Select>
							</div>

							<ToolField
								label="Width (px)"
								htmlFor="jelly-crop-width"
								type="number"
								min={1}
								max={8000}
								value={width}
								onChange={(e) => setWidth(Math.max(1, Math.min(8000, Number(e.target.value) || 1)))}
							/>

							<ToolField
								label="Height (px)"
								htmlFor="jelly-crop-height"
								type="number"
								min={1}
								max={8000}
								value={height}
								onChange={(e) => setHeight(Math.max(1, Math.min(8000, Number(e.target.value) || 1)))}
							/>

							<div className="flex items-end gap-2">
								<Button
									type="button"
									variant="outline"
									onClick={() => setRotation((r) => (r + 90) % 360)}
									aria-label={`Rotate 90 degrees (current ${rotation} degrees)`}
									title="Rotate 90 degrees"
									className="flex-1 rounded-xl"
								>
									<RotateCw className="h-4 w-4" />
									<span>{rotation}°</span>
								</Button>
								<Button
									type="button"
									size="icon"
									variant={flipH ? "default" : "outline"}
									onClick={() => setFlipH((v) => !v)}
									aria-label="Flip horizontally"
									aria-pressed={flipH}
									title="Flip horizontally"
									className="rounded-xl"
								>
									<FlipHorizontal className="h-4 w-4" />
								</Button>
								<Button
									type="button"
									size="icon"
									variant={flipV ? "default" : "outline"}
									onClick={() => setFlipV((v) => !v)}
									aria-label="Flip vertically"
									aria-pressed={flipV}
									title="Flip vertically"
									className="rounded-xl"
								>
									<FlipVertical className="h-4 w-4" />
								</Button>
							</div>
						</div>

						<ToolPreviewFrame className="sopkit-checker flex flex-col items-center gap-4">
							<canvas
								ref={canvasRef}
								className="max-h-[420px] max-w-full rounded-lg border border-border bg-white object-contain"
							/>
							<Button type="button" size="lg" onClick={handleExport} className="rounded-xl">
								<Download className="h-4 w-4" />
								<span>Download PNG</span>
							</Button>
						</ToolPreviewFrame>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
