"use client";

import { Shuffle } from "lucide-react";
import { useMemo, useState } from "react";
import { ColorField } from "@/components/tools/design/ColorField";
import { CopyButton, PRE_CLASS, ResultHeader, SaveButton, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { cleanHex, HARMONIES, type Harmony, hslToHex, makePalette, type PaletteFormat, writePalette } from "@/lib/css/palette";

const FORMATS: { value: PaletteFormat; label: string; file: string }[] = [
	{ value: "css", label: "CSS variables", file: "palette.css" },
	{ value: "tailwind", label: "Tailwind CSS 4 theme", file: "palette.css" },
	{ value: "scss", label: "SCSS variables", file: "palette.scss" },
	{ value: "json", label: "JSON", file: "palette.json" },
	{ value: "list", label: "HEX codes, separated by commas", file: "palette.txt" },
];

export default function ColorPaletteGenerator() {
	const [text, setText] = useState("#6366f1");
	const [base, setBase] = useState("#6366f1");
	const [harmony, setHarmony] = useState<Harmony>("analogous");
	const [format, setFormat] = useState<PaletteFormat>("css");
	const palette = useMemo(() => makePalette(base, harmony), [base, harmony]);
	const code = writePalette(palette, format);
	const isComplete = cleanHex(text) !== null;

	const change = (value: string) => {
		setText(value);
		const hex = cleanHex(value);
		if (hex) setBase(hex);
	};
	// Middle lightness and a clear saturation, so that every random start gives usable colors.
	const random = () => change(hslToHex(Math.random() * 360, 0.5 + Math.random() * 0.4, 0.42 + Math.random() * 0.2));

	return (
		<ToolShell>
			<ToolPanel>
				<div className="flex flex-col gap-3 sm:flex-row sm:items-start">
					<div className="min-w-0 flex-1">
						<ColorField label="Start color (HEX)" fieldId="palette-base" value={text} swatch={base} onChange={change} error={isComplete ? undefined : "Enter 3 or 6 HEX digits, for example #6366f1. The palette below still uses the last complete color."} />
					</div>
					<Button type="button" variant="outline" onClick={random} className="sm:mt-6">
						<Shuffle className="h-4 w-4" aria-hidden="true" />
						Random color
					</Button>
				</div>
				<div className="overflow-x-auto">
					<ToolModeTabs ariaLabel="Color scheme" value={harmony} onChange={(value) => setHarmony(value as Harmony)} tabs={HARMONIES} className="min-w-[34rem]" />
				</div>
				<p className="text-sm text-(--color-text-secondary)">{HARMONIES.find((item) => item.value === harmony)?.about}</p>
			</ToolPanel>

			<ToolPanel>
				<ResultHeader title="Palette" />
				<ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
					{palette.map((swatch) => (
						<li key={swatch.name} className="overflow-hidden rounded-(--radius-container) border border-(--color-border)">
							<div className="h-24" style={{ backgroundColor: swatch.hex }} aria-hidden="true" />
							<div className="flex items-center justify-between gap-1 px-3 py-2">
								<span className="font-mono text-sm text-(--color-text-primary)">{swatch.hex}</span>
								<CopyButton text={swatch.hex} ariaLabel={`Copy ${swatch.hex}`} iconOnly variant="ghost" />
							</div>
						</li>
					))}
				</ul>
			</ToolPanel>

			<ToolPanel>
				<SelectField label="Copy as" value={format} onChange={setFormat} options={FORMATS} />
				<pre className={PRE_CLASS} tabIndex={0} aria-label="Palette code">
					{code}
				</pre>
				<div className="flex flex-wrap gap-2">
					<CopyButton text={code} label="Copy palette" variant="default" />
					<SaveButton content={code} name={FORMATS.find((item) => item.value === format)?.file ?? "palette.txt"} type="text/plain;charset=utf-8" />
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
