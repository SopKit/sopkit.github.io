"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Download, RefreshCw, Undo2 } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CheckRow, ChoiceRow, TextRow } from "@/components/tools/generators/writer-kit";
import { Button } from "@/components/ui/button";
import { fontFamily, guessWidth, initials, layoutLogo, LOGO_FONTS, LOGO_LAYOUTS, logoIdeas, NAME_SIZE, styledName, TAG_SIZE, type LogoCase, type LogoDesign, type LogoMark, type LogoShape } from "@/lib/image/logo-layout";
import { contrast, hexRgb } from "@/lib/utilities/qr-make";
import { ICON_THEMES, LOGO_ICONS } from "./logo-icons";

const START: LogoDesign = {
	name: "Northfield",
	tagline: "Garden and pottery",
	icon: "leaf",
	mark: "icon",
	layout: "left",
	shape: "fit",
	font: "serif",
	isBold: true,
	letterCase: "typed",
	spacing: 0,
	textColor: "#14532d",
	markColor: "#15803d",
	background: "#ffffff",
	isTransparent: false,
};

const SPACING = [
	{ value: "-3", label: "Tight" },
	{ value: "0", label: "Normal" },
	{ value: "6", label: "Loose" },
	{ value: "12", label: "Wide" },
	{ value: "25", label: "Very wide" },
];
const CASES: { value: LogoCase; label: string }[] = [
	{ value: "typed", label: "As typed" },
	{ value: "upper", label: "CAPITALS" },
	{ value: "lower", label: "small letters" },
];
const PNG_WIDTHS = ["512", "1000", "2000", "4000"].map((value) => ({ value, label: `${value} px wide` }));

const contrastOf = (a: string, b: string) => {
	const first = hexRgb(a);
	const second = hexRgb(b);
	return first && second ? contrast(first, second) : 21;
};

/** Text widths as the browser draws them; a rough guess until the page has loaded. */
function useWidths(design: LogoDesign) {
	const name = styledName(design);
	const tagline = design.tagline.trim();
	const [isReady, setIsReady] = useState(false);
	useEffect(() => setIsReady(true), []);
	return useMemo(() => {
		const ctx = isReady ? document.createElement("canvas").getContext("2d") : null;
		const measure = (text: string, size: number, weight: string) => {
			if (!ctx) return guessWidth(text, size, design.spacing);
			ctx.font = `${weight} ${size}px ${fontFamily(design.font)}`;
			return ctx.measureText(text).width + ([...text].length - 1) * size * (design.spacing / 100);
		};
		return { name, tagline, nameWidth: measure(name, NAME_SIZE, design.isBold ? "bold" : "normal"), tagWidth: tagline ? measure(tagline, TAG_SIZE, "normal") : 0 };
	}, [isReady, name, tagline, design.font, design.isBold, design.spacing]);
}

function LogoSvg({ design, svgRef, className }: { design: LogoDesign; svgRef?: React.Ref<SVGSVGElement>; className?: string }) {
	const { name, tagline, nameWidth, tagWidth } = useWidths(design);
	const box = layoutLogo(design, nameWidth, tagWidth);
	const { Icon } = LOGO_ICONS[design.icon] ?? LOGO_ICONS.star;
	const family = fontFamily(design.font);
	const letters = initials(design.name);
	return (
		<svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${box.width} ${box.height}`} width={box.width} height={box.height} role="img" aria-label={`Logo: ${name}`} className={className}>
			{!design.isTransparent && <rect width={box.width} height={box.height} fill={design.background} />}
			{box.mark && design.mark === "icon" && <Icon x={box.mark.x} y={box.mark.y} width={box.mark.size} height={box.mark.size} color={design.markColor} strokeWidth={1.75} />}
			{box.mark && design.mark === "initials" && (
				<g>
					<circle cx={box.mark.x + box.mark.size / 2} cy={box.mark.y + box.mark.size / 2} r={box.mark.size / 2 - 3} fill="none" stroke={design.markColor} strokeWidth={6} />
					<text x={box.mark.x + box.mark.size / 2} y={box.mark.y + box.mark.size * 0.5} dy="0.35em" textAnchor="middle" fontFamily={family} fontWeight="bold" fontSize={box.mark.size * (letters.length > 1 ? 0.42 : 0.54)} fill={design.markColor}>
						{letters}
					</text>
				</g>
			)}
			{box.name && (
				<text x={box.name.x} y={box.name.y} textAnchor={box.anchor} fontFamily={family} fontWeight={design.isBold ? "bold" : "normal"} fontSize={NAME_SIZE} letterSpacing={(NAME_SIZE * design.spacing) / 100} fill={design.textColor}>
					{name}
				</text>
			)}
			{box.tagline && (
				<text x={box.tagline.x} y={box.tagline.y} textAnchor={box.anchor} fontFamily={family} fontSize={TAG_SIZE} letterSpacing={(TAG_SIZE * design.spacing) / 100} fill={design.textColor}>
					{tagline}
				</text>
			)}
		</svg>
	);
}

function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
	const id = useId();
	return (
		<ToolField label={label} fieldId={id}>
			<input id={id} type="color" value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-full cursor-pointer rounded-xl border border-(--color-border) bg-(--color-background-card) p-1" />
		</ToolField>
	);
}

export default function LogoGeneratorTool() {
	const [design, setDesign] = useState<LogoDesign>(START);
	const [theme, setTheme] = useState("nature");
	const [set, setSet] = useState(0);
	const [previous, setPrevious] = useState<LogoDesign | null>(null);
	const [pngWidth, setPngWidth] = useState("2000");
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	const svgRef = useRef<SVGSVGElement>(null);
	const change = (part: Partial<LogoDesign>) => {
		setDesign((current) => ({ ...current, ...part }));
		setStatus("");
	};
	const icons = ICON_THEMES.find((t) => t.value === theme)?.icons ?? ICON_THEMES[0].icons;
	const ideas = useMemo(() => logoIdeas(design, icons, set), [design, icons, set]);
	const fileName = design.name.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "logo";
	const textContrast = design.layout === "mark" || design.isTransparent ? 21 : contrastOf(design.textColor, design.background);
	const markContrast = design.layout === "text" || design.isTransparent ? 21 : contrastOf(design.markColor, design.background);

	const save = (blob: Blob, extension: string) => {
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `${fileName}.${extension}`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	};
	const svgFile = () => {
		const copy = svgRef.current?.cloneNode(true) as SVGSVGElement;
		for (const node of [copy, ...copy.querySelectorAll("[class]")]) node.removeAttribute("class");
		return new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" });
	};

	const savePng = async () => {
		setError("");
		const url = URL.createObjectURL(svgFile());
		try {
			const image = new Image();
			image.src = url;
			await image.decode();
			const canvas = document.createElement("canvas");
			canvas.width = Number(pngWidth);
			canvas.height = Math.round((canvas.width * image.naturalHeight) / image.naturalWidth);
			canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
			const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
			if (!blob) throw new Error("no blob");
			save(blob, "png");
			setStatus(`Saved ${fileName}.png, ${canvas.width} by ${canvas.height} pixels.`);
		} catch {
			setError("The PNG could not be made in this browser. Try a smaller width or save the SVG.");
		} finally {
			URL.revokeObjectURL(url);
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="flex items-center justify-center overflow-hidden rounded-xl border border-(--color-border) bg-[repeating-conic-gradient(#e5e5e5_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
					<LogoSvg design={design} svgRef={svgRef} className="h-auto max-h-80 w-full" />
				</div>
				{(textContrast < 3 || markContrast < 3) && (
					<p role="status" className="text-sm text-(--color-text-primary)">
						The {textContrast < 3 ? "text" : "mark"} is hard to see on this background: contrast {Math.min(textContrast, markContrast).toFixed(1)} to 1. Aim for 3 to 1 or more.
					</p>
				)}
				<div className="flex flex-wrap items-end gap-3">
					<ChoiceRow label="PNG size" value={pngWidth} onChange={setPngWidth} options={PNG_WIDTHS} />
					<Button type="button" onClick={() => void savePng()}>
						<Download className="h-4 w-4" aria-hidden="true" />
						Save PNG
					</Button>
					<Button
						type="button"
						variant="outline"
						onClick={() => {
							save(svgFile(), "svg");
							setStatus(`Saved ${fileName}.svg.`);
						}}
					>
						<Download className="h-4 w-4" aria-hidden="true" />
						Save SVG
					</Button>
					{previous && (
						<Button
							type="button"
							variant="ghost"
							onClick={() => {
								setDesign(previous);
								setPrevious(null);
							}}
						>
							<Undo2 className="h-4 w-4" aria-hidden="true" />
							Back to my last design
						</Button>
					)}
				</div>
				<p role="status" className="text-sm text-(--color-text-primary) empty:hidden">
					{status}
				</p>
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
				<p className="text-xs text-(--color-text-secondary)">The SVG keeps the letters as text, so it needs the same font on the device that opens it. The PNG looks the same everywhere.</p>
			</ToolPanel>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Name and mark" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Name" value={design.name} onChange={(name) => change({ name })} />
							<TextRow label="Tagline (optional)" value={design.tagline} onChange={(tagline) => change({ tagline })} />
							<ChoiceRow label="Kind of business" value={theme} onChange={setTheme} options={ICON_THEMES} hint="Sets the icons used in the ideas" />
							<ChoiceRow
								label="Mark"
								value={design.mark}
								onChange={(mark) => change({ mark })}
								options={[
									{ value: "icon" as LogoMark, label: "Icon" },
									{ value: "initials" as LogoMark, label: "Initials in a ring" },
								]}
							/>
							<ChoiceRow label="Icon" value={design.icon} onChange={(icon) => change({ icon, mark: "icon" })} options={Object.entries(LOGO_ICONS).map(([value, { label }]) => ({ value, label }))} />
							<ChoiceRow label="Arrangement" value={design.layout} onChange={(layout) => change({ layout })} options={LOGO_LAYOUTS} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Letters and colours" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ChoiceRow label="Font" value={design.font} onChange={(font) => change({ font })} options={LOGO_FONTS} />
							<ChoiceRow label="Letters" value={design.letterCase} onChange={(letterCase) => change({ letterCase })} options={CASES} />
							<ChoiceRow label="Space between letters" value={String(design.spacing)} onChange={(spacing) => change({ spacing: Number(spacing) })} options={SPACING} />
							<ChoiceRow
								label="Canvas"
								value={design.shape}
								onChange={(shape) => change({ shape })}
								options={[
									{ value: "fit" as LogoShape, label: "Fits the logo" },
									{ value: "square" as LogoShape, label: "Square, for profile pictures" },
								]}
							/>
						</div>
						<div className="grid grid-cols-3 gap-4">
							<ColorRow label="Text" value={design.textColor} onChange={(textColor) => change({ textColor })} />
							<ColorRow label="Mark" value={design.markColor} onChange={(markColor) => change({ markColor })} />
							<ColorRow label="Background" value={design.background} onChange={(background) => change({ background, isTransparent: false })} />
						</div>
						<CheckRow label="Bold name" checked={design.isBold} onChange={(isBold) => change({ isBold })} />
						<CheckRow label="Transparent background" checked={design.isTransparent} onChange={(isTransparent) => change({ isTransparent })} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Ideas for this name" subtitle="Press one to load it, then change what you like." />
						<div className="grid grid-cols-2 gap-3">
							{ideas.map((idea, index) => (
								<button
									key={index}
									type="button"
									aria-label={`Use idea ${index + 1}`}
									onClick={() => {
										setPrevious(design);
										setDesign(idea);
										setStatus("");
									}}
									className="flex h-24 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-(--color-border) p-1 focus-visible:outline-2 focus-visible:outline-(--color-accent)"
									style={{ backgroundColor: idea.background }}
								>
									<LogoSvg design={idea} className="h-full w-full" />
								</button>
							))}
						</div>
						<Button type="button" variant="outline" size="sm" onClick={() => setSet((n) => n + 1)}>
							<RefreshCw className="h-4 w-4" aria-hidden="true" />
							Show other ideas
						</Button>
						<p className="text-xs text-(--color-text-secondary)">Ideas mix fonts, colours and icons from fixed lists. No AI is used.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
