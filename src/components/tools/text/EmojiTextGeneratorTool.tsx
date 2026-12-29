"use client";

import { useMemo, useState } from "react";
import { CheckRow, ChoiceRow } from "@/components/tools/generators/writer-kit";
import { CopyButton, ResultHeader, SaveButton } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BIG_MAX, type EmojiStyle, betweenLetters, betweenWords, bigLetters, letterTiles, onSides, swapWords, withBorder } from "@/lib/social/emoji-text";
import { xLength, splitGraphemes } from "@/lib/text/platform-length";

const STYLES: { value: EmojiStyle; label: string }[] = [
	{ value: "big", label: "Big letters drawn with emoji" },
	{ value: "tiles", label: "Letter tiles 🇭 🇮" },
	{ value: "between", label: "Emoji between the words" },
	{ value: "swap", label: "Emoji for the words I use" },
	{ value: "sides", label: "Emoji at both ends of a line" },
	{ value: "border", label: "A row above and below" },
	{ value: "letters", label: "Emoji between the letters" },
];

const PICKS = ["🔥", "❤️", "⭐", "💙", "🟩", "🟥", "🌸", "👏", "✨", "🎉", "💀", "🚀"];
const EMPTY_CELLS: { value: string; label: string }[] = [
	{ value: "⬜", label: "White square ⬜" },
	{ value: "⬛", label: "Black square ⬛" },
	{ value: "🤍", label: "White heart 🤍" },
	{ value: "▫️", label: "Small square ▫️" },
];

const START_TEXT: Record<EmojiStyle, string> = {
	big: "HI",
	tiles: "Good luck",
	between: "Please read the pinned post first",
	swap: "Free coffee and pizza at the party tomorrow",
	sides: "Doors open at 7\nBring a friend",
	border: "Sale ends on Sunday",
	letters: "Magic",
};

export default function EmojiTextGeneratorTool() {
	const [style, setStyle] = useState<EmojiStyle>("big");
	const [texts, setTexts] = useState(START_TEXT);
	const [emoji, setEmoji] = useState("🔥");
	const [emptyCell, setEmptyCell] = useState("⬜");
	const [perRow, setPerRow] = useState("2");
	const [atEnd, setAtEnd] = useState(false);
	const [replace, setReplace] = useState(false);

	const text = texts[style];
	const sign = emoji.trim();
	const needsEmoji = style !== "tiles" && style !== "swap";
	const { output, note } = useMemo(() => {
		if (!text.trim() || (needsEmoji && !sign)) return { output: "", note: "" };
		switch (style) {
			case "big": {
				const letters = splitGraphemes(text.trim());
				const { text: drawn, skipped } = bigLetters(letters.slice(0, BIG_MAX).join(""), sign, emptyCell, Number(perRow));
				const notes = [
					letters.length > BIG_MAX ? `Only the first ${BIG_MAX} characters are drawn, because each one takes five lines.` : "",
					skipped.length ? `No drawing exists for: ${skipped.join(" ")}. It covers A to Z, 0 to 9, ♥ and ! ? + - & # < >.` : "",
				];
				return { output: drawn, note: notes.filter(Boolean).join(" ") };
			}
			case "tiles":
				return { output: letterTiles(text), note: /[^\p{ASCII}]/u.test(text.normalize("NFD").replace(/\p{M}/gu, "")) ? "Tiles exist for A to Z and 0 to 9 only. Everything else stays as it is." : "" };
			case "between":
				return { output: betweenWords(text, sign, atEnd), note: "" };
			case "swap": {
				const { text: swapped, matches } = swapWords(text, replace);
				return { output: swapped, note: matches ? `${matches} ${matches === 1 ? "word has" : "words have"} an emoji.` : "No word in this text has an emoji in the list. Try everyday things: coffee, dog, music, rain." };
			}
			case "sides":
				return { output: onSides(text, sign), note: "" };
			case "border":
				return { output: withBorder(text, sign, 10), note: "" };
			case "letters":
				return { output: betweenLetters(text, sign), note: "" };
		}
	}, [text, needsEmoji, sign, style, emptyCell, perRow, atEnd, replace]);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ChoiceRow label="Style" value={style} onChange={(next) => setStyle(next)} options={STYLES} />
						<ToolField label="Your text">
							<Textarea value={text} onChange={(event) => setTexts((current) => ({ ...current, [style]: event.target.value }))} className="min-h-24" />
						</ToolField>
						{needsEmoji && (
							<div className="space-y-2">
								<ToolField label="Emoji" hint="Pick one below, or type any emoji or sign.">
									<Input value={emoji} onChange={(event) => setEmoji(event.target.value)} autoComplete="off" className="max-w-32 text-lg" />
								</ToolField>
								<div className="flex flex-wrap gap-1.5" role="group" aria-label="Common emoji">
									{PICKS.map((pick) => (
										<Button key={pick} type="button" size="sm" variant={sign === pick ? "default" : "outline"} aria-pressed={sign === pick} onClick={() => setEmoji(pick)} className="h-10 w-10 p-0 text-lg">
											{pick}
										</Button>
									))}
								</div>
							</div>
						)}
						{style === "big" && (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<ChoiceRow label="Background" value={emptyCell} onChange={(next) => setEmptyCell(next)} options={EMPTY_CELLS} />
								<ChoiceRow
									label="Letters side by side"
									value={perRow}
									onChange={(next) => setPerRow(next)}
									options={["1", "2", "3", "4"].map((value) => ({ value, label: value }))}
									hint="A phone chat holds one or two. More than that wraps and falls apart."
								/>
							</div>
						)}
						{style === "between" && <CheckRow label="One more at the end" checked={atEnd} onChange={setAtEnd} />}
						{style === "swap" && <CheckRow label="Take the word out and leave only the emoji" checked={replace} onChange={setReplace} />}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ResultHeader title="Result">
							<CopyButton text={output} ariaLabel="Copy the emoji text" />
							<SaveButton content={output} name="emoji-text.txt" label="Save" disabled={!output} />
						</ResultHeader>
						{output ? (
							<div
								tabIndex={0}
								role="group"
								aria-label="Emoji text"
								className={`overflow-x-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4 text-lg leading-snug ${style === "big" ? "whitespace-pre" : "break-words whitespace-pre-wrap"}`}
							>
								{output}
							</div>
						) : (
							<p role="status" className="text-sm">
								{text.trim() ? "Pick or type an emoji." : "Type something to see it with emoji."}
							</p>
						)}
						{note && (
							<p role="status" className="text-sm">
								{note}
							</p>
						)}
						{output && (
							<p className="text-xs leading-relaxed text-(--color-text-secondary)">
								{`${splitGraphemes(output).length} characters as you see them, ${xLength(output)} by X’s count, where an emoji is 2 and a post holds 280.`}
							</p>
						)}
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">A screen reader names every emoji aloud, one after the other. Write the same thing once in plain words when people need the information.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
