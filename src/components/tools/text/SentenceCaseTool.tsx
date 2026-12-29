"use client";

import { useMemo, useState } from "react";
import { Copy, FileText, Settings2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { isMostlyCapitals, toSentenceCase } from "@/lib/text/case";

const SAMPLE =
	"PLEASE NOTE THAT THE OFFICE IN PUNE WILL BE CLOSED ON MONDAY 26 JANUARY. IF I MISS YOUR CALL, WRITE TO DR. MEHTA. WE OPEN AGAIN AT 9 A.M. ON TUESDAY.";

export default function SentenceCaseTool() {
	const [text, setText] = useState(SAMPLE);
	const [keepWords, setKeepWords] = useState("Pune");
	const [keepCapitals, setKeepCapitals] = useState(true);

	const output = useMemo(
		() => toSentenceCase(text, { keepCapitals, keepWords: keepWords.split(/[,\n]/) }),
		[text, keepCapitals, keepWords],
	);
	const isShouting = useMemo(() => isMostlyCapitals(text), [text]);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(output);
			toast.success("Sentence case text copied");
		} catch {
			toast.error("The browser blocked copying. Select the result and copy it by hand.");
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 md:grid-cols-2">
					<ToolField label="Text to fix" fieldId="sentence-case-input">
						<Textarea
							id="sentence-case-input"
							value={text}
							onChange={(event) => setText(event.target.value)}
							className="min-h-56"
							placeholder="Paste text in capitals, Title Case or mixed case"
						/>
					</ToolField>
					<ToolField label="Sentence case result" fieldId="sentence-case-output">
						<Textarea id="sentence-case-output" readOnly value={output} className="min-h-56 bg-(--color-background-muted)" placeholder="The corrected text appears here" />
					</ToolField>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" onClick={() => void copy()} disabled={output.trim() === ""}>
						<Copy className="h-4 w-4" aria-hidden="true" /> Copy result
					</Button>
					<Button type="button" variant="outline" size="sm" onClick={() => setText(SAMPLE)}>
						<FileText className="h-4 w-4" aria-hidden="true" /> Try a sample
					</Button>
					<Button type="button" variant="ghost" size="sm" onClick={() => setText("")} disabled={text === ""}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle icon={<Settings2 className="h-4 w-4" aria-hidden="true" />} title="Words that keep their capitals" />
				<ToolField
					label="Names and acronyms, separated by commas"
					value={keepWords}
					onChange={(event) => setKeepWords(event.target.value)}
					placeholder="New Delhi, NASA, iPhone"
					hint={
						isShouting
							? "Your text is mostly in capitals, so names cannot be told apart from other words. List them here the way they should be written."
							: "Written exactly as you type them here, wherever they appear."
					}
				/>
				<div className="flex items-center justify-between gap-3">
					<Label htmlFor="sentence-case-keep">Leave words such as NASA and iPhone alone in mixed-case text</Label>
					<Switch id="sentence-case-keep" checked={keepCapitals} onCheckedChange={setKeepCapitals} />
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
