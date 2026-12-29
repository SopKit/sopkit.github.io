"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { looksUpsideDown, toPlainText } from "@/lib/text/unicode-styles";

const SAMPLE = "𝗣𝗿𝗼𝗱𝘂𝗰𝘁 𝗠𝗮𝗻𝗮𝗴𝗲𝗿 | 𝘴𝘩𝘪𝘱𝘱𝘪𝘯𝘨 𝘴𝘪𝘯𝘤𝘦 2014\n𝓟𝓾𝓷𝓮 ⇄ ʙᴇʀʟɪɴ · Ⓞⓟⓔⓝ ⓣⓞ ⓦⓞⓡⓚ · n̶o̶ ̶c̶a̶l̶l̶s̶";
const SHOWN_PAIRS = 40;

export default function FancyToPlainText() {
	const [text, setText] = useState(SAMPLE);
	const [removeMarks, setRemoveMarks] = useState(true);
	const [turnOver, setTurnOver] = useState(false);
	const result = useMemo(() => toPlainText(text, { removeMarks, turnOver }), [text, removeMarks, turnOver]);
	const suggestTurn = !turnOver && looksUpsideDown(text);
	const isUnchanged = text.trim() !== "" && result.text === text.normalize("NFC");

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(result.text);
			toast.success("Plain text copied");
		} catch {
			toast.error("The browser blocked copying. Select the result and copy it by hand.");
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 md:grid-cols-2">
					<ToolField label="Styled text" fieldId="fancy-plain-input">
						<Textarea
							id="fancy-plain-input"
							value={text}
							onChange={(event) => setText(event.target.value)}
							className="min-h-44"
							placeholder="Paste text with bold, cursive, bubble or crossed-out letters"
						/>
					</ToolField>
					<ToolField label="Plain text" fieldId="fancy-plain-output">
						<Textarea id="fancy-plain-output" readOnly value={result.text} className="min-h-44 bg-(--color-background-muted)" placeholder="The plain version appears here" />
					</ToolField>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" onClick={() => void copy()} disabled={result.text === ""}>
						<Copy className="h-4 w-4" aria-hidden="true" /> Copy plain text
					</Button>
					<Button type="button" variant="outline" size="sm" onClick={() => setText(SAMPLE)}>
						<FileText className="h-4 w-4" aria-hidden="true" /> Try a sample
					</Button>
					<Button type="button" variant="ghost" size="sm" onClick={() => setText("")} disabled={text === ""}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
				<p role="status" className="text-sm text-(--color-text-secondary)">
					{text.trim() === ""
						? "Paste some text to clean it."
						: isUnchanged
							? "Nothing to change: this text already uses ordinary letters, or its look-alikes are real letters of another alphabet."
							: `Letters replaced: ${result.letters}. Line and accent marks removed: ${result.marks}.`}
				</p>
				{suggestTurn && (
					<p className="text-sm">
						This looks like upside-down text.{" "}
						<Button type="button" variant="outline" size="sm" onClick={() => setTurnOver(true)}>
							Turn it the right way up
						</Button>
					</p>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle icon={<Eraser className="h-4 w-4" aria-hidden="true" />} title="What to clean" />
				<div className="grid gap-3 sm:grid-cols-2">
					<div className="flex items-center justify-between gap-3">
						<Label htmlFor="fancy-plain-marks">Remove strike-through, underline and glitch marks</Label>
						<Switch id="fancy-plain-marks" checked={removeMarks} onCheckedChange={setRemoveMarks} />
					</div>
					<div className="flex items-center justify-between gap-3">
						<Label htmlFor="fancy-plain-turn">Text is upside down</Label>
						<Switch id="fancy-plain-turn" checked={turnOver} onCheckedChange={setTurnOver} />
					</div>
				</div>
				{result.pairs.length > 0 && (
					<details className="text-sm">
						<summary className="cursor-pointer font-medium">Characters replaced ({result.pairs.length} different)</summary>
						<ul className="mt-3 flex flex-wrap gap-2">
							{result.pairs.slice(0, SHOWN_PAIRS).map((pair) => (
								<li key={pair.from} className="rounded-full border border-(--color-border) bg-(--color-background-muted) px-3 py-1">
									{pair.from} <span className="text-(--color-text-secondary)">is</span> {pair.to === " " ? "space" : pair.to}{" "}
									<span className="font-mono text-xs text-(--color-text-secondary)">U+{(pair.from.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}</span>
								</li>
							))}
							{result.pairs.length > SHOWN_PAIRS && <li className="py-1">and {result.pairs.length - SHOWN_PAIRS} more</li>}
						</ul>
					</details>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
