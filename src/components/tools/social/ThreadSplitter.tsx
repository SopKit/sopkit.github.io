"use client";

import { useMemo, useState } from "react";
import { CopyButton, ResultHeader } from "@/components/tools/developer/dev-ui";
import { AreaRow, ChoiceRow, TextRow } from "@/components/tools/generators/writer-kit";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { type CountRule, type Numbering, splitThread } from "@/lib/text/thread";

type Service = "x" | "bluesky" | "threads" | "mastodon" | "own";
const SERVICES: Record<Service, { name: string; limit: number; rule: CountRule; note: string }> = {
	x: { name: "X", limit: 280, rule: "x", note: "Links count as 23 and an emoji as 2." },
	bluesky: { name: "Bluesky", limit: 300, rule: "visible", note: "Every sign a reader sees counts as 1." },
	threads: { name: "Threads", limit: 500, rule: "threads", note: "An emoji counts as its bytes, 4 or more." },
	mastodon: { name: "Mastodon", limit: 500, rule: "mastodon", note: "Links count as 23. Your server may allow more than 500." },
	own: { name: "Own limit", limit: 280, rule: "visible", note: "Every sign a reader sees counts as 1." },
};

const SAMPLE =
	"Scanning a paper with your phone goes better with three small habits.\n\nPut the page on a dark table. The app finds the edges by contrast, and a white page on a white table has none.\n\nTurn off the flash and stand near a window. A flash leaves a bright spot in the middle of the page, exactly where the text is. Hold the phone level above the paper and wait until the picture is sharp before you press the button.\n\nThen crop to the page, switch to black and white for plain text, and read the smallest line at full size. If you cannot read it, nobody else can. Send it only after that.";

const NUMBERS: { value: Numbering; label: string }[] = [
	{ value: "1/5", label: "1/5 at the end" },
	{ value: "(1/5)", label: "(1/5) at the end" },
	{ value: "1.", label: "1. at the start" },
	{ value: "none", label: "No numbers" },
];

export default function ThreadSplitter() {
	const [text, setText] = useState(SAMPLE);
	const [service, setService] = useState<Service>("x");
	const [own, setOwn] = useState("1000");
	const [numbering, setNumbering] = useState<Numbering>("1/5");
	const [copied, setCopied] = useState(0);

	const rule = SERVICES[service];
	const limit = service === "own" ? Number(own) : rule.limit;
	const isLimitValid = Number.isInteger(limit) && limit >= 20 && limit <= 25000;
	const posts = useMemo(() => (isLimitValid ? splitThread(text, { limit, rule: rule.rule, numbering }) : []), [text, limit, rule.rule, numbering, isLimitValid]);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<AreaRow label="Your text" rows="tall" value={text} onChange={setText} placeholder="Paste an article, a story or notes" />
						<Button type="button" variant="ghost" size="sm" disabled={text === ""} onClick={() => setText("")}>
							Clear
						</Button>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ChoiceRow label="Post it on" value={service} onChange={(next) => setService(next)} options={(Object.keys(SERVICES) as Service[]).map((id) => ({ value: id, label: id === "own" ? "Own limit" : `${SERVICES[id].name} (${SERVICES[id].limit})` }))} hint={rule.note} />
							<ChoiceRow label="Numbers" value={numbering} onChange={(next) => setNumbering(next)} options={NUMBERS} />
						</div>
						{service === "own" && <TextRow label="Characters in one post" value={own} onChange={setOwn} inputMode="numeric" error={isLimitValid ? undefined : "Type a whole number from 20 to 25,000."} />}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ResultHeader title={posts.length === 0 ? "Posts" : posts.length === 1 ? "Fits in one post" : `${posts.length} posts`}>
							<CopyButton text={posts.map((post) => post.text).join("\n\n---\n\n")} label="Copy all" />
						</ResultHeader>
						{posts.length === 0 ? (
							<p className="text-sm">{isLimitValid ? "Paste a text to split it." : "Correct the limit to see the posts."}</p>
						) : (
							<ol className="space-y-5">
								{posts.map((post, index) => (
									<li key={index} className="space-y-2">
										<div className="flex flex-wrap items-center justify-between gap-2">
											<p className="text-sm tabular-nums">
												<span className="font-semibold">Post {index + 1}</span>{" "}
												<span className="text-(--color-text-secondary)">
													{post.length} of {limit.toLocaleString("en-US")}
												</span>
											</p>
											<span onClickCapture={() => setCopied(index + 1)}>
												<CopyButton text={post.text} ariaLabel={`Copy post ${index + 1}`} variant={copied === index + 1 ? "default" : "outline"} />
											</span>
										</div>
										<p className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3 text-sm break-words whitespace-pre-wrap">{post.text}</p>
									</li>
								))}
							</ol>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
