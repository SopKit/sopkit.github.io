"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Input } from "@/components/ui/input";
import { parseNumber } from "@/lib/units/number-text";
import { PAPERS, fitOn, pagePixels, paperById, sidesIn, type Paper, type Sides } from "@/lib/units/paper-sizes";
import { toNumber } from "@/lib/units/rational";
import { CopyValueButton } from "./CopyValueButton";
import { Readout } from "./Readout";
import { SelectField } from "./SelectField";

const MAX_DPI = 4800;
const TABLE = ["A3", "A4", "A5", "A6", "letter", "legal", "tabloid"];
const PAPER_OPTIONS = PAPERS.map((paper) => ({ value: paper.id, label: paper.label }));

const trim = (value: number, digits: number) => value.toLocaleString("en-US", { maximumFractionDigits: digits });
const sides = ({ width, height }: Sides, unit: string, digits: number) => `${trim(width, digits)} × ${trim(height, digits)} ${unit}`.trim();
const pixels = ({ width, height }: Sides) => `${width} × ${height} px`;

function readDpi(raw: string): { dpi: number } | { error: string } {
	const parsed = parseNumber(raw);
	const dpi = parsed.ok ? toNumber(parsed.value) : 0;
	if (dpi >= 1 && dpi <= MAX_DPI) return { dpi };
	return { error: `Enter a DPI from 1 to ${trim(MAX_DPI, 0)}. Print shops usually ask for 300.` };
}

export function PaperSizeConverter() {
	const [paperId, setPaperId] = useState("A4");
	const [targetId, setTargetId] = useState("A3");
	const [orientation, setOrientation] = useState("portrait");
	const [dpiText, setDpiText] = useState("300");

	const paper = paperById(paperId);
	const target = paperById(targetId);
	const landscape = orientation === "landscape";
	const density = readDpi(dpiText);
	const dpi = "dpi" in density ? density.dpi : null;
	const inches = sidesIn(paper, "in", landscape);
	const millimeters = sidesIn(paper, "mm", landscape);
	const pageInPixels = dpi ? pixels(pagePixels(paper, dpi, landscape)) : null;
	const fit = fitOn(paper, target, landscape);

	const spare = (label: string, amount: number) => (amount >= 0.5 ? `${trim(amount, 0)} mm ${label}` : null);
	const spares = [spare("in width", fit.spareWidth), spare("in height", fit.spareHeight)].filter(Boolean).join(", ");
	const row = (item: Paper) => (
		<tr key={item.id} className="border-b border-(--color-border) last:border-0">
			<th scope="row" className="py-2 pr-2 text-left font-normal">
				{item.label}
			</th>
			<td className="py-2 text-right font-mono">{sides(sidesIn(item, "mm"), "", 1)}</td>
			<td className="py-2 pl-3 text-right font-mono">{dpi ? sides(pagePixels(item, dpi), "", 0).replace(/,/g, "") : "–"}</td>
		</tr>
	);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<FileText className="h-4 w-4" aria-hidden="true" />} title="Paper size" />
						<ToolModeTabs
							tabs={[
								{ value: "portrait", label: "Portrait" },
								{ value: "landscape", label: "Landscape" },
							]}
							value={orientation}
							onChange={setOrientation}
							ariaLabel="Orientation"
						/>
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
							<SelectField id="paper" label="Paper" value={paperId} options={PAPER_OPTIONS} onChange={setPaperId} />
							<ToolField label="DPI" fieldId="paper-dpi" error={"error" in density ? density.error : undefined}>
								<Input
									id="paper-dpi"
									type="text"
									inputMode="numeric"
									autoComplete="off"
									value={dpiText}
									onChange={(e) => setDpiText(e.target.value)}
									className="h-11 font-mono text-base"
								/>
							</ToolField>
						</div>

						<div className="border-t border-(--color-border) pt-4" aria-live="polite">
							<p className="text-sm text-(--color-text-secondary)">
								{paper.label} {orientation}
								{dpi ? ` at ${trim(dpi, 2)} DPI` : ""}
							</p>
							<p className="break-words font-mono text-2xl font-bold text-(--color-text-primary) sm:text-3xl">{pageInPixels ?? sides(millimeters, "mm", 1)}</p>
							<Readout
								rows={[
									{ label: "Millimeters", value: sides(millimeters, "mm", 1) },
									{ label: "Centimeters", value: sides({ width: millimeters.width / 10, height: millimeters.height / 10 }, "cm", 2) },
									{ label: "Inches", value: sides(inches, "in", 2) },
									{ label: "Points (1/72 in)", value: sides({ width: inches.width * 72, height: inches.height * 72 }, "pt", 1) },
								]}
							/>
						</div>
						<CopyValueButton value={pageInPixels ?? ""} label="Copy pixels" />
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Enlarge or reduce" subtitle="The copier or printer setting that fits the whole page." />
						<SelectField id="paper-target" label={`${paper.label} printed on`} value={targetId} options={PAPER_OPTIONS} onChange={setTargetId} />
						<div aria-live="polite">
							<p className="font-mono text-2xl font-bold text-(--color-text-primary)">{trim(fit.percent, 1)}%</p>
							<p className="text-sm text-(--color-text-secondary)">
								{spares ? `Blank paper left over: ${spares}.` : "The shapes match, so nothing is cut and no blank strip is left."}
							</p>
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Common sizes" subtitle={dpi ? `Portrait, pixels at ${trim(dpi, 2)} DPI` : "Portrait"} />
						<table className="w-full text-xs">
							<thead>
								<tr className="border-b border-(--color-border) text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-2 text-left font-medium">
										Paper
									</th>
									<th scope="col" className="py-2 text-right font-medium">
										Size, mm
									</th>
									<th scope="col" className="py-2 pl-3 text-right font-medium">
										Pixels
									</th>
								</tr>
							</thead>
							<tbody>{TABLE.map((id) => row(paperById(id)))}</tbody>
						</table>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
