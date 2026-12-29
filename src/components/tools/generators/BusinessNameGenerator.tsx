"use client";

import { useMemo, useState } from "react";
import { RefreshCw, Star } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { businessNames, letterCount, NAME_FEELS, NAME_KINDS, type NameFeel, type NameKind } from "@/lib/business/business-names";
import { ChoiceRow, CopyButton, TextRow } from "./writer-kit";

const LENGTHS = [
	{ value: "10", label: "10 letters" },
	{ value: "15", label: "15 letters" },
	{ value: "20", label: "20 letters" },
	{ value: "40", label: "Any length" },
];

export default function BusinessNameGenerator() {
	const [word, setWord] = useState("coffee");
	const [owner, setOwner] = useState("");
	const [place, setPlace] = useState("");
	const [kind, setKind] = useState<NameKind>("food");
	const [feel, setFeel] = useState<NameFeel>("warm");
	const [maxLetters, setMaxLetters] = useState("20");
	const [set, setSet] = useState(0);
	const [kept, setKept] = useState<string[]>([]);
	const groups = useMemo(() => businessNames({ word, owner, place, kind, feel, maxLetters: Number(maxLetters), set }), [word, owner, place, kind, feel, maxLetters, set]);
	const toggle = (name: string) => setKept((current) => (current.includes(name) ? current.filter((n) => n !== name) : [...current, name]));

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="About the business" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Main word" value={word} onChange={setWord} hint="What you sell or do, such as coffee or pottery" />
							<ChoiceRow label="Kind of business" value={kind} onChange={(next) => setKind(next)} options={NAME_KINDS} />
							<ChoiceRow label="Feel" value={feel} onChange={(next) => setFeel(next)} options={NAME_FEELS} />
							<ChoiceRow label="Longest name" value={maxLetters} onChange={setMaxLetters} options={LENGTHS} />
							<TextRow label="Your name (optional)" value={owner} onChange={setOwner} placeholder="Priya" />
							<TextRow label="Town or area (optional)" value={place} onChange={setPlace} placeholder="Pune" />
						</div>
						<Button type="button" onClick={() => setSet((n) => n + 1)} disabled={groups.length === 0}>
							<RefreshCw className="h-4 w-4" aria-hidden="true" />
							Show other names
						</Button>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Name ideas" subtitle="Press a name to keep it." />
						{groups.length === 0 && (
							<p role="status" className="text-sm text-(--color-text-primary)">
								{word.trim() ? "No name fits. Allow longer names or use another main word." : "Type a main word to see names."}
							</p>
						)}
						{groups.map((group) => (
							<section key={group.title} aria-label={group.title} className="space-y-2">
								<p className="text-sm font-medium text-(--color-text-primary)">{group.title}</p>
								<ul className="flex flex-wrap gap-2">
									{group.names.map((name) => {
										const isKept = kept.includes(name);
										return (
											<li key={name}>
												<Button type="button" size="sm" variant={isKept ? "default" : "outline"} aria-pressed={isKept} title={`${letterCount(name)} letters`} onClick={() => toggle(name)}>
													{isKept && <Star className="h-4 w-4" aria-hidden="true" />}
													{name}
												</Button>
											</li>
										);
									})}
								</ul>
							</section>
						))}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel className="lg:sticky lg:top-20">
						<ToolSectionTitle title="Your shortlist" />
						{kept.length === 0 ? (
							<p className="text-sm text-(--color-text-secondary)">Nothing kept yet. Names you press stay here when the list changes.</p>
						) : (
							<>
								<ul className="space-y-1 text-sm text-(--color-text-primary)">
									{kept.map((name) => (
										<li key={name} className="flex items-center justify-between gap-2">
											<span className="min-w-0 break-words">
												{name} <span className="text-xs text-(--color-text-secondary)">{letterCount(name)} letters</span>
											</span>
											<Button type="button" variant="ghost" size="sm" aria-label={`Remove ${name}`} onClick={() => toggle(name)}>
												Remove
											</Button>
										</li>
									))}
								</ul>
								<CopyButton text={kept.join("\n")} />
							</>
						)}
						<p className="text-sm text-(--color-text-primary)">
							<span className="font-medium">Not checked here:</span> whether a company, a trade mark or a web address already uses the name. Search those registers before you print anything.
						</p>
						<p className="text-xs text-(--color-text-secondary)">Names are put together from word lists on your device. No AI is used.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
