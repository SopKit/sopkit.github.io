"use client";

import { useCallback, useState } from "react";
import { SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolModeTabs } from "@/components/tools/shared/design-system";
import LiveText from "@/components/tools/text/LiveText";
import { decodeEntities } from "@/lib/dev/html-entities";
import { escapeForXml, namesToNumbers, removeForbidden } from "@/lib/text/xml-entities";

type Mode = "names" | "escape" | "read";

const SAMPLES: Record<Mode, string> = {
	names: "<p>Caf&eacute; &amp; bar&nbsp;&mdash; open 9&ndash;17 &copy; 2026</p>\n<a href=\"/menu?day=1&lang=en\">Fish & chips</a>",
	escape: `<h1 class="top">Tom & Jerry's</h1>`,
	read: "&lt;p&gt;Caf&#233; &amp;amp; bar&lt;/p&gt;",
};
const HINTS: Record<Mode, string> = {
	names: "Makes HTML fit for an XML file or feed: names such as &nbsp; become numbers, and a single & becomes &amp;. Tags stay tags.",
	escape: "Makes every tag visible text. Use it to put HTML into one XML element.",
	read: "Turns names and numbers back into characters.",
};

let holder: HTMLTextAreaElement | undefined;
/** The browser's own parser knows every HTML name. A textarea never runs scripts or loads images. */
function readName(reference: string): string {
	holder ??= document.createElement("textarea");
	holder.innerHTML = reference;
	return holder.value;
}

export default function HtmlToXmlEntitiesTool() {
	const [mode, setMode] = useState<Mode>("names");
	const [quotes, setQuotes] = useState(true);
	const [ascii, setAscii] = useState(false);
	const convert = useCallback(
		(input: string) => {
			const notes: string[] = [];
			if (mode === "read") {
				const result = decodeEntities(input, { requireSemicolon: true, parseHtml: readName });
				if (result.unknown.length) notes.push(`Unknown names, left as they are: ${result.unknown.slice(0, 8).join(", ")}.`);
				if (result.remaining) notes.push("Entities are left in the result, so the text was escaped twice. Press \"Use as input\" to read it once more.");
				return { text: result.output, notes };
			}
			const { text, removed } = removeForbidden(input);
			if (removed) notes.push(`${removed} control ${removed === 1 ? "character was" : "characters were"} removed, because XML 1.0 does not allow them.`);
			if (mode === "escape") return { text: escapeForXml(text, { quotes, ascii }), notes };
			const result = namesToNumbers(text, readName);
			if (result.replaced.length) notes.push(`Replaced: ${result.replaced.slice(0, 12).map((item) => `${item.name} by ${item.to}${item.count > 1 ? ` (${item.count} times)` : ""}`).join(", ")}${result.replaced.length > 12 ? " and more" : ""}.`);
			if (result.ampersands) notes.push(`${result.ampersands} plain & ${result.ampersands === 1 ? "sign" : "signs"} became &amp;.`);
			if (result.unknown.length) notes.push(`No HTML names, now shown as text: ${result.unknown.slice(0, 8).join(", ")}.`);
			return { text: ascii ? result.text.replace(/[^\u0000-\u007f]/gu, (character) => `&#${character.codePointAt(0)};`) : result.text, notes };
		},
		[mode, quotes, ascii],
	);

	return (
		<LiveText
			sample={SAMPLES[mode]}
			inputLabel={mode === "read" ? "Text with entities" : "HTML or text"}
			outputLabel={mode === "read" ? "Plain characters" : "XML text"}
			placeholder="Paste HTML here"
			convert={convert}
			copyLabel="Copy result"
			saveAs={mode === "read" ? "text.txt" : "result.xml"}
			mono
			reuse={{ label: "Use as input" }}
			options={
				<>
					<ToolModeTabs ariaLabel="What to do" value={mode} onChange={(value) => setMode(value as Mode)} tabs={[{ value: "names", label: "Fix HTML names" }, { value: "escape", label: "Escape everything" }, { value: "read", label: "Read entities" }]} />
					<p className="text-sm text-(--color-text-secondary)">{HINTS[mode]}</p>
					<div className="grid gap-4 sm:grid-cols-2">
						{mode === "escape" && <SwitchRow id="entities-quotes" label={"Escape \" and ' too"} hint="Needed inside attributes" checked={quotes} onChange={setQuotes} />}
						{mode !== "read" && <SwitchRow id="entities-ascii" label="Write é and other letters as numbers" hint="For systems that only accept ASCII" checked={ascii} onChange={setAscii} />}
					</div>
				</>
			}
		/>
	);
}
