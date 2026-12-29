"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Copy, GraduationCap, History, Printer, Radio, Square, TableProperties, Volume2 } from "lucide-react";
import { toast } from "sonner";
import {
	DS,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
	ABLE_BAKER,
	CHP_POLICE,
	DIGITS,
	LETTERS,
	QUIZ_LENGTH,
	chartDocument,
	checkQuizAnswer,
	decodeSpelling,
	makeQuiz,
	plainSay,
	renderSpelling,
	spell,
	syllables,
	type DigitStyle,
	type OutputStyle,
	type Pronunciation,
	type QuizCheck,
	type QuizKind,
	type SpelledItem,
	type SymbolStyle,
} from "@/lib/text/nato";
import { cn } from "@/lib/utils";

/** Cards beyond this add nothing on screen; the text result is always whole. */
const MAX_CARDS = 60;

/** Codes are not prose. Astryx names the spell-check switch `hasSpellCheck`. */
const PLAIN_TYPING = { spellCheck: false, hasSpellCheck: false, autoCapitalize: "off", autoCorrect: "off" };

interface SpokenWord {
	id: string;
	text: string;
	/** Longer pause after this word (end of a written word). */
	longPause?: boolean;
}

const canSpeak = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const neverChanges = () => () => undefined;

/**
 * Reads words one at a time so the pace can be stretched between them.
 * Returns the id of the word being spoken, for highlighting.
 */
function useWordSpeaker(pace: number) {
	const supported = useSyncExternalStore(neverChanges, canSpeak, () => true);
	const [speakingId, setSpeakingId] = useState<string | null>(null);
	const [problem, setProblem] = useState("");
	const run = useRef(0);
	const timers = useRef<number[]>([]);
	// Chrome drops the end event if the utterance is garbage collected.
	const current = useRef<SpeechSynthesisUtterance | null>(null);

	const halt = useCallback(() => {
		run.current += 1;
		for (const timer of timers.current) window.clearTimeout(timer);
		timers.current = [];
		current.current = null;
		if ("speechSynthesis" in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
	}, []);

	const stop = useCallback(() => {
		halt();
		setSpeakingId(null);
	}, [halt]);

	useEffect(() => {
		// Some browsers only start loading voices once they are asked for.
		if (canSpeak()) window.speechSynthesis.getVoices();
		return halt;
	}, [halt]);

	const play = useCallback(
		(words: SpokenWord[]) => {
			if (words.length === 0 || !canSpeak()) return;
			halt();
			setProblem("");
			const token = run.current;
			const voices = window.speechSynthesis.getVoices().filter((voice) => /^en/i.test(voice.lang));
			const voice = voices.find((v) => v.default) ?? voices[0];
			const later = (task: () => void, ms: number) => timers.current.push(window.setTimeout(task, ms));

			const say = (index: number) => {
				if (token !== run.current) return;
				const word = words[index];
				if (!word) {
					setSpeakingId(null);
					return;
				}
				const utterance = new SpeechSynthesisUtterance(word.text);
				if (voice) utterance.voice = voice;
				utterance.lang = voice?.lang ?? "en-US";
				utterance.rate = pace;
				let started = false;
				utterance.onstart = () => {
					started = true;
				};
				utterance.onend = () => {
					if (token === run.current) later(() => say(index + 1), (word.longPause ? 700 : 200) / pace);
				};
				const fail = () => {
					if (token !== run.current) return;
					stop();
					setProblem("No speech voice answered. Check that an English text-to-speech voice is installed in your device settings, then reload the page. The written pronunciations still work.");
				};
				utterance.onerror = fail;
				if (index === 0) later(() => !started && fail(), 4000);
				current.current = utterance;
				setSpeakingId(word.id);
				window.speechSynthesis.speak(utterance);
			};
			say(0);
		},
		[halt, pace, stop],
	);

	return { supported, speakingId, problem, play, stop };
}

type Speaker = ReturnType<typeof useWordSpeaker>;

function Say({ value, className }: { value: Pronunciation; className?: string }) {
	return (
		<span className={className}>
			<span className="sr-only">{plainSay(value)}</span>
			<span aria-hidden="true">
				{syllables(value).map((part, i) => (
					<span key={`${part.text}${i}`}>
						{i > 0 && " "}
						<span className={part.stressed ? "font-semibold underline underline-offset-2" : undefined}>{part.text}</span>
					</span>
				))}
			</span>
		</span>
	);
}

async function copyText(text: string, message: string) {
	try {
		await navigator.clipboard.writeText(text);
		toast.success(message);
	} catch {
		toast.error("The browser blocked copying. Select the text and copy it by hand.");
	}
}

export default function NatoPhoneticAlphabet() {
	const [mode, setMode] = useState<"spell" | "decode">("spell");
	const [pace, setPace] = useState(0.9);
	const speaker = useWordSpeaker(pace);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Direction"
				value={mode}
				onValueChange={(value) => {
					speaker.stop();
					setMode(value as "spell" | "decode");
				}}
				tabs={[
					{ value: "spell", label: "Text to code words" },
					{ value: "decode", label: "Code words to text" },
				]}
			/>
			{/* Both stay mounted so switching tabs never loses typed text. */}
			<div hidden={mode !== "spell"}>
				<Speller speaker={speaker} pace={pace} onPaceChange={setPace} />
			</div>
			<div hidden={mode !== "decode"}>
				<Decoder />
			</div>
			<Chart speaker={speaker} />
			<Quiz />
			<OlderAlphabets />
		</ToolShell>
	);
}

function Speller({ speaker, pace, onPaceChange }: { speaker: Speaker; pace: number; onPaceChange: (pace: number) => void }) {
	const [text, setText] = useState("Booking QX-7290");
	const [style, setStyle] = useState<OutputStyle>("spaced");
	const [digits, setDigits] = useState<DigitStyle>("words");
	const [symbols, setSymbols] = useState<SymbolStyle>("name");
	const [capitals, setCapitals] = useState(false);

	const items = useMemo(() => spell(text, { digits, symbols }), [text, digits, symbols]);
	const output = useMemo(() => renderSpelling(items, { style, capitals }), [items, style, capitals]);
	const unknown = useMemo(() => [...new Set(items.filter((item) => item.kind === "unknown").map((item) => item.char))].slice(0, 8), [items]);
	const simplified = useMemo(() => {
		const pairs = new Map<string, string>();
		for (const item of items) if (item.from) pairs.set(item.from, (pairs.get(item.from) ?? "") + item.char);
		// A repeated ß would add up to SSSS, so keep one letter's worth.
		return [...pairs].slice(0, 6).map(([from, to]) => `${from} as ${/^[ßẞæÆœŒþÞ]$/.test(from) ? to.slice(0, 2) : to[0]}`);
	}, [items]);

	const { speakingId, play, stop, supported, problem } = speaker;
	const isReading = speakingId?.startsWith("spell-") ?? false;
	const readAloud = () =>
		play(
			items.flatMap((item, i): SpokenWord[] => {
				if (!item.speak) return [];
				const next = items[i + 1]?.kind;
				return [{ id: `spell-${i}`, text: capitals && item.capital ? `capital ${item.speak}` : item.speak, longPause: next === "space" || next === "newline" }];
			}),
		);

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<ToolField label="Text to spell out" fieldId="nato-text">
						<Textarea
							id="nato-text"
							value={text}
							onChange={(event) => {
								stop();
								setText(event.target.value);
							}}
							className="min-h-20"
							{...PLAIN_TYPING}
							placeholder="A name, booking reference, number plate or email address"
						/>
					</ToolField>
					<Cards items={items} capitals={capitals} speakingId={speakingId} />
					<div className="flex flex-wrap items-center gap-x-4 gap-y-3">
						{isReading ? (
							<Button type="button" onClick={stop}>
								<Square className="h-4 w-4" aria-hidden="true" /> Stop
							</Button>
						) : (
							<Button type="button" onClick={readAloud} disabled={!supported || items.every((item) => !item.speak)}>
								<Volume2 className="h-4 w-4" aria-hidden="true" /> Read aloud
							</Button>
						)}
						<div className="flex min-w-48 flex-1 items-center gap-3 text-sm">
							<span className="shrink-0">Pace {pace.toFixed(1)}×</span>
							<Slider aria-label="Reading pace" value={[pace]} min={0.5} max={1.5} step={0.1} onValueChange={([value]) => onPaceChange(Math.round(value * 10) / 10)} />
						</div>
					</div>
					{!supported && <p className="text-sm text-(--color-text-secondary)">This browser cannot read text aloud. Use the written pronunciation on each card, or open the page in a current version of Chrome, Edge, Safari or Firefox.</p>}
					{problem && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{problem}
						</p>
					)}
					<div className={cn(DS.panel.divider, "space-y-3")}>
						<ToolField label="Code words (result)" fieldId="nato-output">
							<Textarea id="nato-output" value={output} readOnly onChange={() => undefined} className={cn("min-h-28", style !== "spaced" && "min-h-52")} placeholder="The code words appear here as you type" />
						</ToolField>
						{simplified.length > 0 && <p className="text-xs text-(--color-text-secondary)">No code words exist for accented letters, so these are spelled plainly: {simplified.join(", ")}.</p>}
						{unknown.length > 0 && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								No code word for {unknown.join(" ")}. The alphabet covers A to Z and 0 to 9, so these were copied as they are.
							</p>
						)}
						<Button type="button" variant="outline" onClick={() => copyText(output, "Code words copied")} disabled={output === ""}>
							<Copy className="h-4 w-4" aria-hidden="true" /> Copy code words
						</Button>
					</div>
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<ToolSectionTitle title="How to write it out" />
					<ToolField label="Output style" fieldId="nato-style">
						<Select value={style} onValueChange={(value) => setStyle(value as OutputStyle)}>
							<SelectTrigger id="nato-style" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="spaced">On one line: Alfa Bravo</SelectItem>
								<SelectItem value="lines">One per line</SelectItem>
								<SelectItem value="as-in">A as in Alfa</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Digits" fieldId="nato-digits">
						<Select value={digits} onValueChange={(value) => setDigits(value as DigitStyle)}>
							<SelectTrigger id="nato-digits" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="words">Words: Three, Four, Nine</SelectItem>
								<SelectItem value="radio">Radio: Tree, Fower, Niner</SelectItem>
								<SelectItem value="itu">Maritime: Terrathree, Kartefour</SelectItem>
								<SelectItem value="keep">Leave as 3, 4, 9</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Punctuation" fieldId="nato-symbols">
						<Select value={symbols} onValueChange={(value) => setSymbols(value as SymbolStyle)}>
							<SelectTrigger id="nato-symbols" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="name">Say its name: Dash, At, Dot</SelectItem>
								<SelectItem value="keep">Leave the mark as it is</SelectItem>
								<SelectItem value="skip">Leave it out</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<div className="flex items-start gap-3">
						<Switch id="nato-capitals" checked={capitals} onCheckedChange={setCapitals} />
						<div className="min-w-0 space-y-0.5">
							<Label htmlFor="nato-capitals">Announce capitals</Label>
							<p className="text-xs text-(--color-text-secondary)">Says “capital Alfa”, for passwords where case matters.</p>
						</div>
					</div>
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}

function Cards({ items, capitals, speakingId }: { items: SpelledItem[]; capitals: boolean; speakingId: string | null }) {
	// Group by written word so the gaps between words stay visible.
	const words: { item: SpelledItem; index: number }[][] = [[]];
	items.slice(0, MAX_CARDS).forEach((item, index) => {
		if (item.kind === "space" || item.kind === "newline") words.push([]);
		else words[words.length - 1].push({ item, index });
	});
	if (items.length === 0) return <p className="text-sm text-(--color-text-secondary)">Type something above to see its code words.</p>;
	return (
		<div className="space-y-3">
			{words.filter((word) => word.length > 0).map((word) => (
				<ul key={word[0].index} className="grid grid-cols-[repeat(auto-fill,minmax(5.6rem,1fr))] gap-1.5">
					{word.map(({ item, index }) => {
						const active = speakingId === `spell-${index}`;
						return (
							<li
								key={index}
								className={cn(
									"min-w-0 border px-2 py-1.5 text-center rounded-(--radius-element)",
									active ? "border-(--color-accent) bg-(--color-background-muted) outline-2 outline-(--color-accent)" : "border-(--color-border)",
								)}
							>
								<span className="block font-mono text-lg font-semibold leading-tight">{capitals && item.kind === "letter" && !item.capital ? item.char.toLowerCase() : item.char}</span>
								<span className="block break-words text-sm font-medium leading-tight">{item.word}</span>
								{item.say && <Say value={item.say} className="block text-[11px] leading-tight text-(--color-text-secondary)" />}
							</li>
						);
					})}
				</ul>
			))}
			{items.length > MAX_CARDS && <p className="text-xs text-(--color-text-secondary)">Cards show the first {MAX_CARDS} characters. The result below has all of them.</p>}
		</div>
	);
}

function Decoder() {
	const [input, setInput] = useState("juliet Oscar hotel november / wun, too, tree");
	const result = useMemo(() => decodeSpelling(input), [input]);
	return (
		<ToolPanel>
			<ToolField label="Code words to read back" fieldId="nato-words" hint="Commas, line breaks, hyphens and “A as in Alfa” all work. Put / or “space” between words. Alpha, Juliet, Whisky and Niner are understood.">
				<Textarea id="nato-words" value={input} onChange={(event) => setInput(event.target.value)} className="min-h-28" {...PLAIN_TYPING} placeholder="Kilo Lima Seven Two" />
			</ToolField>
			<ToolField label="Text (result)" fieldId="nato-decoded">
				<Textarea id="nato-decoded" value={result.text} readOnly onChange={() => undefined} className="min-h-20 font-mono" placeholder="The text appears here" />
			</ToolField>
			<div role="status" className="space-y-2 text-sm">
				{result.corrections.length > 0 && <p>Read as the nearest code word: {result.corrections.map((c) => `${c.typed} as ${c.word}`).join(", ")}.</p>}
				{result.unknown.length > 0 && (
					<p className="text-(--color-text-error)">
						Not a NATO code word, shown in brackets: {result.unknown.slice(0, 12).join(", ")}
						{result.unknown.length > 12 ? " and more" : ""}. Words such as Adam, Boy or Able belong to other alphabets, listed at the bottom of this tool.
					</p>
				)}
			</div>
			<Button type="button" variant="outline" onClick={() => copyText(result.text, "Text copied")} disabled={result.text === ""}>
				<Copy className="h-4 w-4" aria-hidden="true" /> Copy text
			</Button>
		</ToolPanel>
	);
}

function Chart({ speaker }: { speaker: Speaker }) {
	const frameRef = useRef<HTMLIFrameElement | null>(null);
	useEffect(() => () => frameRef.current?.remove(), []);

	// The chart prints from its own small document, so the rest of the page
	// never reaches the paper.
	const printChart = () => {
		frameRef.current?.remove();
		const frame = document.createElement("iframe");
		frame.title = "Printable NATO phonetic alphabet chart";
		frame.setAttribute("aria-hidden", "true");
		frame.tabIndex = -1;
		frame.style.cssText = "position:fixed;left:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
		frame.onload = () => {
			try {
				frame.contentWindow?.focus();
				frame.contentWindow?.print();
			} catch {
				toast.error("The browser blocked printing. Use its own Print command instead.");
			}
		};
		frame.srcdoc = chartDocument();
		document.body.appendChild(frame);
		frameRef.current = frame;
	};

	return (
		<ToolPanel>
			<div className="flex flex-wrap items-start justify-between gap-3">
				<ToolSectionTitle icon={<TableProperties className="h-4 w-4" aria-hidden="true" />} title="A to Z and 0 to 9 chart" subtitle="ICAO pronunciation. Stress the underlined syllables." />
				<Button type="button" variant="outline" size="sm" onClick={printChart}>
					<Printer className="h-4 w-4" aria-hidden="true" /> Print chart
				</Button>
			</div>
			<div className="grid gap-x-8 gap-y-0 md:grid-cols-2">
				<LetterTable from={0} to={13} speaker={speaker} />
				<LetterTable from={13} to={26} speaker={speaker} />
			</div>
			<table className="w-full text-sm">
				<caption className="pb-2 text-left text-xs text-(--color-text-secondary)">Digits, with the maritime words from the ITU Radio Regulations</caption>
				<thead>
					<tr className="text-left text-xs text-(--color-text-secondary)">
						<th scope="col" className="w-8 py-1 font-medium">#</th>
						<th scope="col" className="py-1 pr-2 font-medium">Word and sound</th>
						<th scope="col" className="py-1 pr-2 font-medium">Maritime word</th>
						<th scope="col" className="w-10 py-1 font-medium">
							<span className="sr-only">Listen</span>
						</th>
					</tr>
				</thead>
				<tbody>
					{DIGITS.map((entry) => (
						<tr key={entry.char} className="border-t border-(--color-border)">
							<th scope="row" className="py-1.5 text-left font-mono text-base font-semibold">{entry.char}</th>
							<td className="py-1.5 pr-2">
								<span className="font-medium">{entry.word}</span>
								<Say value={entry.say[0]} className="block text-xs text-(--color-text-secondary)" />
							</td>
							<td className="py-1.5 pr-2">
								<span>{entry.itu}</span>
								<Say value={entry.ituSay} className="block text-xs text-(--color-text-secondary)" />
							</td>
							<td className="py-1.5 text-right">
								<ListenButton speaker={speaker} id={`chart-${entry.char}`} word={entry.radio} speak={entry.radioSpeak ?? entry.radio} />
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</ToolPanel>
	);
}

function LetterTable({ from, to, speaker }: { from: number; to: number; speaker: Speaker }) {
	return (
		<table className="w-full self-start text-sm">
			<caption className="sr-only">
				Letters {LETTERS[from].char} to {LETTERS[to - 1].char}
			</caption>
			{/* On phones the two halves read as one table, so only the first shows a heading. */}
			<thead className={from > 0 ? "sr-only md:not-sr-only md:table-header-group" : undefined}>
				<tr className="text-left text-xs text-(--color-text-secondary)">
					<th scope="col" className="w-8 py-1 font-medium"><span className="sr-only">Letter</span></th>
					<th scope="col" className="py-1 pr-2 font-medium">Code word</th>
					<th scope="col" className="py-1 pr-2 font-medium">Say</th>
					<th scope="col" className="w-10 py-1 font-medium"><span className="sr-only">Listen</span></th>
				</tr>
			</thead>
			<tbody>
				{LETTERS.slice(from, to).map((entry) => (
					<tr key={entry.char} className="border-t border-(--color-border)">
						<th scope="row" className="w-8 py-1 text-left font-mono text-base font-semibold">{entry.char}</th>
						<td className="w-24 py-1 pr-2 font-medium">{entry.word}</td>
						<td className="py-1 pr-2 text-xs text-(--color-text-secondary)">
							{entry.say.map((say, i) => (
								<span key={say}>
									{i > 0 && " or "}
									<Say value={say} />
								</span>
							))}
						</td>
						<td className="w-10 py-1 text-right">
							<ListenButton speaker={speaker} id={`chart-${entry.char}`} word={entry.word} speak={entry.speak ?? entry.word} />
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
}

function ListenButton({ speaker, id, word, speak }: { speaker: Speaker; id: string; word: string; speak: string }) {
	const active = speaker.speakingId === id;
	return (
		<Button type="button" variant="ghost" size="icon" aria-label={`Hear ${word}`} disabled={!speaker.supported} onClick={() => speaker.play([{ id, text: speak }])}>
			<Volume2 className={cn("h-4 w-4", active && "text-(--color-accent)")} aria-hidden="true" />
		</Button>
	);
}

interface QuizState {
	questions: string[];
	index: number;
	answer: string;
	check: QuizCheck | null;
	missed: string[];
}

function Quiz() {
	const [kind, setKind] = useState<QuizKind>("letters");
	const [quiz, setQuiz] = useState<QuizState | null>(null);
	const inputRef = useRef<HTMLInputElement | null>(null);
	const nextRef = useRef<HTMLButtonElement | null>(null);

	const begin = (questions: string[]) => setQuiz({ questions, index: 0, answer: "", check: null, missed: [] });
	const question = quiz?.questions[quiz.index];
	const answered = Boolean(quiz?.check);

	// Keep the keyboard on the control that comes next.
	useEffect(() => {
		if (question === undefined) return;
		if (answered) nextRef.current?.focus();
		else inputRef.current?.focus();
	}, [question, answered, quiz?.index]);

	const submit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!quiz || question === undefined || quiz.check || quiz.answer.trim() === "") return;
		const check = checkQuizAnswer(question, quiz.answer);
		setQuiz({ ...quiz, check, missed: check.correct ? quiz.missed : [...quiz.missed, question] });
	};

	const finished = quiz !== null && question === undefined;
	const score = quiz ? quiz.questions.length - quiz.missed.length : 0;

	return (
		<ToolPanel>
			<ToolSectionTitle icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />} title="Practice quiz" subtitle={`${QUIZ_LENGTH} questions. Type the code words from memory; small spelling slips still count.`} />
			{(quiz === null || finished) && (
				<div className="space-y-4">
					{finished && quiz && (
						<div role="status" className="space-y-1">
							<p className="text-base font-semibold">
								{score} of {quiz.questions.length} right
							</p>
							{quiz.missed.length > 0 && <p className="text-sm">To revise: {quiz.missed.map((q) => `${q} = ${renderSpelling(spell(q), { style: "spaced" })}`).join("; ")}.</p>}
						</div>
					)}
					<ToolModeTabs
						ariaLabel="Quiz type"
						value={kind}
						onValueChange={(value) => setKind(value as QuizKind)}
						tabs={[
							{ value: "letters", label: "Single letters" },
							{ value: "codes", label: "Codes like KL72" },
						]}
					/>
					<div className="flex flex-wrap gap-2">
						<Button type="button" onClick={() => begin(makeQuiz(kind, Math.random))}>
							{finished ? "New quiz" : "Start quiz"}
						</Button>
						{finished && quiz && quiz.missed.length > 0 && (
							<Button type="button" variant="outline" onClick={() => begin(quiz.missed)}>
								Repeat the {quiz.missed.length} missed
							</Button>
						)}
					</div>
				</div>
			)}
			{quiz && question !== undefined && (
				<form onSubmit={submit} className="space-y-4">
					<p className="text-xs text-(--color-text-secondary)">
						Question {quiz.index + 1} of {quiz.questions.length}
					</p>
					<p className="font-mono text-4xl font-semibold tracking-widest">
						<span className="sr-only">Spell out </span>
						{question}
					</p>
					<ToolField label={question.length === 1 ? "Code word" : "Code words, in order"} fieldId="nato-quiz">
						<Input
							ref={inputRef}
							value={quiz.answer}
							readOnly={answered}
							onChange={(event) => setQuiz({ ...quiz, answer: event.target.value })}
							autoComplete="off"
							autoCapitalize="off"
							autoCorrect="off"
							spellCheck={false}
							className={DS.field.input}
						/>
					</ToolField>
					<div role="status" className="min-h-6 text-sm">
						{quiz.check && (
							<p className={quiz.check.correct ? "text-(--color-text-success)" : "text-(--color-text-error)"}>
								{quiz.check.correct ? (quiz.check.misspelled ? `Right, but the spelling is ${quiz.check.answer}.` : `Right: ${quiz.check.answer}.`) : `Not quite. ${question} is ${quiz.check.answer}.`}
							</p>
						)}
					</div>
					<div className="flex flex-wrap gap-2">
						{answered ? (
							<Button ref={nextRef} type="button" onClick={() => setQuiz({ ...quiz, index: quiz.index + 1, answer: "", check: null })}>
								{quiz.index + 1 === quiz.questions.length ? "See score" : "Next"}
							</Button>
						) : (
							<Button type="submit" disabled={quiz.answer.trim() === ""}>
								Check
							</Button>
						)}
						<Button type="button" variant="ghost" onClick={() => setQuiz(null)}>
							End quiz
						</Button>
					</div>
				</form>
			)}
		</ToolPanel>
	);
}

function OlderAlphabets() {
	return (
		<ToolPanel>
			<ToolSectionTitle
				icon={<History className="h-4 w-4" aria-hidden="true" />}
				title="Older and police alphabets"
				subtitle="Same letters, different words. Bold marks a word shared with the NATO alphabet."
			/>
			<div className="max-h-96 overflow-y-auto focus-visible:outline-2 focus-visible:outline-(--color-accent)" tabIndex={0} role="region" aria-label="Comparison of spelling alphabets">
				<table className="w-full text-xs sm:text-sm">
					<thead className="sticky top-0 bg-(--color-background-card)">
						<tr className="text-left text-xs text-(--color-text-secondary)">
							<th scope="col" className="w-6 py-2 font-medium"><span className="sr-only">Letter</span></th>
							<th scope="col" className="py-2 pr-2 font-medium">NATO</th>
							<th scope="col" className="py-2 pr-2 font-medium">US forces 1941</th>
							<th scope="col" className="py-2 font-medium">California Highway Patrol</th>
						</tr>
					</thead>
					<tbody>
						{LETTERS.map((entry, i) => (
							<tr key={entry.char} className="border-t border-(--color-border)">
								<th scope="row" className="py-1.5 text-left font-mono font-semibold">{entry.char}</th>
								<td className="py-1.5 pr-2">{entry.word}</td>
								<td className={cn("py-1.5 pr-2", ABLE_BAKER[i] === entry.word && "font-bold")}>{ABLE_BAKER[i]}</td>
								<td className={cn("py-1.5", CHP_POLICE[i] === entry.word && "font-bold")}>{CHP_POLICE[i]}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p className="flex items-start gap-2 text-xs text-(--color-text-secondary)">
				<Radio className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
				<span>Police wording differs between departments. This column is the California Highway Patrol radio card of January 2021.</span>
			</p>
		</ToolPanel>
	);
}
