"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { BookOpen, FileText, ListOrdered, Trash2 } from "lucide-react";
import { DS, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { PausedStatus } from "@/components/tools/text/TextStatGrid";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { analyseText, readingEaseBand } from "@/lib/text/readability";

const SAMPLE =
	"Your electricity bill has two parts. The first is a fixed charge, which you pay even if the house is empty. The second depends on how much power you use.\n\nNotwithstanding the aforementioned considerations, consumers experiencing unusually high consumption are advised to investigate refrigeration equipment, water-heating installations and inadequately maintained air-conditioning units before requesting a meter examination. Most high bills have a simple cause.";

/** Both Flesch and Gunning worked with samples of about this many words. */
const ENOUGH_WORDS = 100;
const SHOWN_SENTENCES = 3;
const SHOWN_WORDS = 24;

const plain = new Intl.NumberFormat("en-US");

function gradeMeaning(grade: number): string {
	if (grade < 1) return "Below 1st grade level";
	if (grade > 16) return "Graduate level";
	if (grade > 12) return "College level";
	return `About grade ${Math.round(grade)} in a US school`;
}

export default function ReadabilityChecker() {
	const [text, setText] = useState(SAMPLE);
	const deferred = useDeferredValue(text);
	const analysis = useMemo(() => analyseText(deferred), [deferred]);
	const band = analysis ? readingEaseBand(analysis.scores.fleschReadingEase) : null;

	const cards = analysis
		? [
				{ name: "Flesch Reading Ease", score: analysis.scores.fleschReadingEase, meaning: `${band?.label}: ${band?.level}. Higher is easier.` },
				{ name: "Flesch-Kincaid Grade", score: analysis.scores.fleschKincaidGrade, meaning: gradeMeaning(analysis.scores.fleschKincaidGrade) },
				{ name: "Gunning Fog", score: analysis.scores.gunningFog, meaning: gradeMeaning(analysis.scores.gunningFog) },
				{ name: "Coleman-Liau", score: analysis.scores.colemanLiau, meaning: gradeMeaning(analysis.scores.colemanLiau) },
			]
		: [];

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="English text to check" fieldId="readability-text">
					<Textarea
						id="readability-text"
						value={text}
						onChange={(event) => setText(event.target.value)}
						className="min-h-56"
						placeholder="Paste a few paragraphs of English."
					/>
				</ToolField>
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" size="sm" onClick={() => setText(SAMPLE)}>
						<FileText className="h-4 w-4" aria-hidden="true" /> Try a sample
					</Button>
					<Button type="button" variant="ghost" size="sm" onClick={() => setText("")} disabled={text === ""}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
				{!analysis && deferred.trim() !== "" && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						These formulas only work for English. Paste text written in the Latin alphabet.
					</p>
				)}
				{!analysis && deferred.trim() === "" && <p className="text-sm text-(--color-text-secondary)">Paste some text to see its scores.</p>}
			</ToolPanel>

			{analysis && (
				<>
					<ToolPanel>
						<ToolSectionTitle icon={<BookOpen className="h-4 w-4" aria-hidden="true" />} title="Scores" />
						<dl className="grid gap-3 sm:grid-cols-2">
							{cards.map((card) => (
								<div key={card.name} className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-4 py-3">
									<dt className="text-sm font-medium">{card.name}</dt>
									<dd>
										<span className="text-2xl font-semibold tabular-nums">{card.score.toFixed(1)}</span>
										<span className="mt-0.5 block text-xs text-(--color-text-secondary)">{card.meaning}</span>
									</dd>
								</div>
							))}
						</dl>
						<div className={DS.kpiBar.container}>
							{[
								["Words", plain.format(analysis.totals.words)],
								["Sentences", plain.format(analysis.totals.sentences)],
								["Syllables (est.)", plain.format(analysis.totals.syllables)],
								["Words a sentence", (analysis.totals.words / analysis.totals.sentences).toFixed(1)],
							].map(([label, value]) => (
								<div key={label} className={DS.kpiBar.item}>
									<span className={DS.kpiBar.label}>{label}</span>
									<span className={DS.kpiBar.value}>{value}</span>
								</div>
							))}
						</div>
						{analysis.totals.words < ENOUGH_WORDS && (
							<p className="text-xs text-(--color-text-secondary)">
								This is only {analysis.totals.words} {analysis.totals.words === 1 ? "word" : "words"}. One long word can move the scores a lot; {ENOUGH_WORDS} words or more give a steadier result.
							</p>
						)}
						<PausedStatus
							message={`Flesch Reading Ease ${analysis.scores.fleschReadingEase.toFixed(1)}, ${band?.label}. Flesch-Kincaid grade ${analysis.scores.fleschKincaidGrade.toFixed(1)}.`}
						/>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle icon={<ListOrdered className="h-4 w-4" aria-hidden="true" />} title="What to look at first" />
						<div className="space-y-2">
							<h3 className="text-sm font-semibold">Longest sentences</h3>
							<ol className="space-y-2">
								{analysis.longestSentences.slice(0, SHOWN_SENTENCES).map((sentence, index) => (
									<li key={`${index}-${sentence.words}`} className="text-sm leading-relaxed">
										<span className="mr-2 font-semibold tabular-nums">{sentence.words} words</span>
										<span className="break-words text-(--color-text-secondary)">
											{sentence.text.length > 320 ? `${sentence.text.slice(0, 320)}…` : sentence.text}
										</span>
									</li>
								))}
							</ol>
						</div>
						<div className="space-y-2">
							<h3 className="text-sm font-semibold">
								Words of three or more syllables: {plain.format(analysis.totals.complexWords)} ({((100 * analysis.totals.complexWords) / analysis.totals.words).toFixed(0)}% of the text)
							</h3>
							{analysis.hardWords.length > 0 ? (
								<ul className="flex flex-wrap gap-2">
									{analysis.hardWords.slice(0, SHOWN_WORDS).map((entry) => (
										<li key={entry.word} className="max-w-full break-words rounded-full border border-(--color-border) bg-(--color-background-muted) px-3 py-1 text-sm">
											{entry.word}
											{entry.count > 1 && <span className="ml-1 text-xs text-(--color-text-secondary)">× {entry.count}</span>}
										</li>
									))}
									{analysis.hardWords.length > SHOWN_WORDS && (
										<li className="px-1 py-1 text-sm text-(--color-text-secondary)">and {analysis.hardWords.length - SHOWN_WORDS} more</li>
									)}
								</ul>
							) : (
								<p className="text-sm text-(--color-text-secondary)">None. Names and hyphenated words are left out, as in Gunning's method.</p>
							)}
						</div>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
