"use client";

import { useMemo, useState } from "react";
import { Code2, Ruler } from "lucide-react";
import {
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CopyValueButton } from "./CopyValueButton";
import { convertCssLength, cssNumber, parseFontSize, rewriteCss, type CssUnit } from "@/lib/units/css-lengths";
import { parseNumber } from "@/lib/units/number-text";
import { div, rat } from "@/lib/units/rational";

const TABLE_PX = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 80, 96];
const SAMPLE_CSS = `.card {
  padding: 24px;
  border: 1px solid #ddd;
  font: 18px/28px sans-serif;
}
@media (min-width: 768px) {
  .card { padding: 40px; }
}`;

const FIELDS: { unit: CssUnit; label: string }[] = [
	{ unit: "px", label: "Pixels (px)" },
	{ unit: "rem", label: "rem" },
	{ unit: "em", label: "em" },
];

export default function PxToRemConverter() {
	const [active, setActive] = useState<{ unit: CssUnit; raw: string }>({ unit: "px", raw: "24" });
	const [root, setRoot] = useState("16");
	const [parent, setParent] = useState("16");
	const [css, setCss] = useState(SAMPLE_CSS);
	const [direction, setDirection] = useState<"rem" | "px">("rem");
	const [keep, setKeep] = useState("1");

	const rootPx = parseFontSize(root);
	const parentPx = parseFontSize(parent);
	const parsed = useMemo(() => parseNumber(active.raw.replace(/(px|rem|em)\s*$/i, "")), [active.raw]);
	const lengths = parsed.ok ? convertCssLength(parsed.value, active.unit, rootPx ?? rat(16), parentPx ?? rat(16)) : null;

	const keepPx = parseNumber(keep);
	const rewritten = useMemo(
		() => (rootPx ? rewriteCss(css.slice(0, 200_000), direction, rootPx, keepPx.ok && keepPx.value.n > 0n ? keepPx.value : rat(0)) : null),
		// rootPx and keepPx are rebuilt from these strings on every render.
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[css, direction, root, keep],
	);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Ruler className="h-4 w-4" aria-hidden="true" />} title="One value" subtitle="Type in any box and the other two follow." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
							{FIELDS.map(({ unit, label }) => (
								<ToolField
									key={unit}
									label={label}
									type="text"
									inputMode="decimal"
									autoComplete="off"
									value={active.unit === unit ? active.raw : (lengths?.[unit] ?? "")}
									onChange={(e) => setActive({ unit, raw: e.target.value })}
									error={active.unit === unit && !parsed.ok ? "Enter a number, such as 24 or 1.5." : undefined}
								/>
							))}
						</div>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField
								label="Root font size (px)"
								type="text"
								inputMode="decimal"
								autoComplete="off"
								value={root}
								onChange={(e) => setRoot(e.target.value)}
								hint="Font size of the html element. 16 unless you or the reader change it."
								error={rootPx ? undefined : "Enter a size above 0 and up to 1000. 16 is used until then."}
							/>
							<ToolField
								label="Parent font size (px)"
								type="text"
								inputMode="decimal"
								autoComplete="off"
								value={parent}
								onChange={(e) => setParent(e.target.value)}
								hint="Only em uses this."
								error={parentPx ? undefined : "Enter a size above 0 and up to 1000. 16 is used until then."}
							/>
						</div>
						{lengths && (
							<div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--color-border) pt-4">
								<p aria-live="polite" className="min-w-0 break-words font-mono text-lg font-bold text-(--color-text-primary)">
									{lengths.px}px = {lengths.rem}rem = {lengths.em}em
								</p>
								<div className="flex gap-2">
									<CopyValueButton value={`${lengths.rem}rem`} label="Copy rem" />
									<CopyValueButton value={`${lengths.px}px`} label="Copy px" />
								</div>
							</div>
						)}
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle icon={<Code2 className="h-4 w-4" aria-hidden="true" />} title="A whole stylesheet" subtitle="Uses the root font size above. Comments, strings and url() are left alone." />
						<ToolModeTabs
							ariaLabel="Conversion direction"
							tabs={[
								{ value: "rem", label: "px to rem" },
								{ value: "px", label: "rem to px" },
							]}
							value={direction}
							onChange={(next) => setDirection(next === "px" ? "px" : "rem")}
						/>
						<div className="space-y-1.5">
							<Label htmlFor="css-in">Your CSS</Label>
							<Textarea id="css-in" rows={8} spellCheck={false} value={css} onChange={(e) => setCss(e.target.value)} className="font-mono text-sm" />
						</div>
						{direction === "rem" && (
							<ToolField
								label="Keep values up to (px)"
								type="text"
								inputMode="decimal"
								autoComplete="off"
								value={keep}
								onChange={(e) => setKeep(e.target.value)}
								hint="Hairline borders usually stay in px. Use 0 to convert everything."
								className="sm:max-w-56"
							/>
						)}
						{rewritten && (
							<>
								<p aria-live="polite" className="text-sm text-(--color-text-secondary)">
									{rewritten.changed} {rewritten.changed === 1 ? "value" : "values"} converted{rewritten.kept > 0 ? `, ${rewritten.kept} kept in px` : ""}.
								</p>
								<div className="space-y-1.5">
									<Label htmlFor="css-out">Converted CSS</Label>
									<Textarea id="css-out" rows={8} readOnly spellCheck={false} value={rewritten.css} className="font-mono text-sm" />
								</div>
								<CopyValueButton value={rewritten.css} label="Copy CSS" />
							</>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title={`px to rem at a ${rootPx ? cssNumber(rootPx) : "16"} px root`} />
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 font-medium">px</th>
									<th scope="col" className="py-2 text-right font-medium">rem</th>
								</tr>
							</thead>
							<tbody className="font-mono">
								{TABLE_PX.map((px) => (
									<tr key={px} className="border-t border-(--color-border)">
										<td className="py-1.5">{px}px</td>
										<td className="py-1.5 text-right">{cssNumber(div(rat(px), rootPx ?? rat(16)))}rem</td>
									</tr>
								))}
							</tbody>
						</table>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
