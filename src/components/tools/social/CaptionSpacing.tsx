"use client";

import { useMemo, useState } from "react";
import { CopyButton, ResultHeader, SaveButton } from "@/components/tools/developer/dev-ui";
import { CheckRow, ChoiceRow } from "@/components/tools/generators/writer-kit";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type GapSize, type TagPlace, formatCaption, spacingFaults } from "@/lib/social/caption-spacing";
import { INSTAGRAM_HASHTAGS, findHashtags } from "@/lib/social/limits";
import { splitGraphemes } from "@/lib/text/platform-length";

const SAMPLE = "Three years, one tiny kitchen and a lot of burnt toast. \n\n\n\nToday the café opens. #cafe #lisbon \n.\n.\nCome and say hello before ten, the first coffee is on us.   ";
const LIMITS = [
	{ name: "Instagram", limit: 2200 },
	{ name: "LinkedIn", limit: 3000 },
];

export default function CaptionSpacing() {
	const [text, setText] = useState(SAMPLE);
	const [fill, setFill] = useState(true);
	const [gaps, setGaps] = useState<GapSize>("one");
	const [tags, setTags] = useState<TagPlace>("end");
	const [splitSentences, setSplitSentences] = useState(false);

	const result = useMemo(() => formatCaption(text, { fill, gaps, tags, splitSentences }), [text, fill, gaps, tags, splitSentences]);
	const faults = useMemo(() => spacingFaults(text), [text]);
	const length = splitGraphemes(result).length;
	const hashtags = findHashtags(result).length;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField label="Your caption" hint={faults.length ? `Found: ${faults.join(", ")}. Spaces like these can make an app drop the line break.` : undefined}>
							<Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-56" placeholder="Paste a caption or a post" />
						</ToolField>
						<Button type="button" variant="ghost" size="sm" disabled={text === ""} onClick={() => setText("")}>
							Clear
						</Button>
						<CheckRow label="Hold empty lines open with an invisible character" checked={fill} onChange={setFill} hint="For Instagram bios and captions that lose their gaps. LinkedIn, Threads and X keep empty lines without it." />
						<CheckRow label="Start a new paragraph after every sentence" checked={splitSentences} onChange={setSplitSentences} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ChoiceRow
								label="Several empty lines"
								value={gaps}
								onChange={(next) => setGaps(next)}
								options={[
									{ value: "one", label: "Shorten to one" },
									{ value: "keep", label: "Keep them all" },
								]}
							/>
							<ChoiceRow
								label="Hashtags at the end of a line"
								value={tags}
								onChange={(next) => setTags(next)}
								options={[
									{ value: "end", label: "Move to the last line" },
									{ value: "stay", label: "Leave them there" },
									{ value: "remove", label: "Take them out" },
								]}
							/>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ResultHeader title="Ready to paste">
							<CopyButton text={result} ariaLabel="Copy the caption" />
							<SaveButton content={result} name="caption.txt" label="Save" disabled={!result} />
						</ResultHeader>
						<div tabIndex={0} role="group" aria-label="Formatted caption" className="min-h-40 rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4 text-sm leading-relaxed break-words whitespace-pre-wrap">
							{result || "Your caption appears here."}
						</div>
						<div role="status" className="space-y-1 text-sm">
							{LIMITS.map(({ name, limit }) => (
								<p key={name} className={length > limit ? "font-medium text-(--color-text-error)" : ""}>
									{name}: {length.toLocaleString("en-US")} of {limit.toLocaleString("en-US")}
									{length > limit ? `, ${(length - limit).toLocaleString("en-US")} too many` : ""}
								</p>
							))}
							{hashtags > INSTAGRAM_HASHTAGS && <p className="font-medium text-(--color-text-error)">{hashtags} hashtags. Instagram takes {INSTAGRAM_HASHTAGS} in a post since December 2025.</p>}
						</div>
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">Paste it straight into the app. A stop in Notes or a mail program can add the spaces again.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
