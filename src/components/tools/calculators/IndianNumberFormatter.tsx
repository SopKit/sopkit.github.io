"use client";

import { useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { CopyButton } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { numberForms, readIndianNumber, type NumberForms } from "@/lib/calculators/indian-number";

const EXAMPLES = ["1,23,45,678", "35 lakh", "2.4 million", "1.5 lakh crore"];

function read(text: string): { forms: NumberForms | null; error: string | null } {
	try {
		return { forms: numberForms(readIndianNumber(text)), error: null };
	} catch (e) {
		return { forms: null, error: e instanceof Error ? e.message : "Enter a number to format." };
	}
}

function Line({ label, value, big = false }: { label: string; value: string; big?: boolean }) {
	return (
		<div className="flex items-start justify-between gap-3 border-t border-(--color-border) pt-3 first:border-t-0 first:pt-0">
			<div className="min-w-0">
				<p className="text-sm text-(--color-text-secondary)">{label}</p>
				<p className={big ? "text-2xl font-semibold tabular-nums [overflow-wrap:anywhere]" : "text-base [overflow-wrap:anywhere]"}>{value}</p>
			</div>
			<CopyButton text={value} what={label} />
		</div>
	);
}

export default function IndianNumberFormatter() {
	const [text, setText] = useState("12345678");
	const { forms, error } = read(text);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField
							label="Number"
							autoComplete="off"
							value={text}
							onChange={(e) => setText(e.target.value)}
							error={error}
							hint="Commas, ₹ and words such as lakh, crore, million or billion are understood."
						/>
						<div role="group" aria-label="Examples" className="flex flex-wrap gap-2">
							{EXAMPLES.map((e) => (
								<Button key={e} type="button" size="sm" variant="outline" className="min-h-9" onClick={() => setText(e)}>
									{e}
								</Button>
							))}
						</div>
					</ToolPanel>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Written out" />
						{forms ? (
							<>
								<Line label="Indian commas" value={forms.indian} big />
								<Line label="Western commas" value={forms.western} big />
								<Line label="In words, whole part" value={forms.words} />
							</>
						) : (
							<p className="text-sm">Correct the number to see it formatted.</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="In lakh, crore and million" />
						{forms && (
							<ResultRows
								rows={[
									{ label: "Short, Indian", value: forms.short, strong: true },
									{ label: "Short, western", value: forms.westernShort, strong: true },
									{ label: "Lakh", value: forms.lakh },
									{ label: "Crore", value: forms.crore },
									{ label: "Million", value: forms.million },
									{ label: "Billion", value: forms.billion },
								]}
							/>
						)}
					</ToolPanel>
					<SmallNote>The two short forms are rounded to two decimals. Every other line keeps all the digits you typed.</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
