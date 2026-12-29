"use client";

import { useMemo, useState } from "react";
import { Copy, Info, Type } from "lucide-react";
import { toast } from "sonner";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { X_LIMIT, xLength } from "@/lib/text/platform-length";
import { styleName, styleText, type StyleId } from "@/lib/text/unicode-styles";

interface StyleFamily {
	sample: string;
	styles: StyleId[];
	/** Something true of this family that the results cannot show. */
	note?: string;
}

const FAMILIES = {
	bold: {
		sample: "Now hiring 3 designers",
		styles: ["bold-serif", "bold-sans", "bold-italic-serif", "bold-italic-sans", "bold-script", "bold-fraktur"],
	},
	italic: {
		sample: "The Name of the Rose",
		styles: ["italic-serif", "italic-sans", "bold-italic-serif", "bold-italic-sans"],
		note: "Unicode has no italic digits, so numbers stay upright.",
	},
	cursive: {
		sample: "Happy Birthday Meera",
		styles: ["script", "bold-script"],
		note: "In Script, the letters B E F H I L M R e g o come from an older part of Unicode and can look a little different from the rest.",
	},
	"small-caps": {
		sample: "Chapter One",
		styles: ["small-caps", "all-small-caps"],
		note: "There is no small capital X in Unicode, so x stays as it is, and q uses a look-alike letter.",
	},
	bubble: {
		sample: "Bake Sale 25",
		styles: ["circled", "circled-black", "squared", "squared-black"],
		note: "The filled and square sets have capitals only. Phones may show filled A, B, O and P squares as red emoji.",
	},
} satisfies Record<string, StyleFamily>;

export type StyleFamilyId = keyof typeof FAMILIES;

export default function UnicodeStyleTool({ family }: { family: StyleFamilyId }) {
	const { sample, styles, note }: StyleFamily = FAMILIES[family];
	const [text, setText] = useState(sample);
	const results = useMemo(() => styles.map((id) => ({ id, name: styleName(id), ...styleText(text, id) })), [styles, text]);
	const isEmpty = text.trim() === "";

	const copy = async (name: string, value: string) => {
		try {
			await navigator.clipboard.writeText(value);
			toast.success(`${name} text copied`);
		} catch {
			toast.error("The browser blocked copying. Select the text and copy it by hand.");
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your text" fieldId={`${family}-style-input`}>
					<Textarea
						id={`${family}-style-input`}
						value={text}
						onChange={(event) => setText(event.target.value)}
						className="min-h-24"
						placeholder="Type or paste text here"
					/>
				</ToolField>

				<ToolSectionTitle icon={<Type className="h-4 w-4" aria-hidden="true" />} title="Results" />
				{isEmpty ? (
					<p className="text-sm text-(--color-text-secondary)">Type something above to see it in each style.</p>
				) : (
					<ul className="space-y-3">
						{results.map((result) => (
							<li key={result.id} className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3">
								<div className="flex items-center justify-between gap-3">
									<h3 className="text-xs font-medium text-(--color-text-secondary)">{result.name}</h3>
									<Button type="button" variant="outline" size="sm" aria-label={`Copy ${result.name}`} onClick={() => void copy(result.name, result.text)}>
										<Copy className="h-4 w-4" aria-hidden="true" /> Copy
									</Button>
								</div>
								<p className="mt-1 max-h-60 overflow-y-auto whitespace-pre-wrap break-words text-lg leading-relaxed [overflow-wrap:anywhere]">
									{/* Screen readers get the words, not a list of symbol names. */}
									<span className="sr-only">{text}</span>
									<span aria-hidden="true">{result.text}</span>
								</p>
								<p className="mt-1 text-xs text-(--color-text-secondary)">
									On X: {xLength(result.text)} of {X_LIMIT}
									{result.unchanged.length > 0 && `. No styled version: ${result.unchanged.slice(0, 12).join(" ")}${result.unchanged.length > 12 ? " …" : ""}`}
								</p>
							</li>
						))}
					</ul>
				)}
			</ToolPanel>

			<ToolPanel>
				<div className="flex items-start gap-2.5 text-sm">
					<Info className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-accent)" aria-hidden="true" />
					<div className="space-y-2">
						<p>
							These are separate symbols, not a font. Screen readers may spell them out by symbol name or skip them, search may not find them, and an app or
							phone that lacks them shows empty boxes. Keep names, dates, links and hashtags in normal letters.
						</p>
						{note && <p>{note}</p>}
					</div>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
