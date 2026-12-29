"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildSlogans, type SloganInput } from "@/lib/writers/slogans";
import { CopyButton, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: SloganInput = { name: "", offer: "", benefit: "", audience: "", enemy: "" };
const EXAMPLE: SloganInput = { name: "Harbour Coffee", offer: "fresh coffee", benefit: "be awake by eight", audience: "early shifts", enemy: "queue" };

export default function SloganGeneratorTool() {
	const [form, setForm] = useState<SloganInput>(EXAMPLE);
	const set = (key: keyof SloganInput) => (value: string) => setForm((c) => ({ ...c, [key]: value }));
	const slogans = buildSlogans(form);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Megaphone className="h-4 w-4" aria-hidden="true" />} title="Short answers" subtitle="Two to four words in each box work best. The boxes start with an example." />
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<TextRow label="Brand name" value={form.name} onChange={set("name")} />
						<TextRow label="What you sell" value={form.offer} onChange={set("offer")} />
						<TextRow label="What the customer gets to do" value={form.benefit} onChange={set("benefit")} hint="Start with a verb" />
						<TextRow label="Who it is for" value={form.audience} onChange={set("audience")} />
						<TextRow label="The nuisance you remove" value={form.enemy} onChange={set("enemy")} hint="One noun, such as queue, paperwork or guesswork" />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title={`Lines (${slogans.length})`} />
						{slogans.length === 0 ? (
							<p className="text-sm">Fill in any two boxes to see lines.</p>
						) : (
							<ul className="space-y-3">
								{slogans.map((slogan) => (
									<li key={slogan.pattern} className="flex flex-wrap items-center justify-between gap-2 border-t border-(--color-border) pt-3 first:border-t-0 first:pt-0">
										<div className="min-w-0">
											<p className="text-xs text-(--color-text-secondary)">{slogan.pattern}</p>
											<p className="text-sm break-words">{slogan.text}</p>
										</div>
										<CopyButton text={slogan.text} />
									</li>
								))}
							</ul>
						)}
						<p className="text-xs text-(--color-text-secondary)">These are sentence patterns filled with your words, meant as a starting point. Search a trademark register before you print one.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
