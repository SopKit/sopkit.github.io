"use client";

import { useMemo, useState } from "react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { DESCRIPTION_LIMIT, type DescriptionInput, buildDescription, chapterProblems, checkDescription, readChapters, readHashtags } from "@/lib/youtube/description";
import { AreaRow, CheckRow, DraftPanel, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: DescriptionInput = { summary: "", chapters: "", links: "", about: "", credits: "", hashtags: "", affiliate: false };
const EXAMPLE: DescriptionInput = {
	summary: "A leaking kitchen tap, fixed with one washer and an adjustable spanner. I show how to find the right washer size before you buy one.",
	chapters: "0:00 The leak\n0:40 Turning the water off\n1:25 Taking the tap apart\n3:10 Finding the washer size\n4:30 Putting it back",
	links: "Washer size chart: https://example.com/washers\nPart 2, the shower: https://example.com/shower",
	about: "I repair one thing in an old flat every Sunday.",
	credits: "Music: your track and artist",
	hashtags: "diy, plumbing, home repair",
	affiliate: false,
};

export default function YoutubeDescriptionGeneratorTool() {
	const [form, setForm] = useState<DescriptionInput>(EXAMPLE);
	const set = (key: Exclude<keyof DescriptionInput, "affiliate">) => (value: string) => setForm((current) => ({ ...current, [key]: value }));
	const draft = useMemo(() => buildDescription(form), [form]);
	const problems = useMemo(() => chapterProblems(readChapters(form.chapters)), [form.chapters]);
	const tags = useMemo(() => readHashtags(form.hashtags), [form.hashtags]);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Parts of the description" subtitle="Leave a box empty and its part disappears. The boxes start with an example." />
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<AreaRow label="First lines" value={form.summary} onChange={set("summary")} hint="Only the start is visible before a viewer opens the description, so say here what the video gives them." />
						<AreaRow label="Chapters, one on each line" value={form.chapters} onChange={set("chapters")} placeholder={"0:00 Intro\n1:20 First step"} />
						<div role="status">
							{problems.length > 0 ? (
								<ul className="list-disc space-y-1 pl-5 text-sm text-(--color-text-error)">
									{problems.map((problem) => (
										<li key={problem}>{problem}</li>
									))}
								</ul>
							) : form.chapters.trim() ? (
								<p className="text-sm text-(--color-text-secondary)">These times meet YouTube&rsquo;s rules for chapters.</p>
							) : null}
						</div>
						<AreaRow label="Links, one on each line" value={form.links} onChange={set("links")} placeholder="Recipe: https://" />
						<CheckRow label="Say that some links are affiliate links" checked={form.affiliate} onChange={(affiliate) => setForm((current) => ({ ...current, affiliate }))} />
						<AreaRow label="About the channel" value={form.about} onChange={set("about")} />
						<AreaRow label="Credits" value={form.credits} onChange={set("credits")} hint="Music, footage and people. Many licences ask for the exact words." />
						<TextRow label="Hashtags" value={form.hashtags} onChange={set("hashtags")} hint={tags.length > 3 ? `${tags.length} hashtags. YouTube shows up to three beside the title.` : "Separate them with commas. YouTube shows up to three beside the title."} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<DraftPanel
						title="Your description"
						draft={draft}
						filename="youtube-description.txt"
						tall
						limit={{ max: DESCRIPTION_LIMIT, what: "a YouTube description" }}
						check={checkDescription}
						note="You can write in this box. Apart from the headings and the affiliate line it holds only what you typed."
					/>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
