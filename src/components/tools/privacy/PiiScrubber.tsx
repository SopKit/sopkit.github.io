"use client";

import { useMemo, useState } from "react";
import { EyeOff } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { findPii, PII_TYPES, restore, scrub, type PiiType } from "@/lib/privacy/pii";
import { TextField, TextOutput } from "./parts";

const EXAMPLE = `Hi, this is Priya Kapoor. My order 48213 did not arrive.
Please call me on +91 98765 43210 or write to priya.k+orders@example.co.in.
I paid with card 4111 1111 1111 1111. My PAN is ABCPE1234F.
Priya Kapoor`;

type Style = "numbered" | "redacted" | "blocks";
const MASKS: Record<Style, string | null> = { numbered: null, redacted: "[REDACTED]", blocks: "█████" };

export default function PiiScrubber() {
	const [input, setInput] = useState("");
	const [names, setNames] = useState("");
	const [types, setTypes] = useState<ReadonlySet<PiiType>>(() => new Set(PII_TYPES.filter((t) => t.on).map((t) => t.id)));
	const [style, setStyle] = useState<Style>("numbered");
	const [reply, setReply] = useState("");

	const result = useMemo(() => scrub(input, findPii(input, types, names.split(/[,;\n]+/)), MASKS[style]), [input, names, types, style]);
	const counts = new Map<PiiType, number>();
	for (const m of result.matches) counts.set(m.type, (counts.get(m.type) ?? 0) + 1);
	const labelOf = (id: PiiType) => (id === "name" ? "Names and words you listed" : PII_TYPES.find((t) => t.id === id)?.label);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<EyeOff className="h-4 w-4" aria-hidden="true" />} title="Text to clean" />
						<TextField id="pii-input" label="Your text" value={input} onChange={setInput} placeholder="Paste an email, a chat, a log or a support ticket" tall />
						<ToolField
							label="Names and other words to hide"
							fieldId="pii-names"
							value={names}
							onChange={(e) => setNames(e.target.value)}
							placeholder="Priya Kapoor, Priya, Example Shop"
							autoComplete="off"
							hint="Separate them with commas. A program cannot know which words are names, so names and street addresses stay unless you list them."
						/>
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								variant="outline"
								size="lg"
								className="min-h-11"
								onClick={() => {
									setInput(EXAMPLE);
									setNames("Priya Kapoor");
								}}
							>
								Load example
							</Button>
							<Button
								type="button"
								variant="ghost"
								size="lg"
								className="min-h-11"
								disabled={!input && !names}
								onClick={() => {
									setInput("");
									setNames("");
									setReply("");
								}}
							>
								Clear
							</Button>
						</div>
					</ToolPanel>
					<ToolPanel>
						<TextOutput label="Cleaned text" text={result.text} fileName="cleaned-text.txt" what="the cleaned text" />
						<p role="status" className="text-sm">
							{!input
								? "The cleaned text appears here while you type."
								: result.matches.length === 0
									? "Nothing found by shape. Read the text for names, addresses and other details."
									: `${result.matches.length} replaced: ${[...counts].map(([id, n]) => `${labelOf(id)} ${n}`).join(", ")}. Read the result once before you share it.`}
						</p>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Replace with" />
						<Choice
							id="pii-style"
							label="Placeholder"
							value={style}
							onChange={setStyle}
							options={[
								{ value: "numbered", label: "Numbered, such as [EMAIL_1]" },
								{ value: "redacted", label: "[REDACTED]" },
								{ value: "blocks", label: "Black blocks" },
							]}
							hint={style === "numbered" ? "The same value gets the same number, so the text still makes sense, and you can put the originals back." : "Cannot be undone from the cleaned text."}
						/>
						<ToolSectionTitle title="What to look for" />
						<div className="space-y-3">
							{PII_TYPES.map((t) => (
								<SwitchRow
									key={t.id}
									id={`pii-${t.id}`}
									label={t.label}
									hint={t.hint}
									checked={types.has(t.id)}
									onChange={(on) =>
										setTypes((old) => {
											const next = new Set(old);
											if (on) next.add(t.id);
											else next.delete(t.id);
											return next;
										})
									}
								/>
							))}
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{result.key.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Put the originals back" subtitle="Paste an answer that uses the placeholders, for example from a chatbot. The list of originals is only in this page and is gone when you close it." />
					<TextField id="pii-reply" label="Text with placeholders" value={reply} onChange={setReply} placeholder={`Dear customer, we wrote to ${result.key[0].placeholder}`} />
					{reply && <TextOutput label="With the originals" text={restore(reply, result.key)} fileName="restored-text.txt" what="the restored text" />}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
