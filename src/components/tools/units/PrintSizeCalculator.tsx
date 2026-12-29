"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyValueButton } from "./CopyValueButton";
import { Readout } from "./Readout";
import { SelectField } from "./SelectField";
import { parseNumber } from "@/lib/units/number-text";
import { PER_INCH, PRINT_SIZES, pixelsNeeded, printDensity, printSizeInches, sharpFromCm, type PrintUnit, type Size } from "@/lib/units/print-dimensions";
import { toNumber } from "@/lib/units/rational";

type Mode = "print" | "pixels" | "dpi";

const MODES: { value: Mode; label: string }[] = [
	{ value: "print", label: "Print size" },
	{ value: "pixels", label: "Pixels" },
	{ value: "dpi", label: "DPI" },
];
const DPI_STEPS = [300, 240, 200, 150, 100, 72];
const UNIT_OPTIONS = [
	{ value: "in", label: "Inches" },
	{ value: "cm", label: "Centimeters" },
	{ value: "mm", label: "Millimeters" },
];
const PAPER_OPTIONS = [{ value: "custom", label: "Custom" }, ...PRINT_SIZES.map((size) => ({ value: size.id, label: size.label }))];

function positive(raw: string, max: number): number | null {
	const parsed = parseNumber(raw);
	if (!parsed.ok) return null;
	const value = toNumber(parsed.value);
	return value > 0 && value <= max ? value : null;
}

/** At most `digits` decimals, without trailing zeros. */
const short = (value: number, digits = 2) => value.toLocaleString("en-US", { maximumFractionDigits: digits });
const inches = (size: Size) => `${short(size.width)} × ${short(size.height)} in`;
const metric = (size: Size, unit: "cm" | "mm") => `${short(size.width * PER_INCH[unit], unit === "cm" ? 1 : 0)} × ${short(size.height * PER_INCH[unit], unit === "cm" ? 1 : 0)} ${unit}`;

export default function PrintSizeCalculator() {
	const [mode, setMode] = useState<Mode>("print");
	const [pxWidth, setPxWidth] = useState("3000");
	const [pxHeight, setPxHeight] = useState("2000");
	const [dpi, setDpi] = useState("300");
	const [paper, setPaper] = useState("a4");
	const [paperWidth, setPaperWidth] = useState("210");
	const [paperHeight, setPaperHeight] = useState("297");
	const [unit, setUnit] = useState<PrintUnit>("mm");

	const pw = positive(pxWidth, 1_000_000);
	const ph = positive(pxHeight, 1_000_000);
	const density = positive(dpi, 10_000);
	const w = positive(paperWidth, 100_000);
	const h = positive(paperHeight, 100_000);
	const pixels = pw && ph ? { width: pw, height: ph } : null;
	const print = w && h ? { width: w, height: h } : null;

	const choosePaper = (id: string) => {
		setPaper(id);
		const size = PRINT_SIZES.find((entry) => entry.id === id);
		if (!size) return;
		setPaperWidth(String(size.width));
		setPaperHeight(String(size.height));
		setUnit(size.unit);
	};
	const onPaperSide = (set: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
		set(e.target.value);
		setPaper("custom");
	};

	const size = pixels && density ? printSizeInches(pixels, density) : null;
	const needed = print && density ? pixelsNeeded(print, unit, density) : null;
	const real = pixels && print ? printDensity(pixels, print, unit) : null;

	const headline = mode === "print" ? (size ? inches(size) : null) : mode === "pixels" ? (needed ? `${short(needed.width)} × ${short(needed.height)} px` : null) : real ? `${short(real.fill, 0)} DPI` : null;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Printer className="h-4 w-4" aria-hidden="true" />} title="What do you want to find?" />
						<ToolModeTabs ariaLabel="What to find" tabs={MODES} value={mode} onChange={(next) => setMode(next as Mode)} />

						{mode !== "pixels" && (
							<div className="grid grid-cols-2 gap-4">
								<ToolField label="Image width (px)" type="text" inputMode="numeric" autoComplete="off" value={pxWidth} onChange={(e) => setPxWidth(e.target.value)} error={pw ? undefined : "Enter the width in pixels."} />
								<ToolField label="Image height (px)" type="text" inputMode="numeric" autoComplete="off" value={pxHeight} onChange={(e) => setPxHeight(e.target.value)} error={ph ? undefined : "Enter the height in pixels."} />
							</div>
						)}

						{mode !== "print" && (
							<>
								<SelectField id="paper-size" label="Print size" value={paper} options={PAPER_OPTIONS} onChange={choosePaper} />
								<div className="grid grid-cols-2 gap-4">
									<ToolField label="Print width" type="text" inputMode="decimal" autoComplete="off" value={paperWidth} onChange={onPaperSide(setPaperWidth)} error={w ? undefined : "Enter the printed width."} />
									<ToolField label="Print height" type="text" inputMode="decimal" autoComplete="off" value={paperHeight} onChange={onPaperSide(setPaperHeight)} error={h ? undefined : "Enter the printed height."} />
								</div>
								<SelectField
									id="print-unit"
									label="Print unit"
									value={unit}
									options={UNIT_OPTIONS}
									onChange={(next) => {
										setUnit(next as PrintUnit);
										setPaper("custom");
									}}
								/>
							</>
						)}

						{mode !== "dpi" && (
							<ToolField label="DPI" type="text" inputMode="decimal" autoComplete="off" value={dpi} onChange={(e) => setDpi(e.target.value)} hint="Pixels per printed inch. 300 is the usual request for photos." error={density ? undefined : "Enter a DPI from 1 to 10,000."} />
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Result" />
						<div aria-live="polite" className="space-y-4">
							{headline ? <p className="break-words font-mono text-2xl font-bold text-(--color-text-primary) sm:text-3xl">{headline}</p> : <p className="text-sm text-(--color-text-secondary)">Correct the marked field to see a result.</p>}
							{mode === "print" && size && density && (
								<Readout
									rows={[
										{ label: "Centimeters", value: metric(size, "cm") },
										{ label: "Millimeters", value: metric(size, "mm") },
										{ label: "Looks sharp from", value: `${short(sharpFromCm(density), 0)} cm`, note: "And farther away, for 20/20 vision" },
									]}
								/>
							)}
							{mode === "pixels" && needed && (
								<Readout
									rows={[
										{ label: "Megapixels", value: `${short((needed.width * needed.height) / 1e6, 1)} MP` },
										{ label: "At 150 DPI", value: print ? `${short(pixelsNeeded(print, unit, 150).width)} × ${short(pixelsNeeded(print, unit, 150).height)} px` : "" },
									]}
								/>
							)}
							{mode === "dpi" && real && (
								<>
									<Readout
										rows={[
											...(real.sameShape
												? []
												: [
														{ label: "Fill the paper", value: `${short(real.fill, 0)} DPI`, note: "Edges are cut off" },
														{ label: "Show the whole picture", value: `${short(real.fit, 0)} DPI`, note: "Leaves borders" },
													]),
											{ label: "Looks sharp from", value: `${short(sharpFromCm(real.fill), 0)} cm`, note: "And farther away, for 20/20 vision" },
										]}
									/>
									{real.turned && <p className="text-sm text-(--color-text-secondary)">The paper is turned to match the picture.</p>}
									{real.fill < 150 && <p className="text-sm text-(--color-text-primary)">Below 150 DPI pixels can show in a print held in the hand. A smaller print or a larger picture fixes it.</p>}
								</>
							)}
						</div>
						<CopyValueButton value={headline ? headline.replace(/,/g, "") : ""} label="Copy result" />
					</ToolPanel>
					{mode === "print" && pixels && (
						<ToolPanel>
							<ToolSectionTitle title="The same picture at other densities" />
							<Readout
								rows={DPI_STEPS.map((step) => {
									const at = printSizeInches(pixels, step);
									return { label: `${step} DPI`, value: inches(at), note: metric(at, "cm") };
								})}
							/>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
