"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Clock, Copy, FileText, Trash2, Type } from "lucide-react";
import { toast } from "sonner";
import {
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { PausedStatus, TextStatGrid } from "@/components/tools/text/TextStatGrid";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MAX_WPM, MIN_WPM, READING_WPM, SPEAKING_WPM, countText, formatSeconds, parseSpeed, secondsFor } from "@/lib/text/count";
import type { ParagraphMode } from "@/lib/text/sentences";

const SAMPLE =
	"The night train to Jaipur left at 9 p.m. with every seat taken. Dr. Rao had the window, a flask of tea and 3 unread letters.\nShe opened the first one before the city lights were gone. It was short: “Come home. The well-known tree by the gate has finally flowered.”";

const speedError = `Enter a speed from ${MIN_WPM} to ${MAX_WPM.toLocaleString("en-US")} words a minute.`;

export default function WordCounterTool() {
	const [text, setText] = useState("");
	const [mode, setMode] = useState<ParagraphMode>("line");
	const [reading, setReading] = useState(String(READING_WPM));
	const [speaking, setSpeaking] = useState(String(SPEAKING_WPM));

	const deferred = useDeferredValue(text);
	const stats = useMemo(() => countText(deferred, mode), [deferred, mode]);
	const readingSpeed = parseSpeed(reading);
	const speakingSpeed = parseSpeed(speaking);
	const readingTime = readingSpeed === null ? "–" : formatSeconds(secondsFor(stats.words, readingSpeed));
	const speakingTime = speakingSpeed === null ? "–" : formatSeconds(secondsFor(stats.words, speakingSpeed));

	const list = [
		{ label: "Words", value: stats.words },
		{ label: "Characters with spaces", value: stats.characters },
		{ label: "Characters without spaces", value: stats.charactersNoSpaces },
		{ label: "Sentences", value: stats.sentences },
		{ label: "Paragraphs", value: stats.paragraphs },
		{ label: "Lines", value: stats.lines },
	];

	const copyCounts = async () => {
		const report = [...list.map(({ label, value }) => `${label}: ${value}`), `Reading time: ${readingTime}`, `Speaking time: ${speakingTime}`];
		try {
			await navigator.clipboard.writeText(report.join("\n"));
			toast.success("Counts copied");
		} catch {
			toast.error("The browser blocked copying. Select the counts and copy them by hand.");
		}
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField label="Your text" fieldId="word-counter-text">
							<Textarea
								id="word-counter-text"
								value={text}
								onChange={(event) => setText(event.target.value)}
								className="min-h-52 md:min-h-80"
								placeholder="Type or paste your text. The counts change as you write."
							/>
						</ToolField>
						<div className="flex flex-wrap gap-2">
							<Button type="button" variant="outline" size="sm" onClick={() => setText(SAMPLE)}>
								<FileText className="h-4 w-4" aria-hidden="true" /> Try a sample
							</Button>
							<Button type="button" variant="outline" size="sm" onClick={() => void copyCounts()} disabled={text === ""}>
								<Copy className="h-4 w-4" aria-hidden="true" /> Copy counts
							</Button>
							<Button type="button" variant="ghost" size="sm" onClick={() => setText("")} disabled={text === ""}>
								<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
							</Button>
						</div>
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Type className="h-4 w-4" aria-hidden="true" />} title="Counts" />
						<TextStatGrid stats={list} className="sm:grid-cols-2" />
						<PausedStatus
							message={text === "" ? "" : `${stats.words} words, ${stats.characters} characters, ${stats.sentences} sentences, ${stats.paragraphs} paragraphs`}
						/>
						<ToolField label="A new paragraph starts after" fieldId="word-counter-paragraphs">
							<Select value={mode} onValueChange={(value: ParagraphMode) => setMode(value)}>
								<SelectTrigger id="word-counter-paragraphs" className="w-full" aria-label="A new paragraph starts after">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="line">Every line break</SelectItem>
									<SelectItem value="blank">An empty line</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle icon={<Clock className="h-4 w-4" aria-hidden="true" />} title="Time" />
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-3">
								<p>
									<span className="block text-xs text-(--color-text-secondary)">Reading time</span>
									<span className="text-xl font-semibold tabular-nums">{readingTime}</span>
								</p>
								<ToolField
									label="Reading, words a minute"
									type="number"
									inputMode="numeric"
									min={MIN_WPM}
									max={MAX_WPM}
									value={reading}
									onChange={(event) => setReading(event.target.value)}
									error={readingSpeed === null ? speedError : undefined}
								/>
							</div>
							<div className="space-y-3">
								<p>
									<span className="block text-xs text-(--color-text-secondary)">Speaking time</span>
									<span className="text-xl font-semibold tabular-nums">{speakingTime}</span>
								</p>
								<ToolField
									label="Speaking, words a minute"
									type="number"
									inputMode="numeric"
									min={MIN_WPM}
									max={MAX_WPM}
									value={speaking}
									onChange={(event) => setSpeaking(event.target.value)}
									error={speakingSpeed === null ? speedError : undefined}
								/>
							</div>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
