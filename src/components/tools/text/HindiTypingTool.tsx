"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Languages, Trash2 } from "lucide-react";
import { DS, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { carryPicks, convertPieces, suggestHindi, tokenize, warmUp, type HindiPiece, type Picks } from "@/lib/hindi/phonetic";

const HINDI_FONT =
	'Mangal, "Nirmala UI", "Noto Sans Devanagari", "Kohinoor Devanagari", "Devanagari Sangam MN", "Lohit Devanagari", sans-serif';

const EXAMPLE = "namaste! mera naam Kavita hai. main bharat se hoon.";
/** Above this many words the result is drawn as plain text, so typing stays quick. */
const MARKED_WORDS = 600;

const TRAY: ReadonlyArray<readonly [string, string]> = [
	["Signs", "ा ि ी ु ू ृ े ै ो ौ ॉ ं ँ ः ़ ्"],
	["Vowels", "अ आ इ ई उ ऊ ऋ ए ऐ ओ औ ऑ"],
	["Consonants", "क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह"],
	["Joined and dotted", "क्ष त्र ज्ञ श्र ड़ ढ़ ज़ फ़ ख़ क़ ग़"],
	["Other", "। ॥ ॐ ऽ ₹ ० १ २ ३ ४ ५ ६ ७ ८ ९"],
];

const wordsOf = (text: string) => tokenize(text).filter((t) => t.word >= 0).map((t) => t.typed.toLowerCase());

/** The English-letter word that holds the caret or ends just before it, skipping the space after it. */
function wordAt(pieces: readonly HindiPiece[], caret: number): number {
	let at = 0;
	let last = -1;
	for (const piece of pieces) {
		if (at >= caret && last >= 0) break;
		if (piece.word >= 0) last = piece.word;
		at += piece.typed.length;
		if (at >= caret) break;
	}
	return last;
}

export default function HindiTypingTool() {
	const [text, setText] = useState("");
	const [picks, setPicks] = useState<Picks>([]);
	const [everywhere, setEverywhere] = useState<Record<string, string>>({});
	const [danda, setDanda] = useState(true);
	const [active, setActive] = useState(-1);
	const [copied, setCopied] = useState(false);
	const [error, setError] = useState("");
	const boxRef = useRef<HTMLTextAreaElement>(null);
	const caretAfter = useRef<number | null>(null);

	const pieces = useMemo(() => convertPieces(text, { picks, everywhere, danda }), [text, picks, everywhere, danda]);
	const hindi = useMemo(() => pieces.map((p) => p.hindi).join(""), [pieces]);
	const wordCount = useMemo(() => pieces.reduce((n, p) => n + (p.word >= 0 ? 1 : 0), 0), [pieces]);

	const current = pieces.find((p) => p.word === active && active >= 0);
	const typed = current?.typed ?? "";
	const choices = useMemo(() => {
		if (!current) return [];
		const list = suggestHindi(typed);
		// A spelling picked earlier may not be on the short list for this word.
		return [...(list.includes(current.hindi) || current.hindi === typed ? list : [current.hindi, ...list]), typed];
	}, [current, typed]);
	const sameWord = current ? pieces.filter((p) => p.word >= 0 && p.typed.toLowerCase() === typed.toLowerCase()) : [];
	const usedEverywhere = current ? sameWord.every((p) => p.hindi === current.hindi) && everywhere[typed.toLowerCase()] === current.hindi : false;

	useEffect(() => {
		if (!copied) return;
		const id = window.setTimeout(() => setCopied(false), 2000);
		return () => window.clearTimeout(id);
	}, [copied]);

	// A letter from the tray goes in at the caret, and typing goes on from there.
	useEffect(() => {
		const at = caretAfter.current;
		if (at === null || !boxRef.current) return;
		caretAfter.current = null;
		boxRef.current.focus();
		boxRef.current.setSelectionRange(at, at);
	}, [text]);

	const change = (next: string, caret: number) => {
		const nextPieces = convertPieces(next, { danda });
		setPicks(carryPicks(wordsOf(text), wordsOf(next), picks));
		setText(next);
		setActive(wordAt(nextPieces, caret));
		setError("");
		setCopied(false);
	};

	const pick = (spelling: string) => {
		const next = Array.from({ length: wordCount }, (_, i) => picks[i]);
		next[active] = spelling;
		setPicks(next);
		setCopied(false);
	};

	const pickEverywhere = () => {
		if (!current) return;
		const key = typed.toLowerCase();
		setEverywhere({ ...everywhere, [key]: current.hindi });
		const words = wordsOf(text);
		setPicks(Array.from({ length: wordCount }, (_, i) => (words[i] === key ? undefined : picks[i])));
	};

	const insert = (char: string) => {
		const box = boxRef.current;
		const from = box?.selectionStart ?? text.length;
		const to = box?.selectionEnd ?? text.length;
		caretAfter.current = from + char.length;
		change(text.slice(0, from) + char + text.slice(to), from + char.length);
	};

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(hindi);
			setCopied(true);
			setError("");
		} catch {
			setError("The browser did not allow copying. Select the Hindi text and copy it yourself.");
		}
	};

	const download = () => {
		const url = URL.createObjectURL(new Blob([hindi], { type: "text/plain;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = "hindi-text.txt";
		document.body.append(link);
		link.click();
		link.remove();
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
	};

	const clear = () => {
		setText("");
		setPicks([]);
		setActive(-1);
		setError("");
		boxRef.current?.focus();
	};

	return (
		<ToolShell data-clarity-mask="true">
			<ToolPanel>
				<ToolSectionTitle
					icon={<Languages className="h-4 w-4" aria-hidden="true" />}
					title="Type Hindi in English letters"
					subtitle="Write each word as it sounds: kitab, bharat, kshatriya. It is spelled in Hindi as you type. This changes the script, it does not translate English."
				/>
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
					<div className={DS.field.wrapper}>
						<Label htmlFor="hindi-roman">Type here</Label>
						<Textarea
							id="hindi-roman"
							ref={boxRef}
							value={text}
							onFocus={warmUp}
							onChange={(e) => change(e.target.value, e.target.selectionStart ?? e.target.value.length)}
							onSelect={(e) => setActive(wordAt(pieces, e.currentTarget.selectionStart ?? 0))}
							placeholder="mera bharat mahan hai"
							autoCapitalize="off"
							autoCorrect="off"
							autoComplete="off"
							spellCheck={false}
							className="h-56 text-base leading-relaxed"
						/>
					</div>
					<div className={DS.field.wrapper}>
						<p id="hindi-result-label" className="text-sm font-medium">
							Hindi
						</p>
						{/* Clicking a word is a shortcut; the keyboard way is to put the caret on the word in the typing box. */}
						<div
							role="group"
							aria-labelledby="hindi-result-label"
							lang="hi"
							onClick={(e) => {
								const at = (e.target as HTMLElement).dataset.word;
								if (at !== undefined) setActive(Number(at));
							}}
							style={{ fontFamily: HINDI_FONT }}
							className="h-56 overflow-y-auto whitespace-pre-wrap break-words rounded-(--radius-element) border border-(--color-border) bg-(--color-background-muted) p-3 text-xl leading-loose text-(--color-text-primary)"
						>
							{text === "" ? (
								<span className="text-(--color-text-secondary)">मेरा भारत महान है</span>
							) : wordCount > MARKED_WORDS ? (
								hindi
							) : (
								pieces.map((p, i) =>
									p.word < 0 ? (
										p.hindi
									) : (
										<span
											key={`${i}-${p.word}`}
											data-word={p.word}
											className={cn("cursor-pointer rounded-(--radius-element)", p.word === active && "underline decoration-2 underline-offset-8")}
										>
											{p.hindi}
										</span>
									),
								)
							)}
						</div>
					</div>
				</div>

				<div className="min-h-28 space-y-2 rounded-(--radius-container) border border-(--color-border) p-3">
					{current ? (
						<>
							<p className="text-sm" aria-live="polite">
								<span className="text-(--color-text-secondary)">{typed} is written </span>
								<span lang="hi" className="text-lg font-semibold" style={{ fontFamily: HINDI_FONT }}>
									{current.hindi}
								</span>
							</p>
							<div role="group" aria-label={`Spellings for ${typed}`} className="flex flex-wrap gap-2">
								{choices.map((choice, i) => (
									<Button
										key={choice}
										type="button"
										size="sm"
										variant={choice === current.hindi ? "default" : "outline"}
										aria-pressed={choice === current.hindi}
										aria-label={i === choices.length - 1 ? `Keep ${choice} in English letters` : choice}
										onClick={() => pick(choice)}
										className="min-h-10 text-base"
									>
										<span lang={i === choices.length - 1 ? "en" : "hi"} style={{ fontFamily: i === choices.length - 1 ? undefined : HINDI_FONT }}>
											{choice}
										</span>
									</Button>
								))}
							</div>
							{current.hindi !== suggestHindi(typed)[0] && !usedEverywhere && (
								<Button type="button" size="sm" variant="ghost" className="min-h-9" onClick={pickEverywhere}>
									Use this for every “{typed}”
								</Button>
							)}
						</>
					) : (
						<div className="space-y-2">
							<p className="text-sm text-(--color-text-secondary)">
								When a spelling can be read in more than one way, the choices appear here: kam gives कम and काम. To change an earlier word, click it in the Hindi text or put the
								cursor on it in the typing box.
							</p>
							{text === "" && (
								<Button type="button" size="sm" variant="outline" className="min-h-9" onClick={() => change(EXAMPLE, EXAMPLE.length)}>
									Try an example
								</Button>
							)}
						</div>
					)}
				</div>

				<div className={DS.actionRow}>
					<div className="flex items-center gap-2">
						<Switch id="hindi-danda" aria-label="Full stop types the danda" checked={danda} onCheckedChange={setDanda} />
						<Label htmlFor="hindi-danda">Full stop types ।</Label>
					</div>
					<div className="flex flex-wrap gap-2">
						<Button type="button" size="sm" className="min-h-10" onClick={copy} disabled={hindi === ""}>
							{copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
							{copied ? "Copied" : "Copy Hindi"}
						</Button>
						<Button type="button" size="sm" variant="outline" className="min-h-10" onClick={download} disabled={hindi === ""}>
							<Download className="h-4 w-4" aria-hidden="true" />
							Download .txt
						</Button>
						<Button type="button" size="sm" variant="outline" className="min-h-10" onClick={clear} disabled={text === ""}>
							<Trash2 className="h-4 w-4" aria-hidden="true" />
							Clear
						</Button>
					</div>
				</div>
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Insert a letter or sign" subtitle="It goes in at the cursor in the typing box. Hindi letters there are copied to the result unchanged." />
				<div className="space-y-3">
					{TRAY.map(([name, chars]) => (
						<div key={name} role="group" aria-label={name} className="space-y-1">
							<p className="text-xs text-(--color-text-secondary)">{name}</p>
							<div className="flex flex-wrap gap-1.5">
								{chars.split(" ").map((char) => (
									<button
										key={char}
										type="button"
										lang="hi"
										onClick={() => insert(char)}
										style={{ fontFamily: HINDI_FONT }}
										className="min-h-10 min-w-10 rounded-(--radius-element) border border-(--color-border) bg-(--color-background-card) px-2 text-lg text-(--color-text-primary) hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent)"
									>
										{/^[\u0901-\u0903\u093C\u093E-\u094D]/.test(char) ? `◌${char}` : char}
									</button>
								))}
							</div>
						</div>
					))}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
