"use client";

import { useEffect, useState } from "react";
import { Lock, LockOpen, Palette, Shuffle } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { MAX_COLORS, randomColor, textOn, toHex, toHslText, toRgbText, type Mood, type Rgb } from "@/lib/random/colors";

type Format = "hex" | "rgb" | "hsl";
const FORMATS: Record<Format, (rgb: Rgb) => string> = { hex: toHex, rgb: toRgbText, hsl: toHslText };

interface Swatch {
	rgb: Rgb;
	kept: boolean;
}

export default function RandomColorTool() {
	const [mood, setMood] = useState<Mood>("any");
	const [countText, setCountText] = useState("5");
	const [format, setFormat] = useState<Format>("hex");
	const [swatches, setSwatches] = useState<Swatch[]>([]);

	const count = /^\d+$/.test(countText.trim()) && Number(countText) >= 1 && Number(countText) <= MAX_COLORS ? Number(countText) : null;

	const generate = (nextMood: Mood, nextCount: number | null) => {
		if (nextCount === null) return;
		setSwatches((old) => Array.from({ length: nextCount }, (_, i) => (old[i]?.kept ? old[i] : { rgb: randomColor(nextMood), kept: false })));
	};
	// Drawn after loading, so the page built in advance holds no fixed colours.
	useEffect(() => generate("any", 5), []);

	const toggle = (index: number) => setSwatches((old) => old.map((s, i) => (i === index ? { ...s, kept: !s.kept } : s)));
	const write = FORMATS[format];

	return (
		<ToolShell>
			<ToolPanel>
				<form
					className="space-y-5"
					onSubmit={(e) => {
						e.preventDefault();
						generate(mood, count);
					}}
				>
					<ToolSectionTitle icon={<Palette className="h-4 w-4" aria-hidden="true" />} title="Colors to draw" />
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<Choice
							id="color-mood"
							label="Kind of color"
							value={mood}
							onChange={(v) => {
								setMood(v);
								generate(v, count);
							}}
							options={[
								{ value: "any", label: "Any color" },
								{ value: "vivid", label: "Vivid" },
								{ value: "pastel", label: "Pastel" },
								{ value: "dark", label: "Dark" },
							]}
						/>
						<ToolField label="How many" type="number" min="1" max={MAX_COLORS} step="1" inputMode="numeric" value={countText} onChange={(e) => setCountText(e.target.value)} />
						<Choice
							id="color-format"
							label="Copy as"
							value={format}
							onChange={setFormat}
							options={[
								{ value: "hex", label: "HEX" },
								{ value: "rgb", label: "RGB" },
								{ value: "hsl", label: "HSL" },
							]}
						/>
					</div>
					{count === null && <ErrorText>Enter how many colors you want, from 1 to {MAX_COLORS}.</ErrorText>}
					<div className="flex flex-wrap items-center gap-2">
						<Button type="submit" size="lg" disabled={count === null} className="min-h-12 flex-1 sm:flex-none">
							<Shuffle className="h-4 w-4" aria-hidden="true" />
							New colors
						</Button>
						<CopyButton label="Copy all" text={swatches.map((s) => write(s.rgb)).join("\n")} />
					</div>
				</form>
			</ToolPanel>
			<ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3" aria-label="Random colors">
				{swatches.map(({ rgb, kept }, i) => {
					const text = textOn(rgb);
					const hex = toHex(rgb);
					return (
						<li key={i} className="overflow-hidden rounded-(--radius-container) border border-(--color-border) bg-(--color-background-card)">
							<div className="flex h-28 items-end justify-between gap-2 p-3" style={{ backgroundColor: hex, color: text.color }}>
								<span className="text-xl font-bold">{hex}</span>
								<span className="text-xs">
									{text.name} text {text.ratio.toFixed(1)}:1
								</span>
							</div>
							<div className="space-y-2 p-3">
								<p className="font-mono text-xs">{toRgbText(rgb)}</p>
								<p className="font-mono text-xs">{toHslText(rgb)}</p>
								<div className="flex flex-wrap gap-2">
									<CopyButton text={write(rgb)} what={hex} />
									<Button type="button" variant="outline" size="sm" className="min-h-9" aria-pressed={kept} aria-label={`Keep ${hex}`} onClick={() => toggle(i)}>
										{kept ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />}
										{kept ? "Kept" : "Keep"}
									</Button>
								</div>
							</div>
						</li>
					);
				})}
			</ul>
		</ToolShell>
	);
}
