"use client";

import { useState } from "react";
import { RotateCcw, SquareRoundCorner } from "lucide-react";
import {
	DS,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { CssOutput } from "@/components/tools/developer/CssOutput";
import { NumberBox } from "@/components/tools/developer/NumberBox";
import { Button } from "@/components/ui/button";
import {
	borderRadiusValue,
	CORNER_NAMES,
	overlapFactor,
	radiusPixels,
	RADIUS_PRESETS,
	tailwindRadius,
	type Corners,
	type RadiusUnit,
} from "@/lib/css/border-radius";

type Mode = "all" | "corners" | "ellipse";

const MODES = [
	{ value: "all", label: "All corners" },
	{ value: "corners", label: "Each corner" },
	{ value: "ellipse", label: "Elliptical" },
];
const UNITS: RadiusUnit[] = ["px", "%", "rem"];
const LIMITS: Record<RadiusUnit, { max: number; step: number; start: number }> = {
	px: { max: 200, step: 1, start: 16 },
	"%": { max: 100, step: 1, start: 25 },
	rem: { max: 12, step: 0.125, start: 1 },
};
const SELECT =
	"h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent) sm:text-sm";

const same = (value: number): Corners => [0, 1, 2, 3].map(() => ({ h: value, v: value })) as Corners;

const toNumber = (text: string) => {
	const value = Number.parseFloat(text);
	return Number.isFinite(value) ? Math.min(9999, Math.max(0, value)) : 0;
};

interface RadiusInputProps {
	id: string;
	label: string;
	value: number;
	unit: RadiusUnit;
	onChange: (value: number) => void;
}

/** Slider for feel, number box for exact values and anything beyond the slider's end. */
function RadiusInput({ id, label, value, unit, onChange }: RadiusInputProps) {
	const { max, step } = LIMITS[unit];
	return (
		<div className="grid grid-cols-[minmax(0,1fr)_6rem] items-end gap-3">
			<div className="space-y-2 pb-3">
				<label htmlFor={`${id}-range`} className="block text-sm font-medium text-(--color-text-primary)">
					{label} ({unit})
				</label>
				<input
					id={`${id}-range`}
					type="range"
					min={0}
					max={max}
					step={step}
					value={Math.min(max, value)}
					onChange={(event) => onChange(toNumber(event.target.value))}
					className="w-full accent-(--color-accent)"
				/>
			</div>
			<NumberBox max={9999} step={step} value={value} aria-label={`${label} in ${unit}`} onValue={onChange} />
		</div>
	);
}

export default function CssBorderRadiusTool() {
	const [mode, setMode] = useState<Mode>("all");
	const [corners, setCorners] = useState<Corners>(same(16));
	const [unit, setUnit] = useState<RadiusUnit>("px");
	const [width, setWidth] = useState("240");
	const [height, setHeight] = useState("160");
	const [prefixes, setPrefixes] = useState(false);

	const boxWidth = Math.min(1200, Math.max(1, toNumber(width) || 240));
	const boxHeight = Math.min(1200, Math.max(1, toNumber(height) || 160));
	const value = borderRadiusValue(corners, unit);
	const factor = overlapFactor(corners, unit, boxWidth, boxHeight);
	const largest = Number(
		(factor * Math.max(...corners.flatMap(({ h, v }) => [radiusPixels(h, unit, boxWidth), radiusPixels(v, unit, boxHeight)]))).toFixed(1),
	);
	const css = [
		...(prefixes ? [`-webkit-border-radius: ${value};`, `-moz-border-radius: ${value};`] : []),
		`border-radius: ${value};`,
	].join("\n");
	// Old engines only ever understood one length per corner in the prefixed form.
	const prefixNote = prefixes && value.includes("/");

	const setCorner = (index: number, change: Partial<Corners[number]>) =>
		setCorners((current) => current.map((corner, at) => (at === index ? { ...corner, ...change } : corner)) as Corners);

	const changeMode = (next: string) => {
		setMode(next as Mode);
		// Leaving a finer mode drops what the coarser one cannot show, so the preview always matches the controls.
		if (next === "all") setCorners((current) => same(current[0].h));
		if (next === "corners") setCorners((current) => current.map(({ h }) => ({ h, v: h })) as Corners);
	};

	const changeUnit = (next: RadiusUnit) => {
		setUnit(next);
		setCorners((current) => {
			const convert = (amount: number, side: number) => {
				const pixels = unit === "%" ? (amount / 100) * side : unit === "rem" ? amount * 16 : amount;
				const result = next === "%" ? (pixels / side) * 100 : next === "rem" ? pixels / 16 : pixels;
				return Math.min(9999, Number(result.toFixed(next === "rem" ? 3 : 0)));
			};
			return current.map(({ h, v }) => {
				const converted = convert(h, boxWidth);
				return { h: converted, v: mode === "ellipse" ? convert(v, boxHeight) : converted };
			}) as Corners;
		});
	};

	const reset = () => {
		setMode("all");
		setUnit("px");
		setCorners(same(16));
		setWidth("240");
		setHeight("160");
		setPrefixes(false);
	};

	const applyPreset = (preset: (typeof RADIUS_PRESETS)[number]) => {
		const circular = preset.corners.every(({ h, v }) => h === v);
		const equal = preset.corners.every(({ h, v }) => h === preset.corners[0].h && v === preset.corners[0].v);
		setMode(!circular ? "ellipse" : equal ? "all" : "corners");
		setCorners(preset.corners);
		setUnit(preset.unit);
		setWidth(String(preset.width));
		setHeight(String(preset.height));
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<SquareRoundCorner aria-hidden="true" className="h-4 w-4" />} title="Corners" />
						<ToolModeTabs tabs={MODES} value={mode} onChange={changeMode} ariaLabel="How to set the corners" />
						<ToolField label="Unit" htmlFor="radius-unit">
							<select id="radius-unit" value={unit} onChange={(event) => changeUnit(event.target.value as RadiusUnit)} className={SELECT}>
								{UNITS.map((option) => (
									<option key={option} value={option}>
										{option === "%" ? "% of the box" : option}
									</option>
								))}
							</select>
						</ToolField>
						{mode === "all" && (
							<RadiusInput id="radius-all" label="Radius" unit={unit} value={corners[0].h} onChange={(next) => setCorners(same(next))} />
						)}
						{mode === "corners" &&
							CORNER_NAMES.map((name, index) => (
								<RadiusInput key={name} id={`radius-${index}`} label={name} unit={unit} value={corners[index].h} onChange={(next) => setCorner(index, { h: next, v: next })} />
							))}
						{mode === "ellipse" &&
							CORNER_NAMES.map((name, index) => (
								<fieldset key={name} className="space-y-1">
									<legend className="text-sm font-semibold text-(--color-text-primary)">{name}</legend>
									<RadiusInput id={`radius-${index}-h`} label="Horizontal" unit={unit} value={corners[index].h} onChange={(next) => setCorner(index, { h: next })} />
									<RadiusInput id={`radius-${index}-v`} label="Vertical" unit={unit} value={corners[index].v} onChange={(next) => setCorner(index, { v: next })} />
								</fieldset>
							))}
						<Button type="button" variant="outline" onClick={reset}>
							<RotateCcw aria-hidden="true" className="h-4 w-4" />
							Reset
						</Button>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Start from a shape" />
						<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
							{RADIUS_PRESETS.map((preset) => (
								<button
									key={preset.name}
									type="button"
									onClick={() => applyPreset(preset)}
									className="flex min-h-11 flex-col items-center gap-2 rounded-(--radius-container) border border-(--color-border) p-3 text-sm text-(--color-text-primary) hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent)"
								>
									<span aria-hidden="true" className="flex h-12 items-center">
										<span
											className="block border-2 border-(--color-accent) bg-(--color-background-muted)"
											style={{
												width: preset.width / 5,
												height: preset.height / 5,
												borderRadius: preset.unit === "px" ? borderRadiusValue(preset.corners.map(({ h, v }) => ({ h: h / 3, v: v / 3 })) as Corners, "px") : borderRadiusValue(preset.corners, "%"),
											}}
										/>
									</span>
									{preset.name}
								</button>
							))}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Preview" />
						<ToolPreviewFrame className="flex min-h-56 items-center justify-center">
							<div
								role="img"
								aria-label={`Box ${boxWidth} by ${boxHeight} pixels with border-radius ${value}`}
								className="max-w-full border-2 border-(--color-accent) bg-(--color-background-card)"
								style={{ boxSizing: "border-box", width: boxWidth, aspectRatio: `${boxWidth} / ${boxHeight}`, borderRadius: value }}
							/>
						</ToolPreviewFrame>
						<div className="grid grid-cols-2 gap-3">
							<ToolField label="Box width (px)" type="number" min="1" max="1200" inputMode="numeric" value={width} onChange={(event) => setWidth(event.target.value)} />
							<ToolField label="Box height (px)" type="number" min="1" max="1200" inputMode="numeric" value={height} onChange={(event) => setHeight(event.target.value)} />
						</div>
						<p aria-live="polite" className="text-sm text-(--color-text-secondary)">
							{factor < 0.9995
								? `On a ${boxWidth} × ${boxHeight} px box these corners would overlap, so browsers shrink them all by the same factor, to ${Number((factor * 100).toFixed(1))}%. The largest one becomes ${largest} px.`
								: `All radii fit on a ${boxWidth} × ${boxHeight} px box, so browsers draw them as written.`}
						</p>
					</ToolPanel>
					<ToolPanel>
						<CssOutput label="CSS" code={css} />
						<label className="flex min-h-11 items-center gap-2 text-sm text-(--color-text-primary)">
							<input type="checkbox" checked={prefixes} onChange={(event) => setPrefixes(event.target.checked)} className="h-4 w-4 accent-(--color-accent)" />
							Add -webkit- and -moz- lines (Firefox 3.6, Safari 4 and older)
						</label>
						{prefixNote && <p className="text-sm text-(--color-text-secondary)">Those old browsers read the elliptical form differently or not at all.</p>}
						<CssOutput label="Tailwind class" code={tailwindRadius(value)} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
