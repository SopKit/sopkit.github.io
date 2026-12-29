"use client";

import { ArrowLeftRight, Check, X } from "lucide-react";
import { useState } from "react";
import { ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolPanel } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { readColor, rgbToHex, toRgb } from "@/lib/css/color-formats";
import { CHECKS, contrastRatio, layer, nearestPassing, type Rgb, ratioText } from "@/lib/css/contrast";
import { cn } from "@/lib/utils";
import { ColorField } from "./ColorField";

const WHITE: Rgb = [255, 255, 255];

function read(text: string): { rgb: Rgb; alpha: number } | null {
	const color = readColor(text);
	return color && { rgb: toRgb(color).map(Math.round) as unknown as Rgb, alpha: Number(color.alpha ?? 1) };
}

function Verdict({ level, passes }: { level: string; passes: boolean }) {
	const Icon = passes ? Check : X;
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold",
				passes ? "border-emerald-600/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" : "border-rose-600/50 bg-rose-500/10 text-rose-800 dark:text-rose-300",
			)}
		>
			<Icon className="h-3.5 w-3.5" aria-hidden="true" />
			{level} {passes ? "pass" : "fail"}
		</span>
	);
}

export default function ContrastCheckerTool() {
	const [text, setText] = useState("#767676");
	const [back, setBack] = useState("#ffffff");
	const [behind, setBehind] = useState("#ffffff");

	const front = read(text);
	const ground = read(back);
	const page = read(behind);
	const isSeeThrough = Boolean(ground && ground.alpha < 1);
	const shownBack = ground && (isSeeThrough ? layer(ground.rgb, ground.alpha, page?.rgb ?? WHITE) : ground.rgb);
	const shownText = front && shownBack && (front.alpha < 1 ? layer(front.rgb, front.alpha, shownBack) : front.rgb);
	const ratio = shownText && shownBack ? contrastRatio(shownText, shownBack) : null;
	const problem = (value: string, color: unknown) => (color ? undefined : value.trim() ? "Not a complete color yet, for example #1f2937." : "Enter a color.");

	const colors = shownText && shownBack ? { color: rgbToHex(shownText), backgroundColor: rgbToHex(shownBack) } : null;
	const fixes =
		ratio !== null && shownText && shownBack
			? [4.5, 7]
					.filter((target) => ratio < target)
					.map((target) => ({ target, text: nearestPassing(shownText, shownBack, target), back: nearestPassing(shownBack, shownText, target) }))
			: [];

	return (
		<>
			<ToolPanel>
				<div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
					<ColorField label="Text color" fieldId="contrast-text" value={text} swatch={front ? rgbToHex(front.rgb) : "#000000"} onChange={setText} error={problem(text, front)} />
					<ColorField label="Background color" fieldId="contrast-back" value={back} swatch={ground ? rgbToHex(ground.rgb) : "#ffffff"} onChange={setBack} error={problem(back, ground)} />
					{isSeeThrough && (
						<ColorField
							label="Color behind the background"
							fieldId="contrast-behind"
							value={behind}
							swatch={page ? rgbToHex(page.rgb) : "#ffffff"}
							onChange={setBehind}
							error={problem(behind, page)}
							hint="Your background is partly transparent, so this color shows through."
						/>
					)}
				</div>
				<div className="flex flex-wrap gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={() => {
							setText(back);
							setBack(text);
						}}
					>
						<ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
						Swap colors
					</Button>
				</div>
			</ToolPanel>

			{ratio !== null && colors && (
				<>
					<ToolPanel>
						<div role="status" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
							<span className="text-4xl font-bold tabular-nums text-(--color-text-primary)">{ratioText(ratio)}:1</span>
							<span className="text-sm text-(--color-text-secondary)">
								{ratio >= 7 ? "Passes AA and AAA for text of any size." : ratio >= 4.5 ? "Passes AA for text of any size. AAA needs 7:1 for normal text." : ratio >= 3 ? "Enough for large text and icons, too low for normal text." : "Too low for any text or icon."}
							</span>
						</div>
						<ul className="divide-y divide-(--color-border)">
							{CHECKS.map((check) => (
								<li key={check.name} className="flex flex-wrap items-center justify-between gap-2 py-3">
									<div className="min-w-0">
										<p className="text-sm font-semibold text-(--color-text-primary)">{check.name}</p>
										<p className="text-xs text-(--color-text-secondary)">{check.detail}</p>
									</div>
									<div className="flex flex-wrap gap-2">
										<Verdict level={`AA ${check.aa}:1`} passes={ratio >= check.aa} />
										{check.aaa !== null && <Verdict level={`AAA ${check.aaa}:1`} passes={ratio >= check.aaa} />}
									</div>
								</li>
							))}
						</ul>
					</ToolPanel>

					<ToolPanel>
						<ResultHeader title="How it looks" />
						<div className="space-y-3 rounded-(--radius-container) border border-(--color-border) p-5" style={colors}>
							<p style={{ color: "inherit", fontSize: 16, lineHeight: 1.5 }}>Normal text, 16 px. The quick brown fox jumps over the lazy dog.</p>
							<p style={{ color: "inherit", fontSize: 18.66, lineHeight: 1.4, fontWeight: 700 }}>Large text, 18.66 px bold</p>
							<p style={{ color: "inherit", fontSize: 24, lineHeight: 1.3 }}>Large text, 24 px</p>
							<span className="inline-flex items-center gap-2 rounded-(--radius-element) px-3 py-1.5 text-sm" style={{ border: "2px solid currentColor" }}>
								<Check className="h-4 w-4" aria-hidden="true" /> Button with a border
							</span>
						</div>
					</ToolPanel>

					{fixes.length > 0 && (
						<ToolPanel>
							<ResultHeader title="Nearest colors that pass" />
							<ul className="space-y-3">
								{fixes.map((fix) => (
									<li key={fix.target} className="space-y-2">
										<p className="text-sm text-(--color-text-primary)">
											{fix.target}:1 ({fix.target === 7 ? "AAA" : "AA"} for normal text)
										</p>
										<div className="flex flex-wrap gap-2">
											{fix.text && (
												<Button type="button" size="sm" variant="outline" onClick={() => setText(fix.text ?? text)}>
													<span className="h-4 w-4 rounded-full border border-(--color-border)" style={{ backgroundColor: fix.text }} aria-hidden="true" />
													Text {fix.text}
												</Button>
											)}
											{fix.back && (
												<Button type="button" size="sm" variant="outline" onClick={() => setBack(fix.back ?? back)}>
													<span className="h-4 w-4 rounded-full border border-(--color-border)" style={{ backgroundColor: fix.back }} aria-hidden="true" />
													Background {fix.back}
												</Button>
											)}
											{!fix.text && !fix.back && <span className="text-sm text-(--color-text-secondary)">Changing only one of the two is not enough. Change both.</span>}
										</div>
									</li>
								))}
							</ul>
							<p className="text-xs text-(--color-text-secondary)">Only the lightness changes. The hue stays the same.</p>
						</ToolPanel>
					)}
				</>
			)}
		</>
	);
}
