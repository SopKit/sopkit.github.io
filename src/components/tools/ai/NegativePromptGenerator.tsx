"use client";

import { useMemo, useState } from "react";
import { CopyButton, NoteList, PRE_CLASS, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { buildNegative, type NegativeTarget, UNWANTED, UNWANTED_PRESETS, withoutWording, words } from "@/lib/ai/image-prompt";

const TARGETS: { value: NegativeTarget; label: string }[] = [
	{ value: "sd", label: "Stable Diffusion" },
	{ value: "midjourney", label: "Midjourney" },
	{ value: "flux", label: "FLUX" },
];
const TITLES: Record<NegativeTarget, string> = { sd: "Negative prompt", midjourney: "Add to the end of your prompt", flux: "Add to your prompt" };
const NOTES: Record<NegativeTarget, string[]> = {
	sd: ["Paste this in the negative prompt box, not in the prompt.", "It has no effect when guidance (CFG) is 1 or lower. SDXL Turbo runs that way and ignores it."],
	midjourney: ["Midjourney has no separate box. The list goes after your words, behind --no."],
	flux: ["FLUX.2 has no negative prompt. These words describe what you do want, so they belong in the prompt itself."],
};

export default function NegativePromptGenerator() {
	const [selected, setSelected] = useState<string[]>(UNWANTED_PRESETS[0].terms);
	const [own, setOwn] = useState("");
	const [target, setTarget] = useState<NegativeTarget>("sd");

	const terms = useMemo(() => [...selected, ...words(own)], [selected, own]);
	const output = useMemo(() => buildNegative(terms, target), [terms, target]);
	const unworded = target === "flux" ? withoutWording(terms) : [];
	const notes = [...NOTES[target], ...(unworded.length ? [`Your own words have no ready opposite: ${unworded.join(", ")}. Write what should be there instead.`] : []), ...(target === "midjourney" && terms.some((term) => term.includes(" ")) ? ["Midjourney's filter reads each word after --no by itself. If a phrase is refused, use single words."] : [])];
	const toggle = (term: string) => setSelected((current) => (current.includes(term) ? current.filter((entry) => entry !== term) : [...current, term]));

	return (
		<ToolShell>
			<ToolModeTabs tabs={TARGETS} value={target} onChange={(value) => setTarget(value as NegativeTarget)} ariaLabel="Image generator" />
			<ToolPanel>
				<ResultHeader title={TITLES[target]}>
					<CopyButton text={output} label="Copy" />
				</ResultHeader>
				<pre className={`mt-3 ${PRE_CLASS}`}>{output || "Choose what to leave out below."}</pre>
				<NoteList notes={notes} className="mt-3" />
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle>Start from</ToolSectionTitle>
				<div className="flex flex-wrap gap-2">
					{UNWANTED_PRESETS.map((preset) => (
						<Button key={preset.name} variant="outline" size="sm" onClick={() => setSelected(preset.terms)}>
							{preset.name}
						</Button>
					))}
					<Button variant="ghost" size="sm" onClick={() => setSelected([])}>
						Clear
					</Button>
				</div>
				<ToolField label="Your own words" hint="Separate with commas." placeholder="umbrella, crowd" className="mt-4" value={own} onChange={(event) => setOwn(event.target.value)} />
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle>What to leave out</ToolSectionTitle>
				<div className="space-y-5">
					{UNWANTED.map((group) => (
						<div key={group.key} role="group" aria-label={group.label}>
							<p className="text-sm font-medium text-(--color-text-primary)">{group.label}</p>
							<p className="text-xs text-(--color-text-secondary)">{group.hint}</p>
							<div className="mt-2 flex flex-wrap gap-2">
								{group.terms.map(({ term }) => (
									<Button key={term} variant={selected.includes(term) ? "default" : "outline"} size="sm" aria-pressed={selected.includes(term)} onClick={() => toggle(term)}>
										{term}
									</Button>
								))}
							</div>
						</div>
					))}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
