"use client";

import { useState } from "react";
import { Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyValueButton } from "./CopyValueButton";
import { Readout } from "./Readout";
import { SelectField } from "./SelectField";
import { describeRatio } from "@/lib/units/aspect-ratio";
import { blendDistanceInches, displayMetrics, standardName } from "@/lib/units/display-metrics";
import { parseNumber } from "@/lib/units/number-text";
import { rat, toNumber } from "@/lib/units/rational";

const SCREENS = [
	{ label: "24\" Full HD", width: 1920, height: 1080, diagonal: "24" },
	{ label: "27\" QHD", width: 2560, height: 1440, diagonal: "27" },
	{ label: "27\" 4K", width: 3840, height: 2160, diagonal: "27" },
	{ label: "34\" ultrawide", width: 3440, height: 1440, diagonal: "34" },
	{ label: "55\" 4K TV", width: 3840, height: 2160, diagonal: "55" },
	{ label: "6.1\" phone", width: 1179, height: 2556, diagonal: "6.1" },
];

/** A whole pixel count from 1 to a million, or null. */
function pixels(raw: string): number | null {
	const parsed = parseNumber(raw);
	if (!parsed.ok || parsed.value.d !== 1n || parsed.value.n < 1n || parsed.value.n > 1_000_000n) return null;
	return Number(parsed.value.n);
}

const fixed = (value: number, digits: number) => value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const PIXEL_ERROR = "Enter a whole number from 1 to 1,000,000.";

export default function ResolutionCalculator() {
	const [width, setWidth] = useState("3840");
	const [height, setHeight] = useState("2160");
	const [diagonal, setDiagonal] = useState("27");
	const [unit, setUnit] = useState("in");

	const w = pixels(width);
	const h = pixels(height);
	const size = parseNumber(diagonal);
	const diagonalInches = size.ok && size.value.n > 0n ? toNumber(size.value) / (unit === "cm" ? 2.54 : 1) : null;
	const sizeOk = diagonalInches !== null && diagonalInches >= 0.1 && diagonalInches <= 10_000;
	const ratio = w && h ? describeRatio(rat(w), rat(h)) : null;
	const metrics = w && h && sizeOk ? displayMetrics(w, h, diagonalInches) : null;
	const name = w && h ? standardName(w, h) : null;
	const megapixels = w && h ? (w * h) / 1e6 : null;
	const distance = metrics ? blendDistanceInches(metrics.ppi) : null;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Monitor className="h-4 w-4" aria-hidden="true" />} title="Screen or image" />
						<div className="grid grid-cols-2 gap-4">
							<ToolField label="Width (pixels)" type="text" inputMode="numeric" autoComplete="off" value={width} onChange={(e) => setWidth(e.target.value)} error={w ? undefined : PIXEL_ERROR} />
							<ToolField label="Height (pixels)" type="text" inputMode="numeric" autoComplete="off" value={height} onChange={(e) => setHeight(e.target.value)} error={h ? undefined : PIXEL_ERROR} />
							<ToolField
								label="Diagonal"
								type="text"
								inputMode="decimal"
								autoComplete="off"
								value={diagonal}
								onChange={(e) => setDiagonal(e.target.value)}
								error={sizeOk ? undefined : "Enter the diagonal of the screen."}
							/>
							<SelectField
								id="diagonal-unit"
								label="Diagonal unit"
								value={unit}
								options={[
									{ value: "in", label: "Inches" },
									{ value: "cm", label: "Centimeters" },
								]}
								onChange={setUnit}
							/>
						</div>
						<div className="space-y-2">
							<p id="screen-presets" className="text-sm text-(--color-text-secondary)">Or start from a typical screen</p>
							<div role="group" aria-labelledby="screen-presets" className="flex flex-wrap gap-2">
								{SCREENS.map((screen) => (
									<Button
										key={screen.label}
										type="button"
										size="sm"
										variant="outline"
										className="min-h-10 rounded-full"
										onClick={() => {
											setWidth(String(screen.width));
											setHeight(String(screen.height));
											setDiagonal(screen.diagonal);
											setUnit("in");
										}}
									>
										{screen.label}
									</Button>
								))}
							</div>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Pixel density" />
						<div aria-live="polite" className="space-y-4">
							{metrics && distance !== null ? (
								<p className="font-mono text-3xl font-bold text-(--color-text-primary)">{fixed(metrics.ppi, 1)} PPI</p>
							) : (
								<p className="text-sm text-(--color-text-secondary)">Fill in both pixel sizes and the diagonal to get the density.</p>
							)}
							{ratio && megapixels !== null && (
								<Readout
									rows={[
										{ label: "Megapixels", value: `${fixed(megapixels, megapixels < 0.1 ? 4 : 2)} MP` },
										...(name ? [{ label: "Usual name", value: name }] : []),
										{
											label: "Aspect ratio",
											value: ratio.reduced,
											note: ratio.near && ratio.near.percentOff > 0 ? `Close to ${ratio.near.name}` : undefined,
										},
										...(metrics && distance !== null
											? [
													{ label: "Dot pitch", value: `${fixed(metrics.pitchMm, 3)} mm` },
													{
														label: "Screen area",
														value: `${fixed(metrics.widthInches * 2.54, 1)} × ${fixed(metrics.heightInches * 2.54, 1)} cm`,
														note: `${fixed(metrics.widthInches, 1)} × ${fixed(metrics.heightInches, 1)} in`,
													},
													{
														label: "Pixels blend from",
														value: `${fixed(distance * 2.54, 0)} cm`,
														note: `${fixed(distance, 0)} in, for 20/20 vision`,
													},
												]
											: []),
									]}
								/>
							)}
						</div>
						<CopyValueButton value={metrics ? fixed(metrics.ppi, 2).replace(/,/g, "") : ""} label="Copy PPI" />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
