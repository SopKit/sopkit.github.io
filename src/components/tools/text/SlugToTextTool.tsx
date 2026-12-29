"use client";

import { useMemo, useState } from "react";
import { ToolShell } from "@/components/tools/shared/design-system";
import { convertSlugs, type SlugCase } from "@/lib/text/slug-to-text";
import { OptionSelect, OptionSwitch, TextInputPanel, TextResultPanel, formatCount } from "./TextWorkbench";

const SAMPLE = "how-to-brew-a-cup-of-tea\nhttps://example.com/blog/summer_sale-2026/?ref=mail";

const CASES: readonly { value: SlugCase; label: string }[] = [
	{ value: "title", label: "Title Case" },
	{ value: "sentence", label: "Sentence case" },
	{ value: "lower", label: "lower case" },
	{ value: "upper", label: "UPPER CASE" },
];

export default function SlugToTextTool() {
	const [text, setText] = useState(SAMPLE);
	const [style, setStyle] = useState<SlugCase>("title");
	const [smallWords, setSmallWords] = useState(false);

	const output = useMemo(() => convertSlugs(text, style, smallWords), [text, style, smallWords]);
	const converted = output.split("\n").filter(Boolean).length;

	return (
		<ToolShell>
			<TextInputPanel
				title="Slugs or URLs"
				label="Slugs or URLs, one per line"
				placeholder="Paste one slug or web address per line"
				value={text}
				onChange={setText}
				sample={SAMPLE}
			>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
					<OptionSelect label="Capital letters" value={style} onChange={setStyle} options={CASES} />
					{style === "title" && (
						<OptionSwitch label="Keep a, of, the, to… small" checked={smallWords} onChange={setSmallWords} />
					)}
				</div>
			</TextInputPanel>
			<TextResultPanel
				title="Readable text"
				label="Readable text"
				fileName="titles.txt"
				value={output}
				summary={converted ? `${formatCount(converted, "title")} ready` : "Paste a slug above to see the text."}
			/>
		</ToolShell>
	);
}
