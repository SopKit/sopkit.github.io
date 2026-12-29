"use client";

import { useState } from "react";
import { Bookmark, RefreshCw } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { GENRES, ideaCount, ideaText, nextIdea, PART_LABELS, partText, STORY_PARTS, type Genre, type StoryIdea, type StoryPart } from "@/lib/writers/story-ideas";
import { CheckRow, ChoiceRow, CopyButton } from "./writer-kit";

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export default function StoryIdeaGenerator() {
	const [genre, setGenre] = useState<Genre>("mystery");
	const [idea, setIdea] = useState<StoryIdea>(() => nextIdea("mystery", 7));
	const [keep, setKeep] = useState<StoryPart[]>([]);
	const [saved, setSaved] = useState<string[]>([]);
	const text = ideaText(genre, idea);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Your idea" />
						<ChoiceRow
							label="Genre"
							value={genre}
							onChange={(next) => {
								setGenre(next);
								setKeep([]);
								setIdea(nextIdea(next, newSeed()));
							}}
							options={GENRES}
							hint={`${ideaCount(genre).toLocaleString("en")} combinations in this genre`}
						/>
						<p role="status" className="text-lg leading-relaxed text-(--color-text-primary)">
							{text}
						</p>
						<div className="flex flex-wrap gap-2">
							<Button type="button" onClick={() => setIdea(nextIdea(genre, newSeed(), idea, keep))} disabled={keep.length === STORY_PARTS.length}>
								<RefreshCw className="h-4 w-4" aria-hidden="true" />
								New idea
							</Button>
							<CopyButton text={text} />
							<Button type="button" variant="outline" size="sm" disabled={saved.includes(text)} onClick={() => setSaved((list) => [text, ...list])}>
								<Bookmark className="h-4 w-4" aria-hidden="true" />
								Save to the list
							</Button>
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Parts of the idea" subtitle="Tick the parts to hold, then press New idea to change the rest." />
						{STORY_PARTS.map((part) => (
							<div key={part} className="flex flex-wrap items-center justify-between gap-2">
								<div className="min-w-0 flex-1 basis-56">
									<CheckRow
										label={`Keep: ${PART_LABELS[part].toLowerCase()}`}
										hint={partText(genre, idea, part)}
										checked={keep.includes(part)}
										onChange={(isKept) => setKeep((list) => (isKept ? [...list, part] : list.filter((p) => p !== part)))}
									/>
								</div>
								<Button
									type="button"
									variant="outline"
									size="sm"
									aria-label={`Change ${PART_LABELS[part].toLowerCase()}`}
									onClick={() =>
										setIdea(
											nextIdea(
												genre,
												newSeed(),
												idea,
												STORY_PARTS.filter((p) => p !== part),
											),
										)
									}
								>
									Change
								</Button>
							</div>
						))}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Saved ideas" />
						{saved.length === 0 ? (
							<p className="text-sm text-(--color-text-secondary)">Nothing saved yet. The list is lost when you close the page, so copy what you want to use.</p>
						) : (
							<>
								<ul className="space-y-3 text-sm text-(--color-text-primary)">
									{saved.map((item) => (
										<li key={item}>{item}</li>
									))}
								</ul>
								<CopyButton text={saved.join("\n\n")} />
							</>
						)}
						<p className="text-xs text-(--color-text-secondary)">Ideas are put together from written lists on your device. No AI is used.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
