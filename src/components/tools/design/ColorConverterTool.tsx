"use client";

import { useMemo, useState } from "react";
import { CopyButton, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolPanel } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { colorFormats, fitsSrgb, readColor, toHex } from "@/lib/css/color-formats";
import { ColorField } from "./ColorField";

const START = "#ffd84d";
const EXAMPLES = ["rebeccapurple", "rgb(14 165 233)", "hsl(150 60% 40%)", "oklch(70% 0.15 40)", "255, 99, 71"];

export default function ColorConverterTool() {
	const [text, setText] = useState(START);
	const color = useMemo(() => readColor(text), [text]);
	// While a code is half typed, the last complete color stays on screen.
	const [last, setLast] = useState(START);
	const shown = color ?? readColor(last);
	const formats = useMemo(() => (shown ? colorFormats(shown) : []), [shown]);
	const hex = shown ? toHex(shown) : START;
	const isWide = shown ? !fitsSrgb(shown) : false;

	const change = (value: string) => {
		setText(value);
		if (readColor(value)) setLast(value);
	};

	return (
		<>
			<ToolPanel>
				<ColorField
					label="Color"
					fieldId="color-value"
					value={text}
					swatch={hex}
					onChange={change}
					error={color ? undefined : text.trim() ? "Not a complete color yet. Try #ffd84d, rgb(255 216 77), hsl(47 100% 65%), a CSS name or 255, 216, 77." : "Type or pick a color."}
					hint="HEX, RGB, HSL, HWB, HSV, LAB, LCH, OKLAB, OKLCH, color() or a CSS color name."
				/>
				<div className="flex flex-wrap items-center gap-2">
					<span className="text-xs text-(--color-text-secondary)">Examples:</span>
					{EXAMPLES.map((example) => (
						<Button key={example} type="button" size="sm" variant="outline" onClick={() => change(example)} className="font-mono text-xs">
							{example}
						</Button>
					))}
				</div>
			</ToolPanel>

			<ToolPanel>
				<ResultHeader title={color ? "The same color in every notation" : "Last complete color"}>
					<CopyButton text={formats.map((item) => `${item.label}: ${item.value}`).join("\n")} label="Copy all" />
				</ResultHeader>
				<div role="img" aria-label={`Color sample ${hex}`} className="sopkit-checker h-24 overflow-hidden rounded-(--radius-container) border border-(--color-border)">
					<div className="h-full w-full" style={{ backgroundColor: formats[0]?.value }} />
				</div>
				<dl className="divide-y divide-(--color-border)">
					{formats.map((item) => (
						<div key={item.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-0.5 py-2 sm:grid-cols-[7rem_1fr_auto]">
							<dt className="col-start-1 text-xs font-semibold text-(--color-text-secondary)">{item.label}</dt>
							<dd className="col-start-1 min-w-0 break-words font-mono text-sm text-(--color-text-primary) sm:col-start-2">{item.value}</dd>
							<dd className="col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1">
								<CopyButton text={item.value} ariaLabel={`Copy ${item.label}`} />
							</dd>
						</div>
					))}
				</dl>
				<p role="status" className="text-sm text-(--color-text-secondary)">
					{isWide && "This color is more vivid than sRGB can show. HEX, RGB, HSL, HWB, HSV and CMYK give the nearest sRGB color; LAB, LCH, OKLAB and OKLCH keep the original."}
				</p>
				<p className="text-xs text-(--color-text-secondary)">CMYK is the simple formula without a printer profile, so a print shop will get other numbers. HSV and CMYK are not CSS.</p>
			</ToolPanel>
		</>
	);
}
