"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Input } from "@/components/ui/input";
import { lineThrough, turnUpsideDown } from "@/lib/text/turned";
import { type StyleId, styleName, styleText } from "@/lib/text/unicode-styles";

const GROUPS: { title: string; styles: StyleId[] }[] = [
	{ title: "Cursive and blackletter", styles: ["bold-script", "script", "fraktur", "bold-fraktur"] },
	{ title: "Bubbles and squares", styles: ["circled", "circled-black", "squared", "squared-black"] },
	{ title: "Bold and italic", styles: ["bold-serif", "bold-sans", "italic-serif", "bold-italic-serif", "italic-sans", "bold-italic-sans"] },
	{ title: "Other alphabets", styles: ["double-struck", "monospace", "wide", "all-small-caps"] },
];

const FRAMES: { name: string; before: string; after: string }[] = [
	{ name: "Wings", before: "꧁ ", after: " ꧂" },
	{ name: "Stars", before: "★彡 ", after: " 彡★" },
	{ name: "Fade", before: "░▒▓ ", after: " ▓▒░" },
	{ name: "Flowers", before: "✿ ", after: " ✿" },
	{ name: "Skulls", before: "☠ ", after: " ☠" },
	{ name: "Lightning", before: "⚡ ", after: " ⚡" },
	{ name: "Corner brackets", before: "『", after: "』" },
];

function Result({ name, text }: { name: string; text: string }) {
	return (
		<li className="flex items-center justify-between gap-3 py-2.5">
			<div className="min-w-0">
				<p className="text-xs text-(--color-text-secondary)">{name}</p>
				<p className="break-words text-lg text-(--color-text-primary)">{text}</p>
			</div>
			<CopyButton text={text} ariaLabel={`Copy ${name}`} />
		</li>
	);
}

export default function FancyTextGenerator() {
	const [input, setInput] = useState("Quiet Fox 42");
	const text = input || "Quiet Fox 42";
	const groups = useMemo(
		() => GROUPS.map(({ title, styles }) => ({ title, results: styles.map((id) => ({ name: styleName(id), text: styleText(text, id).text })) })),
		[text],
	);
	const effects = useMemo(
		() => [
			{ name: "Upside down", text: turnUpsideDown(text).text },
			{ name: "Strikethrough", text: lineThrough(text, "\u0336", false) },
			{ name: "Underline", text: lineThrough(text, "\u0332", false) },
		],
		[text],
	);
	// Only the Latin letters have styled copies, so say so when a name uses another script.
	const other = useMemo(() => styleText(text, "bold-serif").unchanged.slice(0, 8), [text]);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your text" fieldId="fancy-input">
					<Input id="fancy-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type a name or a short line" autoComplete="off" />
				</ToolField>
				<p className="text-sm text-(--color-text-secondary)">
					Screen readers may skip styled letters or spell them out one by one. Style a word or two, and write names, dates and links in plain letters.
				</p>
				{other.length > 0 && (
					<p className="text-sm text-(--color-text-secondary)">
						No styled copy exists for: {other.join(" ")}. These characters stay as they are. Unicode has styled copies of A to Z only.
					</p>
				)}
			</ToolPanel>
			{groups.map((group) => (
				<ToolPanel key={group.title}>
					<ToolSectionTitle>{group.title}</ToolSectionTitle>
					<ul className="divide-y divide-(--color-border)">
						{group.results.map((result) => (
							<Result key={result.name} {...result} />
						))}
					</ul>
				</ToolPanel>
			))}
			<ToolPanel>
				<ToolSectionTitle>Turned and lined</ToolSectionTitle>
				<ul className="divide-y divide-(--color-border)">
					{effects.map((result) => (
						<Result key={result.name} {...result} />
					))}
				</ul>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>Frames for a nickname</ToolSectionTitle>
				<ul className="divide-y divide-(--color-border)">
					{FRAMES.map((frame) => (
						<Result key={frame.name} name={frame.name} text={`${frame.before}${text}${frame.after}`} />
					))}
				</ul>
			</ToolPanel>
		</ToolShell>
	);
}
