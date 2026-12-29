"use client";

import { useState } from "react";
import { CopyButton } from "@/components/tools/developer/dev-ui";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { PausedStatus } from "@/components/tools/text/TextStatGrid";
import { TITLE_LIMIT, type TitleIdea, type TitleInput, type VideoKind, buildTitles, emptyBoxes } from "@/lib/youtube/title-ideas";
import { CheckRow, ChoiceRow, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: TitleInput = { topic: "", action: "", without: "", audience: "", time: "", count: "", rival: "" };
const EXAMPLE: TitleInput = { topic: "sourdough bread", action: "bake sourdough at home", without: "a Dutch oven", audience: "complete beginners", time: "30 days", count: "7", rival: "bakery bread" };

const KINDS: { value: VideoKind | "all"; label: string }[] = [
	{ value: "all", label: "Any kind" },
	{ value: "howto", label: "How-to" },
	{ value: "story", label: "Story or experiment" },
	{ value: "list", label: "List" },
	{ value: "review", label: "Review or comparison" },
	{ value: "explain", label: "Explanation" },
];

const BOX_NAMES: Record<keyof TitleInput, string> = {
	topic: "the subject",
	action: "what the viewer will be able to do",
	without: "what they can do without",
	audience: "who it is for",
	time: "a length of time",
	count: "a number",
	rival: "something to compare with",
};

function Idea({ idea }: { idea: TitleIdea }) {
	const over = idea.length - TITLE_LIMIT;
	return (
		<li className="space-y-1.5 border-t border-(--color-border) pt-4 first:border-t-0 first:pt-0">
			<div className="flex flex-wrap items-start justify-between gap-2">
				<p className="min-w-0 flex-1 basis-56 font-semibold break-words">{idea.title}</p>
				<CopyButton text={idea.title} ariaLabel={`Copy the title ${idea.title}`} />
			</div>
			<p className={`text-xs tabular-nums ${over > 0 ? "font-medium text-(--color-text-error)" : "text-(--color-text-secondary)"}`}>
				{idea.length} of {TITLE_LIMIT} characters{over > 0 ? `, ${over} too many` : ""}
			</p>
			<p className="text-sm">
				<span className="text-(--color-text-secondary)">On the thumbnail:</span> <span className="font-semibold">{idea.thumbnail}</span>
			</p>
			<p className="text-sm">
				<span className="text-(--color-text-secondary)">The video needs:</span> {idea.needs}
			</p>
		</li>
	);
}

export default function YoutubeTitleGeneratorTool() {
	const [form, setForm] = useState<TitleInput>(EXAMPLE);
	const [kind, setKind] = useState<VideoKind | "all">("all");
	const [titleCase, setTitleCase] = useState(true);
	const set = (key: keyof TitleInput) => (value: string) => setForm((current) => ({ ...current, [key]: value }));
	const ideas = buildTitles(form, { titleCase, kind });
	const empty = emptyBoxes(form);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Your video" subtitle="Two to five words in a box work best. The boxes start with an example." />
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<TextRow label="Subject" value={form.topic} onChange={set("topic")} hint="Write it as in a sentence: sourdough bread, a used bike" />
						<TextRow label="What the viewer will do" value={form.action} onChange={set("action")} hint="Start with a verb: bake, repair, learn" />
						<TextRow label="Without (optional)" value={form.without} onChange={set("without")} />
						<TextRow label="For whom (optional)" value={form.audience} onChange={set("audience")} />
						<div className="grid grid-cols-2 gap-4">
							<TextRow label="Time" value={form.time} onChange={set("time")} placeholder="30 days" />
							<TextRow label="Number" value={form.count} onChange={set("count")} inputMode="numeric" placeholder="7" />
						</div>
						<TextRow label="Compared with (optional)" value={form.rival} onChange={set("rival")} />
						<ChoiceRow label="Kind of video" value={kind} onChange={(next) => setKind(next)} options={KINDS} />
						<CheckRow label="Capital letters on the main words" checked={titleCase} onChange={setTitleCase} />
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">
							These are fixed sentence patterns filled with your words. No AI writes them, and nothing here knows which one people will click.
						</p>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title={`Titles (${ideas.length})`} />
						<PausedStatus message={ideas.length ? `${ideas.length} titles, the first is: ${ideas[0].title}` : ""} />
						{ideas.length === 0 ? (
							<p className="text-sm">Fill in the subject or the action to see titles.</p>
						) : (
							<ul className="space-y-4">
								{ideas.map((idea) => (
									<Idea key={idea.id} idea={idea} />
								))}
							</ul>
						)}
						{empty.length > 0 && ideas.length > 0 && <p className="text-xs text-(--color-text-secondary)">More patterns open when you add {empty.map((key) => BOX_NAMES[key]).join(", ")}.</p>}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
