"use client";

import { useMemo, useState } from "react";
import { Proportions, Scaling } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyValueButton } from "./CopyValueButton";
import { Readout } from "./Readout";
import { COMMON_RATIOS, describeRatio, matchingSide } from "@/lib/units/aspect-ratio";
import { formatNumber, parseNumber } from "@/lib/units/number-text";
import { cmp, rat, toNumber, type Rational } from "@/lib/units/rational";

const LIMIT = rat(10_000_000);

/** A length above zero that is not absurdly large, or null. */
function side(raw: string): Rational | null {
	const parsed = parseNumber(raw);
	return parsed.ok && parsed.value.n > 0n && cmp(parsed.value, LIMIT) <= 0 ? parsed.value : null;
}

const SIDE_ERROR = "Enter a number above 0.";

export default function AspectRatioCalculator() {
	const [width, setWidth] = useState("1920");
	const [height, setHeight] = useState("1080");
	const [target, setTarget] = useState<{ axis: "width" | "height"; raw: string }>({ axis: "width", raw: "1280" });

	const w = side(width);
	const h = side(height);
	const known = side(target.raw);
	const info = useMemo(() => {
		const a = side(width);
		const b = side(height);
		return a && b ? describeRatio(a, b) : null;
	}, [width, height]);
	const result = w && h && known ? matchingSide(w, h, known, target.axis) : null;
	const exact = result ? formatNumber(result.exact) : null;
	const isWhole = result?.exact.d === 1n;

	const newWidth = target.axis === "width" ? target.raw : (exact?.plain ?? "");
	const newHeight = target.axis === "height" ? target.raw : (exact?.plain ?? "");
	const rounded = result && known ? (target.axis === "width" ? `${formatNumber(known).plain} × ${result.whole}` : `${result.whole} × ${formatNumber(known).plain}`) : "";

	// The preview keeps its shape inside a fixed box, however extreme the ratio is.
	const ratio = w && h ? toNumber(w) / toNumber(h) : 1;
	const box = ratio >= 1 ? { width: "100%", height: `${Math.max(2, 100 / ratio)}%` } : { width: `${Math.max(2, 100 * ratio)}%`, height: "100%" };

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Proportions className="h-4 w-4" aria-hidden="true" />} title="Original shape" subtitle="Pixels, centimeters, or just the ratio: 16 and 9." />
						<div className="grid grid-cols-2 gap-4">
							<ToolField label="Width" type="text" inputMode="decimal" autoComplete="off" value={width} onChange={(e) => setWidth(e.target.value)} error={w ? undefined : SIDE_ERROR} />
							<ToolField label="Height" type="text" inputMode="decimal" autoComplete="off" value={height} onChange={(e) => setHeight(e.target.value)} error={h ? undefined : SIDE_ERROR} />
						</div>
						<div className="space-y-2">
							<p id="ratio-presets" className="text-sm text-(--color-text-secondary)">Or start from a common ratio</p>
							<div role="group" aria-labelledby="ratio-presets" className="flex flex-wrap gap-2">
								{COMMON_RATIOS.map((common) => (
									<Button
										key={common.name}
										type="button"
										size="sm"
										variant="outline"
										className="min-h-10 rounded-full"
										aria-pressed={width === String(common.w) && height === String(common.h)}
										onClick={() => {
											setWidth(String(common.w));
											setHeight(String(common.h));
										}}
									>
										{common.name}
									</Button>
								))}
							</div>
						</div>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle icon={<Scaling className="h-4 w-4" aria-hidden="true" />} title="Same shape, new size" subtitle="Type either side. The other one follows." />
						<div className="grid grid-cols-2 gap-4">
							<ToolField
								label="New width"
								type="text"
								inputMode="decimal"
								autoComplete="off"
								value={newWidth}
								onChange={(e) => setTarget({ axis: "width", raw: e.target.value })}
								error={target.axis === "width" && !known ? SIDE_ERROR : undefined}
							/>
							<ToolField
								label="New height"
								type="text"
								inputMode="decimal"
								autoComplete="off"
								value={newHeight}
								onChange={(e) => setTarget({ axis: "height", raw: e.target.value })}
								error={target.axis === "height" && !known ? SIDE_ERROR : undefined}
							/>
						</div>
						{result && (
							<div className="space-y-3" aria-live="polite">
								<p className="break-words font-mono text-2xl font-bold text-(--color-text-primary)">{rounded}</p>
								{!isWhole && (
									<p className="text-sm text-(--color-text-secondary)">
										The exact {target.axis === "width" ? "height" : "width"} is {exact?.text}. Whole pixels need {String(result.whole)}, so the shape changes by less than one pixel.
									</p>
								)}
								{result.even !== result.whole && (
									<p className="text-sm text-(--color-text-secondary)">For video, use {String(result.even)}: common formats need even sides.</p>
								)}
							</div>
						)}
						<CopyValueButton value={rounded} label="Copy size" />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Aspect ratio" />
						{info ? (
							<div aria-live="polite" className="space-y-4">
								<p className="break-words font-mono text-3xl font-bold text-(--color-text-primary)">{info.reduced}</p>
								<Readout
									rows={[
										{ label: "Width ÷ height", value: `${Number(info.decimal.toPrecision(6))}:1` },
										{
											label: "Everyday ratio",
											value: info.near ? (info.near.percentOff === 0 ? info.near.name : `close to ${info.near.name}`) : "none within 3%",
											note: info.near && info.near.percentOff > 0 ? `Off by ${Number(info.near.percentOff.toPrecision(2))}%` : undefined,
										},
										{ label: "Orientation", value: info.decimal > 1 ? "Landscape" : info.decimal < 1 ? "Portrait" : "Square" },
									]}
								/>
								<div className="mx-auto flex aspect-square w-full max-w-40 items-center justify-center" aria-hidden="true">
									<div className="rounded-(--radius-element) border-2 border-(--color-border-emphasized) bg-(--color-background-muted)" style={box} />
								</div>
							</div>
						) : (
							<p className="text-sm text-(--color-text-secondary)">Enter a width and a height to see the ratio.</p>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				<ToolSectionTitle title="Where each ratio is used" />
				<Readout rows={COMMON_RATIOS.map((common) => ({ label: common.use, value: common.name }))} />
			</ToolPanel>
		</ToolShell>
	);
}
