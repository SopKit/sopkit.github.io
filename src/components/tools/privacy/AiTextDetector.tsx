"use client";

import { useMemo, useState } from "react";
import { FileText } from "lucide-react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Facts } from "@/components/tools/shared/small-tool-kit";
import { readStyle } from "@/lib/privacy/style-signals";
import { TextField } from "./parts";

export default function AiTextDetector() {
	const [text, setText] = useState("");
	const report = useMemo(() => readStyle(text), [text]);
	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<FileText className="h-4 w-4" aria-hidden="true" />} title="Your own draft" subtitle="This page cannot tell who or what wrote a text, and neither can a percentage from any other page. It counts stock phrases and sentence lengths, so that you can edit your own writing." />
				<TextField id="style-text" label="Text" value={text} onChange={setText} placeholder="Paste a paragraph or more" tall />
			</ToolPanel>
			{report.words > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Rhythm" />
					<Facts
						rows={[
							["Words", report.words],
							["Sentences", report.sentences],
							["Average sentence", `${report.averageSentence} words`],
							["Shortest and longest", `${report.shortest} and ${report.longest} words`],
							["Spread of sentence length", `${report.spread} words (standard deviation)`],
							["Different words", `${report.variety}%`],
						]}
					/>
					<ToolSectionTitle title="Stock phrases" subtitle="People use them too. Replace the ones that say nothing." />
					{report.phrases.length === 0 ? <p className="text-sm">None from the list.</p> : <Facts rows={report.phrases.map((p) => [p.phrase, `${p.count} ${p.count === 1 ? "time" : "times"}`] as const)} />}
				</ToolPanel>
			)}
			<ToolPanel>
				<ToolSectionTitle title="Why there is no AI score" />
				<p className="text-sm text-(--color-text-secondary)">
					Careful, plain or second-language writing has the same patterns as text from a chatbot. OpenAI withdrew its own detector in July 2023 because it was not accurate enough: it recognised 26% of AI texts and flagged 9% of human ones. In a Stanford study, seven detectors marked 61% of essays by non-native English writers as AI. Do not judge a student, an applicant or an author by such a number.
				</p>
			</ToolPanel>
		</ToolShell>
	);
}
