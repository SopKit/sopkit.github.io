"use client";

import { Check, Minus } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, PRE_CLASS, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Textarea } from "@/components/ui/textarea";
import { checkPrompt, completePrompt } from "@/lib/ai/prompt-checklist";

export default function AiPromptImprover() {
	const [prompt, setPrompt] = useState("Write a blog post about sourdough. Keep it short.");
	const parts = useMemo(() => checkPrompt(prompt), [prompt]);
	const result = useMemo(() => completePrompt(prompt), [prompt]);
	const present = parts.filter((part) => part.found).length;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your prompt">
					<Textarea rows={6} value={prompt} onChange={(event) => setPrompt(event.target.value)} />
				</ToolField>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>
					{present} of {parts.length} parts found
				</ToolSectionTitle>
				<ul className="space-y-3">
					{parts.map(({ key, label, found, why }) => (
						<li key={key} className="flex items-start gap-2 text-sm text-(--color-text-primary)">
							{found ? <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <Minus className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-secondary)" aria-hidden="true" />}
							<span>
								{label}: {found ? `found "${found}"` : "not found"}
								<span className="block text-(--color-text-secondary)">{why}</span>
							</span>
						</li>
					))}
				</ul>
				<p className="mt-4 text-sm text-(--color-text-secondary)">This is a word search, not an AI. It cannot tell whether a part is good, and a short prompt can be right without all five.</p>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="Your prompt with the missing parts to fill in">
					<CopyButton text={result} label="Copy" />
				</ResultHeader>
				<pre className={`mt-3 ${PRE_CLASS}`}>{result || "Write a prompt first."}</pre>
			</ToolPanel>
		</ToolShell>
	);
}
