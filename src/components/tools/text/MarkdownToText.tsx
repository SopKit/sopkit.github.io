"use client";

import { Trash2 } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { CopyButton, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { countWords } from "@/lib/text/count";
import { markdownToPlain } from "@/lib/text/markdown";

const SAMPLE = `## Meeting summary

**Decision:** we ship on *Friday*. See the [checklist](https://example.com/checklist).

1. Rename \`old_config_file\`
2. Tell the support team

> Ask Priya about the price: 3 * 40 = 120.`;

type Bullet = "-" | "•" | "none";

export default function MarkdownToText() {
	const [source, setSource] = useState(SAMPLE);
	const [bullet, setBullet] = useState<Bullet>("-");
	const [addresses, setAddresses] = useState(false);
	const settled = useDeferredValue(source);
	const text = useMemo(
		() => markdownToPlain(settled, { bullet: bullet === "none" ? "" : bullet, links: addresses ? "address" : "text" }),
		[settled, bullet, addresses],
	);

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 md:grid-cols-2">
					<ToolField label="Markdown" fieldId="markdown-text-input">
						<Textarea id="markdown-text-input" value={source} onChange={(event) => setSource(event.target.value)} className="min-h-72 font-mono text-sm" placeholder="Paste an answer from a chatbot, a README or notes" />
					</ToolField>
					<ToolField label="Plain text" fieldId="markdown-text-output">
						<Textarea id="markdown-text-output" readOnly value={text} className="min-h-72 bg-(--color-background-muted) text-sm" placeholder="The text appears here" />
					</ToolField>
				</div>
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Mark before list items" value={bullet} onChange={setBullet} options={[{ value: "-", label: "Hyphen -" }, { value: "•", label: "Bullet •" }, { value: "none", label: "No mark" }]} />
					<SwitchRow id="markdown-text-links" label="Keep link addresses" hint="Writes the address in brackets after the link text." checked={addresses} onChange={setAddresses} />
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<CopyButton text={text} label="Copy text" variant="default" />
					<SaveButton content={text} name="plain-text.txt" label="Download .txt" disabled={!text} />
					<Button type="button" size="sm" variant="ghost" onClick={() => setSource("")} disabled={!source}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
					<p className="text-xs text-(--color-text-secondary)">
						{countWords(text).toLocaleString("en-US")} words, {Array.from(text).length.toLocaleString("en-US")} characters
					</p>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
