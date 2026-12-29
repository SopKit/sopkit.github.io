"use client";

import { useMemo, useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type TitleStyle, toTitle } from "@/lib/text/title-style";

const SAMPLE = "a beginner's guide to working with data\nwhat NASA learned about life on mars: the full story\nHOW TO MAKE TEA WITHOUT A KETTLE";

const STYLES: { value: TitleStyle; label: string; rule: string }[] = [
	{ value: "ap", label: "AP", rule: "Articles, conjunctions and prepositions of up to three letters stay small. The first and last word always get a capital." },
	{ value: "apa", label: "APA", rule: "The same short words stay small, also at the end of the title. The word after a colon gets a capital." },
	{ value: "chicago", label: "Chicago", rule: "Prepositions of up to four letters stay small, so with and from do, but about does not (18th edition)." },
	{ value: "mla", label: "MLA", rule: "All prepositions stay small, however long they are." },
	{ value: "every", label: "Every word", rule: "Every word starts with a capital, as in names, menus and column headings." },
];

export default function TitleCaseTool() {
	const [text, setText] = useState(SAMPLE);
	const [style, setStyle] = useState<TitleStyle>("ap");
	// A line in capitals is judged on its own, so one shouted headline does not change the others.
	const output = useMemo(() => text.split("\n").map((line) => toTitle(line, style)).join("\n"), [text, style]);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(output);
			toast.success("Titles copied");
		} catch {
			toast.error("The browser blocked copying. Select the result and copy it by hand.");
		}
	};

	return (
		<ToolShell>
			<ToolModeTabs ariaLabel="Title style" value={style} onChange={(value) => setStyle(value as TitleStyle)} tabs={STYLES} />
			<p className="text-sm text-(--color-text-secondary)" aria-live="polite">
				{STYLES.find((item) => item.value === style)?.rule}
			</p>
			<ToolPanel>
				<div className="grid gap-4 md:grid-cols-2">
					<ToolField label="Titles, one per line" fieldId="title-case-input">
						<Textarea id="title-case-input" value={text} onChange={(event) => setText(event.target.value)} className="min-h-48" placeholder="Type or paste a title" />
					</ToolField>
					<ToolField label="Title Case result" fieldId="title-case-output">
						<Textarea id="title-case-output" readOnly value={output} className="min-h-48 bg-(--color-background-muted)" placeholder="The titles appear here" />
					</ToolField>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" onClick={() => void copy()} disabled={output.trim() === ""}>
						<Copy className="h-4 w-4" aria-hidden="true" /> Copy result
					</Button>
					<Button type="button" variant="ghost" size="sm" onClick={() => setText("")} disabled={text === ""}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
