"use client";

import { Check, Copy, Download, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
	ToolDropzone,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cleanTranscript, pickSentences, splitSentences, topWords } from "@/lib/text/transcript-summary";

const SAMPLE =
	"Hello everyone and welcome back. Today I want to show why solar panels lose power in summer. A panel is tested at 25 degrees, but on a hot roof the cells reach 60 degrees or more. For every degree above 25, a typical panel loses a small part of its power. We measured our own roof in June. At noon the panels were at 58 degrees and gave clearly less power than on a cool day in April. An air gap under the panels helps, because the wind can carry the heat away. Washing them also helps, since dust blocks light. If you like this video, tell a friend. So before you buy more panels, check that the panels you have stay cool and clean.";

const LENGTHS = [
	{ value: "3", label: "Best 3" },
	{ value: "6", label: "Best 6" },
	{ value: "10", label: "Best 10" },
];

const MAX_BYTES = 5 * 1024 * 1024;

export default function AiVideoSummarizerTool() {
	const [text, setText] = useState(SAMPLE);
	const [count, setCount] = useState("3");
	const [copied, setCopied] = useState(false);
	const [error, setError] = useState("");

	const { sentences, total, frequent } = useMemo(() => {
		const clean = cleanTranscript(text);
		return { sentences: pickSentences(clean, Number(count)), total: splitSentences(clean).length, frequent: topWords(clean, 8) };
	}, [text, count]);
	const result = sentences.map((sentence) => `• ${sentence}`).join("\n");
	const noFullStops = total <= 1 && text.trim().split(/\s+/).length > 60;

	const openFile = async ([file]: File[]) => {
		if (!file) return;
		setError("");
		if (!/\.(txt|md|srt|vtt)$/i.test(file.name)) return setError("Choose a transcript or subtitle file (TXT, SRT or VTT). This page cannot listen to a video; Speech to Text can write down its sound first.");
		if (file.size > MAX_BYTES) return setError("This file is over 5 MB, which is far more than a transcript needs. Check that it is the right one.");
		setText(await file.text());
	};

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(result);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1800);
		} catch {
			setError("The browser did not allow copying. Select the sentences and copy them by hand.");
		}
	};

	const save = () => {
		const url = URL.createObjectURL(new Blob([result], { type: "text/plain;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = "key-sentences.txt";
		document.body.append(link);
		link.click();
		link.remove();
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField label="Transcript" fieldId="summary-transcript" hint="This is a sample. Paste the text of your video instead; subtitle times and numbers are removed.">
							<Textarea id="summary-transcript" value={text} onChange={(event) => { setText(event.target.value); setError(""); }} className="min-h-64 resize-y leading-relaxed" />
						</ToolField>
						<Button type="button" variant="ghost" onClick={() => { setText(""); setError(""); }} disabled={!text}>
							<Trash2 aria-hidden="true" className="size-4" />
							Clear
						</Button>
						<ToolDropzone title="Or open a transcript file" subtitle="TXT, SRT or VTT. Not the video itself" accept=".txt,.md,.srt,.vtt" onFiles={openFile} />
						{error && <p className="text-sm text-destructive" role="alert">{error}</p>}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>Key sentences</ToolSectionTitle>
						<ToolModeTabs tabs={LENGTHS} value={count} onChange={setCount} ariaLabel="How many sentences to keep" />
						<div aria-live="polite" className="space-y-3">
							{sentences.length > 0 ? (
								<>
									<ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
										{sentences.map((sentence, index) => <li key={index}>{sentence}</li>)}
									</ul>
									<p className="text-xs text-(--color-text-secondary)">{sentences.length} of {total} sentences, word for word and in the order they were said.</p>
								</>
							) : (
								<p className="text-sm text-(--color-text-secondary)">Paste a transcript to see its key sentences.</p>
							)}
							{noFullStops && <p className="text-sm text-(--color-text-primary)">This text has no full stops, so it cannot be cut into sentences. Automatic captions often look like this.</p>}
						</div>
						{sentences.length > 0 && (
							<div className="flex flex-wrap gap-2">
								<Button type="button" variant="outline" onClick={copy}>
									{copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
									{copied ? "Copied" : "Copy"}
								</Button>
								<Button type="button" variant="outline" onClick={save}>
									<Download aria-hidden="true" className="size-4" />
									Save .txt
								</Button>
							</div>
						)}
						{frequent.length > 0 && (
							<div className="space-y-2 border-t border-(--color-border) pt-4">
								<ToolSectionTitle>Words that come up most</ToolSectionTitle>
								<p className="text-sm text-(--color-text-secondary)">{frequent.map(({ word, times }) => `${word} (${times})`).join(", ")}</p>
							</div>
						)}
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">This page counts words. It does not understand the text and does not use an AI model, so check that nothing important is missing.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
