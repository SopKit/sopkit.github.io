"use client";

import { useState } from "react";
import { Palette } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyValueButton } from "@/components/tools/units/CopyValueButton";
import { Input } from "@/components/ui/input";
import {
	channelWork,
	opacityText,
	parseHex,
	parseRgb,
	readChannels,
	toHex,
	toHsl,
	toModernRgb,
	toPercentRgb,
	toRgbCss,
	toShortHex,
	type ColorRead,
	type Rgba,
} from "@/lib/color/rgb-hex";

type Mode = "hex2rgb" | "rgb2hex";

const HEX_STEPS = ["00", "33", "40", "66", "80", "99", "BF", "CC", "FF"];

const opaqueHex = (color: Rgba) => toHex({ ...color, a: 1 });

/** Swatch over a checkerboard, so an opacity below 1 can be seen. Opening it shows the system color picker. */
function Swatch({ color, onPick }: { color: Rgba | null; onPick: (hex: string) => void }) {
	return (
		<label className="relative block h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-(--color-border) focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-(--color-accent)">
			<span
				aria-hidden="true"
				className="absolute inset-0"
				style={{ background: "repeating-conic-gradient(#c8c8c8 0% 25%, #ffffff 0% 50%) 50% / 16px 16px" }}
			/>
			{color && <span aria-hidden="true" className="absolute inset-0" style={{ backgroundColor: toRgbCss(color) }} />}
			<span className="sr-only">Pick a color</span>
			<input
				type="color"
				value={(color ? opaqueHex(color) : "#808080").toLowerCase()}
				onChange={(e) => onPick(e.target.value)}
				className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
			/>
		</label>
	);
}

function OutputRows({ rows }: { rows: { label: string; value: string }[] }) {
	return (
		<ul className="divide-y divide-(--color-border)">
			{rows.map((row) => (
				<li key={row.label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
					<span className="min-w-0 flex-1 basis-40">
						<span className="block text-xs text-(--color-text-secondary)">{row.label}</span>
						<span className="block break-words font-mono text-sm text-(--color-text-primary)">{row.value}</span>
					</span>
					<CopyValueButton value={row.value} />
				</li>
			))}
		</ul>
	);
}

export default function RgbHexConverter({ mode }: { mode: Mode }) {
	const toRgb = mode === "hex2rgb";
	const [hexText, setHexText] = useState("#FF6432");
	const [channels, setChannels] = useState(["255", "100", "50", "1"]);
	const [pasted, setPasted] = useState("");

	const pastedRead = pasted.trim() ? parseRgb(pasted) : null;
	const read: ColorRead = toRgb ? parseHex(hexText) : readChannels(channels);
	const color = read.ok ? read.color : null;

	const setFrom = (next: Rgba) => setChannels([String(next.r), String(next.g), String(next.b), opacityText(next.a)]);
	const pick = (hex: string) => {
		if (toRgb) return setHexText(hex.toUpperCase());
		const picked = parseHex(hex);
		setPasted("");
		if (picked.ok) setFrom({ ...picked.color, a: color?.a ?? 1 });
	};
	const paste = (text: string) => {
		setPasted(text);
		const result = parseRgb(text);
		if (result.ok) setFrom(result.color);
	};

	const answer = color ? (toRgb ? toRgbCss(color) : toHex(color)) : "";
	const short = color ? toShortHex(color) : null;
	const rows = !color
		? []
		: toRgb
			? [
					{ label: "Numbers only", value: `${color.r}, ${color.g}, ${color.b}` },
					{ label: "Newer CSS form, with spaces", value: toModernRgb(color) },
					{ label: "Percentages", value: toPercentRgb(color) },
					{ label: "HSL", value: toHsl(color) },
				]
			: [
					{ label: "Without the #", value: toHex(color).slice(1) },
					...(short ? [{ label: "Short form", value: short }] : []),
					{ label: "Lowercase", value: toHex(color).toLowerCase() },
					{ label: "HSL", value: toHsl(color) },
				];

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Palette className="h-4 w-4" aria-hidden="true" />} title={toRgb ? "HEX color" : "Red, green and blue"} />
						{toRgb ? (
							<ToolField label="HEX code" fieldId="hex-in" hint="With or without the #. 3, 4, 6 or 8 digits." error={read.ok === false ? read.error : undefined}>
								<Input
									id="hex-in"
									type="text"
									autoComplete="off"
									autoCapitalize="characters"
									spellCheck={false}
									value={hexText}
									onChange={(e) => setHexText(e.target.value)}
									className="h-11 font-mono text-base"
								/>
							</ToolField>
						) : (
							<>
								<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
									{["Red", "Green", "Blue", "Opacity"].map((name, index) => (
										<ToolField key={name} label={name} fieldId={`rgb-${name}`}>
											<Input
												id={`rgb-${name}`}
												type="text"
												inputMode="decimal"
												autoComplete="off"
												value={channels[index]}
												onChange={(e) => {
													setPasted("");
													setChannels(channels.map((old, at) => (at === index ? e.target.value : old)));
												}}
												className="h-11 font-mono text-base"
											/>
										</ToolField>
									))}
								</div>
								<ToolField
									label="Or paste a CSS color"
									fieldId="rgb-paste"
									hint="rgb(255, 100, 50), rgba(255, 100, 50, 0.5) or 255 100 50"
									error={pastedRead?.ok === false ? pastedRead.error : undefined}
								>
									<Input id="rgb-paste" type="text" autoComplete="off" spellCheck={false} value={pasted} onChange={(e) => paste(e.target.value)} className="h-11 font-mono text-base" />
								</ToolField>
								{read.ok === false && (
									<p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">
										{read.error}
									</p>
								)}
							</>
						)}

						<div className="flex items-center gap-4 border-t border-(--color-border) pt-4">
							<Swatch color={color} onPick={pick} />
							<div className="min-w-0" aria-live="polite">
								<p className="text-xs text-(--color-text-secondary)">{toRgb ? "RGB" : "HEX"}</p>
								<p className="break-words font-mono text-2xl font-bold text-(--color-text-primary) sm:text-3xl">{answer || "–"}</p>
								{read.ok && read.note && <p className="text-xs text-(--color-text-secondary)">{read.note}</p>}
							</div>
						</div>
						<CopyValueButton value={answer} label={toRgb ? "Copy RGB" : "Copy HEX"} />
						<p className="text-xs text-(--color-text-secondary)">Select the color square to pick a color by eye.</p>
					</ToolPanel>

					{color && (
						<ToolPanel>
							<ToolSectionTitle title="Same color, other forms" />
							<OutputRows rows={rows} />
						</ToolPanel>
					)}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="How it is worked out" subtitle={toRgb ? "Each pair is sixteens, then ones. A to F stand for 10 to 15." : "Divide by 16. The answer and the remainder are the two digits."} />
						{color ? (
							<dl className="divide-y divide-(--color-border) text-sm">
								{channelWork(color).map((work) => (
									<div key={work.name} className="py-2.5">
										<dt className="text-(--color-text-secondary)">{work.name}</dt>
										<dd className="font-mono text-(--color-text-primary)">
											{toRgb ? `${work.pair} = ${work.high} × 16 + ${work.low} = ${work.value}` : `${work.value} ÷ 16: ${work.high}, remainder ${work.low}, so ${work.pair}`}
										</dd>
									</div>
								))}
							</dl>
						) : (
							<p className="text-sm text-(--color-text-secondary)">The sum appears here once the color can be read.</p>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Common values" />
						<table className="w-full text-sm">
							<thead>
								<tr className="border-b border-(--color-border) text-(--color-text-secondary)">
									{(toRgb ? ["HEX pair", "RGB", "Share"] : ["RGB", "HEX pair", "Share"]).map((name, index) => (
										<th key={name} scope="col" className={`py-2 font-medium ${index ? "text-right" : "text-left"}`}>
											{name}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{HEX_STEPS.map((pair) => {
									const value = Number.parseInt(pair, 16);
									const cells = toRgb ? [pair, value] : [value, pair];
									return (
										<tr key={pair} className="border-b border-(--color-border) font-mono last:border-0">
											<th scope="row" className="py-1.5 text-left font-normal">
												{cells[0]}
											</th>
											<td className="py-1.5 text-right">{cells[1]}</td>
											<td className="py-1.5 text-right">{Math.round((value / 255) * 100)}%</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
