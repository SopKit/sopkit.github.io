"use client";

import { useEffect, useState } from "react";
import { Download, Shuffle, Type } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { MAX_WORDS, matchingWords, pickWords, type WordCase, type WordKind, type WordRequest } from "@/lib/random/words";

const START: WordRequest = { kind: "any", count: "8", startsWith: "", length: "any", letterCase: "lower" };

export default function RandomWordGeneratorTool() {
	const [request, setRequest] = useState<WordRequest>(START);
	const [words, setWords] = useState<string[]>([]);
	const [error, setError] = useState<string | null>(null);
	const [separator, setSeparator] = useState<"line" | "comma">("line");

	const draw = (from: WordRequest) => {
		const result = pickWords(from);
		if ("error" in result) {
			setError(result.error);
			setWords([]);
		} else {
			setError(null);
			setWords(result.words);
		}
	};
	// The first list is drawn in the visitor's browser, not while the page is built.
	useEffect(() => draw(START), []);

	/** Every change shows a fresh list at once. */
	const set = <K extends keyof WordRequest>(key: K, value: WordRequest[K]) => {
		const next = { ...request, [key]: value };
		setRequest(next);
		draw(next);
	};
	const available = matchingWords(request).length;
	const short = words.length > 0 && Number(request.count) > words.length;
	const text = words.join(separator === "line" ? "\n" : ", ");

	const download = () => {
		const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = "random-words.txt";
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<form
							className="space-y-5"
							onSubmit={(e) => {
								e.preventDefault();
								draw(request);
							}}
						>
							<ToolSectionTitle icon={<Type className="h-4 w-4" aria-hidden="true" />} title="Words to draw" />
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<Choice
									id="word-kind"
									label="Kind of word"
									value={request.kind}
									onChange={(v: WordKind) => set("kind", v)}
									options={[
										{ value: "any", label: "Any word" },
										{ value: "noun", label: "Nouns" },
										{ value: "verb", label: "Verbs" },
										{ value: "adjective", label: "Adjectives" },
									]}
								/>
								<ToolField label="How many" type="number" min="1" max={MAX_WORDS} step="1" inputMode="numeric" value={request.count} onChange={(e) => set("count", e.target.value)} />
								<ToolField label="Starts with (optional)" value={request.startsWith} maxLength={6} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="b or st" onChange={(e) => set("startsWith", e.target.value)} />
								<Choice
									id="word-length"
									label="Word length"
									value={request.length}
									onChange={(v: string) => set("length", v)}
									options={[
										{ value: "any", label: "Any length" },
										{ value: "3-4", label: "3 or 4 letters" },
										{ value: "5-5", label: "5 letters" },
										{ value: "6-8", label: "6 to 8 letters" },
										{ value: "9+", label: "9 letters or more" },
									]}
								/>
								<Choice
									id="word-case"
									label="Letters"
									value={request.letterCase}
									onChange={(v: WordCase) => set("letterCase", v)}
									options={[
										{ value: "lower", label: "lower case" },
										{ value: "capital", label: "First Letter Capital" },
										{ value: "upper", label: "UPPER CASE" },
									]}
								/>
								<Choice
									id="word-separator"
									label="Copy as"
									value={separator}
									onChange={setSeparator}
									options={[
										{ value: "line", label: "One per line" },
										{ value: "comma", label: "Separated by commas" },
									]}
								/>
							</div>
							{error && <ErrorText>{error}</ErrorText>}
							<Button type="submit" size="lg" className="min-h-12 w-full">
								<Shuffle className="h-4 w-4" aria-hidden="true" />
								New words
							</Button>
						</form>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title="Your words" subtitle={error ? undefined : `Drawn from ${available.toLocaleString("en-US")} matching words, without repeats.`} />
							<CopyButton text={text} what="the words" />
						</div>
						<ul role="status" aria-label="Random words" className="flex min-h-24 flex-wrap content-start gap-2">
							{words.map((word) => (
								<li key={word} className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-3 py-1.5 text-lg font-semibold">
									{word}
								</li>
							))}
						</ul>
						{short && <p className="text-sm">Only {words.length} words fit these filters, so all of them are shown.</p>}
						<Button type="button" variant="outline" size="sm" onClick={download} disabled={words.length === 0}>
							<Download className="h-4 w-4" aria-hidden="true" />
							Download
						</Button>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
