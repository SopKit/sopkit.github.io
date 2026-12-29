"use client";

import { useCallback, useState } from "react";
import { SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolModeTabs } from "@/components/tools/shared/design-system";
import { isPalindrome, type ReverseMode, reverseText } from "@/lib/text/reverse";
import LiveText from "./LiveText";

const MODES: { value: ReverseMode; label: string }[] = [
	{ value: "letters", label: "Letters" },
	{ value: "words", label: "Word order" },
	{ value: "inside", label: "Each word" },
	{ value: "lines", label: "Line order" },
];

const HINTS: Record<ReverseMode, string> = {
	letters: "Every line is written backwards, from the last letter to the first.",
	words: "The words change places and stay readable.",
	inside: "The words stay in place and are spelled backwards.",
	lines: "The last line comes first. The lines themselves do not change.",
};

export default function TextReverserTool() {
	const [mode, setMode] = useState<ReverseMode>("letters");
	const [wholeText, setWholeText] = useState(false);
	const convert = useCallback(
		(text: string) => ({
			text: reverseText(text, mode, wholeText),
			notes: mode === "letters" && isPalindrome(text) ? ["This is a palindrome: without spaces and punctuation it reads the same from both ends."] : [],
		}),
		[mode, wholeText],
	);

	return (
		<LiveText
			sample={"Hello World!\nWas it a car or a cat I saw?"}
			inputLabel="Your text"
			outputLabel="Reversed text"
			placeholder="Type or paste text"
			convert={convert}
			copyLabel="Copy text"
			saveAs="reversed-text.txt"
			reuse={{ label: "Use as input" }}
			options={
				<>
					<ToolModeTabs ariaLabel="What to reverse" value={mode} onChange={(value) => setMode(value as ReverseMode)} tabs={MODES} />
					<p className="text-sm text-(--color-text-secondary)">{HINTS[mode]}</p>
					{(mode === "letters" || mode === "words") && <SwitchRow id="reverse-whole" label="Turn the lines around too" hint="The text then starts with its very last character or word" checked={wholeText} onChange={setWholeText} />}
				</>
			}
		/>
	);
}
