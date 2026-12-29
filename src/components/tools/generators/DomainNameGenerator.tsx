"use client";

import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { domainIdeas, ENDINGS, SHAPES, type NameShape } from "@/lib/business/domain-ideas";
import { CheckRow, ChoiceRow, CopyButton, TextRow } from "./writer-kit";

const LENGTHS = [
	{ value: "10", label: "10 characters" },
	{ value: "15", label: "15 characters" },
	{ value: "20", label: "20 characters" },
	{ value: "63", label: "63, the most allowed" },
];

export default function DomainNameGenerator() {
	const [text, setText] = useState("green tea");
	const [shapes, setShapes] = useState<NameShape[]>(SHAPES.map((shape) => shape.value));
	const [maxLength, setMaxLength] = useState("15");
	const [endings, setEndings] = useState<string[]>(["com", "in"]);
	const { words, ideas, message } = useMemo(() => domainIdeas(text, shapes, Number(maxLength)), [text, shapes, maxLength]);
	const chosen = ENDINGS.filter((ending) => endings.includes(ending));
	const names = ideas.flatMap((idea) => chosen.map((ending) => `${idea.label}.${ending}`));
	const flip = <T extends string>(list: T[], item: T, isOn: boolean) => (isOn ? [...list, item] : list.filter((x) => x !== item));

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Your words" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="One to three words" value={text} onChange={setText} hint="Your brand, product or subject" />
							<ChoiceRow label="Longest name before the dot" value={maxLength} onChange={setMaxLength} options={LENGTHS} />
						</div>
						{message && (
							<p role="status" className="text-sm text-(--color-text-primary)">
								{message}
							</p>
						)}
						<fieldset>
							<legend className="mb-1 text-sm font-medium text-(--color-text-primary)">How to build the name</legend>
							<div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
								{SHAPES.map((shape) => (
									<CheckRow key={shape.value} label={shape.label} checked={shapes.includes(shape.value)} onChange={(isOn) => setShapes((list) => flip(list, shape.value, isOn))} />
								))}
							</div>
						</fieldset>
						<fieldset>
							<legend className="mb-1 text-sm font-medium text-(--color-text-primary)">Endings</legend>
							<div className="grid grid-cols-2 gap-x-4 sm:grid-cols-4">
								{ENDINGS.map((ending) => (
									<CheckRow key={ending} label={`.${ending}`} checked={endings.includes(ending)} onChange={(isOn) => setEndings((list) => flip(list, ending as string, isOn))} />
								))}
							</div>
						</fieldset>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Domain ideas" subtitle={names.length ? `${names.length} addresses from ${ideas.length} names` : undefined} />
						{names.length === 0 ? (
							<p role="status" className="text-sm text-(--color-text-primary)">
								{words.length === 0 ? "Type a word to see ideas." : chosen.length === 0 ? "Choose at least one ending." : "No name fits. Allow a longer name or tick more ways to build it."}
							</p>
						) : (
							<ul className="divide-y divide-(--color-border)">
								{ideas.map((idea) => (
									<li key={idea.label} className="py-2">
										<div className="flex flex-wrap gap-x-4 gap-y-1 text-(--color-text-primary)">
											{chosen.map((ending) => (
												<span key={ending} className="break-all">
													{idea.label}
													<span className="text-(--color-text-secondary)">.{ending}</span>
												</span>
											))}
										</div>
										<p className="text-xs text-(--color-text-secondary)">{[`${idea.label.length} characters`, ...idea.notes].join(", ")}</p>
									</li>
								))}
							</ul>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel className="lg:sticky lg:top-20">
						<ToolSectionTitle title="Check them" />
						<p className="text-sm text-(--color-text-primary)">This page does not know which names are taken. Copy the list and paste it into the bulk search of any registrar.</p>
						<CopyButton text={names.join("\n")} disabled={names.length === 0} />
						<p>
						<a href="https://lookup.icann.org/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-(--color-text-accent) underline">
							Look up one name at ICANN
							<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
						</a>
						</p>
						<p className="text-xs text-(--color-text-secondary)">Names are built from word lists on your device. No AI is used and nothing is sent.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
