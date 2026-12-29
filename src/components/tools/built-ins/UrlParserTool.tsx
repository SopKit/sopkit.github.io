"use client";

import { useEffect, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Textarea } from "@/components/ui/textarea";
import { readUrl, type UrlReport, urlJson } from "@/lib/text/url-parts";
import { FactList } from "./FactList";

const SAMPLE = "https://shop.example.com:8443/shoes/running%20men?q=red+shoes&size=7&size=8&next=https%3A%2F%2Fexample.com%2Fcart#reviews";

export default function UrlParserTool() {
	const [text, setText] = useState(SAMPLE);
	const [report, setReport] = useState<UrlReport | null>(null);
	const [error, setError] = useState("");

	// After the first paint, so that the result always comes from the browser of the visitor.
	useEffect(() => {
		try {
			setReport(readUrl(text));
			setError("");
		} catch (problem) {
			setReport(null);
			setError(problem instanceof Error ? problem.message : String(problem));
		}
	}, [text]);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Web address" fieldId="url-input" hint="The address is read here and never opened.">
					<Textarea id="url-input" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} autoCapitalize="off" className="min-h-24 break-all font-mono text-sm" placeholder="https://example.com/page?name=value#part" />
				</ToolField>
				{error && <ErrorNote>{error}</ErrorNote>}
			</ToolPanel>
			{report && (
				<ToolPanel>
					<ResultHeader title="Parts">
						<CopyButton text={urlJson(report)} label="Copy as JSON" />
					</ResultHeader>
					<FactList facts={report.parts} mono />
					<NoteList notes={report.notes} />
				</ToolPanel>
			)}
			{report && report.params.length > 0 && (
				<ToolPanel>
					<ResultHeader title={`Parameters, decoded (${report.params.length})`}>
						<CopyButton text={report.params.map(({ name, value }) => `${name}: ${value}`).join("\n")} label="Copy parameters" />
					</ResultHeader>
					<ul className="divide-y divide-(--color-border)">
						{report.params.map(({ name, value }, i) => (
							// One name can stand in an address several times.
							<li key={i} className="flex items-start justify-between gap-3 py-2 text-sm">
								<div className="grid min-w-0 flex-1 gap-1 sm:grid-cols-[11rem_1fr] sm:gap-4">
									<span className="font-mono break-all text-(--color-text-secondary)">{name}</span>
									<span className="font-mono break-all text-(--color-text-primary)">{value || "(empty)"}</span>
								</div>
								<CopyButton text={value} ariaLabel={`Copy the value of ${name}`} iconOnly variant="ghost" />
							</li>
						))}
					</ul>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
