"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/tools/developer/dev-ui";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolPreviewFrame, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { type CaptionInput, type CaptionSize, buildCaptions, captionTags } from "@/lib/social/captions";
import { INSTAGRAM_HASHTAGS } from "@/lib/social/limits";
import { AreaRow, ExampleButtons, TextRow } from "./writer-kit";

const CAPTION_LIMIT = 2200;
const EMPTY: CaptionInput = { scene: "", detail: "", thought: "", place: "", question: "", action: "", emoji: "", hashtags: "" };
const EXAMPLE: CaptionInput = {
	scene: "The first loaf out of the new oven",
	detail: "Four tries, two burnt crusts and one dough that never woke up",
	thought: "Patience tastes better than speed",
	place: "Lisbon",
	question: "What was your first bake like?",
	action: "",
	emoji: "🍞",
	hashtags: "sourdough, home baking, first bake",
};

export default function InstagramCaptionGeneratorTool() {
	const [form, setForm] = useState<CaptionInput>(EXAMPLE);
	const [size, setSize] = useState<CaptionSize>("short");
	const set = (key: keyof CaptionInput) => (value: string) => setForm((current) => ({ ...current, [key]: value }));
	const all = useMemo(() => buildCaptions(form), [form]);
	const captions = all.filter((caption) => caption.size === size);
	const tags = captionTags(form.hashtags);
	const spare = tags.slice(INSTAGRAM_HASHTAGS);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="About the picture" subtitle="Write it the way you would tell a friend. The boxes start with an example." />
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<TextRow label="What it shows" value={form.scene} onChange={set("scene")} />
						<AreaRow label="What nobody can see in it" value={form.detail} onChange={set("detail")} hint="How it happened, what went wrong, what it cost" />
						<TextRow label="What you think about it" value={form.thought} onChange={set("thought")} />
						<TextRow label="A question for the reader (optional)" value={form.question} onChange={set("question")} />
						<TextRow label="What to do next (optional)" value={form.action} onChange={set("action")} hint="Such as: Orders open on Friday, link in the bio" />
						<div className="grid grid-cols-2 gap-4">
							<TextRow label="Place (optional)" value={form.place} onChange={set("place")} />
							<TextRow label="Emoji (optional)" value={form.emoji} onChange={set("emoji")} />
						</div>
						<TextRow
							label="Hashtags, with commas between"
							value={form.hashtags}
							onChange={set("hashtags")}
							error={spare.length > 0 ? `Instagram takes ${INSTAGRAM_HASHTAGS} in a post. Left out: ${spare.join(" ")}` : undefined}
							hint={`Up to ${INSTAGRAM_HASHTAGS}. They go on the last line.`}
						/>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolModeTabs
						ariaLabel="Length of the caption"
						value={size}
						onChange={(value) => setSize(value as CaptionSize)}
						tabs={[
							{ value: "short", label: "One line" },
							{ value: "long", label: "With a story" },
						]}
					/>
					<ToolPanel>
						<ToolSectionTitle title={`Captions (${captions.length})`} />
						{captions.length === 0 ? (
							<p className="text-sm">{size === "short" ? "Say what the picture shows, and the captions appear here." : "Fill in what the picture shows and one more box."}</p>
						) : (
							<ul className="space-y-5">
								{captions.map((caption) => (
									<li key={caption.id} className="space-y-2">
										<div className="flex flex-wrap items-center justify-between gap-2">
											<p className="text-sm font-semibold">{caption.name}</p>
											<CopyButton text={caption.text} ariaLabel={`Copy the caption: ${caption.name}`} />
										</div>
										<ToolPreviewFrame>
											<p className="w-full text-left text-sm break-words whitespace-pre-line">{caption.text}</p>
										</ToolPreviewFrame>
										<p className={`text-xs tabular-nums ${caption.length > CAPTION_LIMIT ? "font-medium text-(--color-text-error)" : "text-(--color-text-secondary)"}`}>
											{caption.length} of {CAPTION_LIMIT.toLocaleString("en-US")} characters
										</p>
									</li>
								))}
							</ul>
						)}
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">Eleven fixed layouts for your own words. No AI writes them and nothing is sent anywhere.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
