"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Delete, Keyboard, RotateCcw, Square, Timer } from "lucide-react";
import {
	DS,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
	applyKey,
	isOnTheWay,
	keyDef,
	keyLabel,
	LAYOUTS,
	missingCharacters,
	nextPress,
	planKeys,
	pressFromChar,
	WAITING_I,
	type KeyPress,
	type LayoutId,
	type NextPress,
} from "@/lib/typing/hindi-layouts";
import {
	buildCustomParagraphs,
	buildTestParagraphs,
	HINDI_PASSAGES,
	MAX_CUSTOM_WORDS,
} from "@/lib/typing/hindi-passages";
import { scoreAttempt, splitTyped, WordAligner, type RefStatus, type Score } from "@/lib/typing/hindi-score";
import { hasDevanagari, markGraphemes, splitWords } from "@/lib/typing/hindi-text";

type KeyboardMode = "own" | "inscript" | "remington";
type Status = "ready" | "running" | "done";

const TIMERS = [1, 2, 5, 10, 15];
const HINDI_FONT = 'Mangal, "Nirmala UI", "Noto Sans Devanagari", "Kohinoor Devanagari", "Devanagari Sangam MN", "Lohit Devanagari", sans-serif';
const MIN_CUSTOM_WORDS = 3;
const MISTAKES_SHOWN = 60;

const one = (n: number) => n.toFixed(1);

function clock(seconds: number): string {
	const s = Math.max(0, Math.ceil(seconds));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/* Passage                                                             */
/* ------------------------------------------------------------------ */

const WORD_STYLES: Record<RefStatus, string> = {
	pending: "",
	right: "text-(--color-text-success)",
	wrong: "text-(--color-text-error) underline decoration-wavy decoration-1 underline-offset-4",
	missed: "text-(--color-text-warning) underline decoration-dotted decoration-2 underline-offset-4",
};

const Word = memo(function Word({ text, status, current, bad }: { text: string; status: RefStatus; current: boolean; bad: boolean }) {
	return (
		<span
			data-current={current || undefined}
			data-status={status}
			className={cn(
				WORD_STYLES[status],
				current && "bg-(--color-background-muted) outline-2 outline-offset-1",
				current && (bad ? "outline-(--color-text-error) outline-dashed" : "outline-(--color-accent)"),
			)}
		>
			{text}
		</span>
	);
});

const Passage = memo(function Passage({
	paragraphs,
	statuses,
	currentIndex,
	partialBad,
}: {
	paragraphs: string[][];
	statuses: RefStatus[];
	currentIndex: number;
	partialBad: boolean;
}) {
	const boxRef = useRef<HTMLDivElement>(null);

	// Keep the current word on the second line of the box without moving the page.
	useEffect(() => {
		const box = boxRef.current;
		const word = box?.querySelector<HTMLElement>("[data-current]");
		if (!box || !word) return;
		const lineHeight = Number.parseFloat(getComputedStyle(box).lineHeight) || 40;
		const top = word.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
		const target = Math.max(0, top - lineHeight * 1.2);
		if (Math.abs(box.scrollTop - target) > lineHeight * 0.6) box.scrollTop = target;
	}, [currentIndex, paragraphs]);

	let index = -1;
	return (
		<div
			ref={boxRef}
			tabIndex={0}
			role="region"
			aria-label="Passage to type"
			lang="hi"
			style={{ fontFamily: HINDI_FONT }}
			className="relative max-h-44 sm:max-h-52 overflow-y-auto rounded-(--radius-container) border border-(--color-border) px-4 py-3 text-xl sm:text-2xl leading-[1.9] text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)"
		>
			{paragraphs.map((words, p) => (
				<div key={p} className="mb-3 last:mb-0">
					{words.map((word) => {
						index++;
						return (
							<span key={index}>
								<Word
									text={word}
									status={statuses[index] ?? "pending"}
									current={index === currentIndex}
									bad={index === currentIndex && partialBad}
								/>{" "}
							</span>
						);
					})}
				</div>
			))}
		</div>
	);
});

/* ------------------------------------------------------------------ */
/* Keyboard chart                                                      */
/* ------------------------------------------------------------------ */

/** Draws matras on a dotted circle and half letters in their half form. */
function glyph(text: string): string {
	if (text === "र्") return "र्\u25CC";
	if (/^[\u0900-\u0903\u093A-\u093C\u093E-\u094F]/.test(text)) return `\u25CC${text}`;
	if (text.endsWith("\u094D")) return `${text}\u200D`;
	return text;
}

const KEY_BASE =
	"min-w-0 rounded-(--radius-inner) sm:rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-card) text-(--color-text-primary) hover:bg-(--color-background-muted) touch-manipulation select-none";
const KEY_NEXT = "border-(--color-accent) bg-(--color-accent) text-(--color-on-accent) hover:bg-(--color-accent)";

const KeyboardChart = memo(function KeyboardChart({
	layout,
	hint,
	shiftOn,
	onShift,
	onPress,
	onSpace,
	onBackspace,
}: {
	layout: LayoutId;
	hint: NextPress;
	shiftOn: boolean;
	onShift: () => void;
	onPress: (press: KeyPress) => void;
	onSpace: () => void;
	onBackspace: () => void;
}) {
	const hinted = hint && typeof hint === "object" ? hint : null;
	// Keep the caret in the typing box when a key is tapped.
	const hold = (e: React.PointerEvent | React.MouseEvent) => e.preventDefault();
	const wide = "h-11 px-3 text-xs font-medium flex items-center justify-center gap-1.5";
	return (
		<div role="group" aria-label={`${LAYOUTS[layout].name} keyboard`} className="-mx-4 sm:mx-0 space-y-0.5 sm:space-y-1">
			{LAYOUTS[layout].rows.map((row, r) => (
				<div key={r} className={cn("flex gap-0.5 sm:gap-1", r === 2 && "px-[4%]", r === 3 && "px-[8%]")}>
					{row.map((key) => {
						const isNext = hinted?.code === key.code;
						const shifted = shiftOn || (isNext && hinted.shift);
						return (
							<button
								key={key.code}
								type="button"
								tabIndex={-1}
								onPointerDown={hold}
								onMouseDown={hold}
								onClick={() => onPress({ code: key.code, shift: shiftOn })}
								aria-label={`${key.latin}: ${key.base}, with Shift ${key.shift}`}
								className={cn(KEY_BASE, "relative flex-1 h-12 sm:h-14 leading-none", isNext && KEY_NEXT)}
							>
								<span
									aria-hidden="true"
									className={cn(
										"absolute left-1 top-1 hidden sm:block text-[10px] font-mono",
										!isNext && "text-(--color-text-secondary)",
									)}
								>
									{key.latin.toUpperCase()}
								</span>
								<span
									lang="hi"
									aria-hidden="true"
									style={{ fontFamily: HINDI_FONT }}
									className="flex h-full flex-col items-center justify-between py-1 sm:items-end sm:pr-1.5"
								>
									<span className={cn("whitespace-nowrap", shifted ? "text-sm sm:text-lg font-bold" : "text-[11px] sm:text-sm opacity-75")}>
										{glyph(key.shift)}
									</span>
									<span className={cn("whitespace-nowrap", shifted ? "text-[11px] sm:text-sm opacity-75" : "text-sm sm:text-lg font-semibold")}>
										{glyph(key.base)}
									</span>
								</span>
							</button>
						);
					})}
				</div>
			))}
			<div className="flex gap-0.5 sm:gap-1">
				<button
					type="button"
					tabIndex={-1}
					aria-pressed={shiftOn}
					onPointerDown={hold}
					onMouseDown={hold}
					onClick={onShift}
					className={cn(KEY_BASE, wide, (shiftOn || hinted?.shift) && KEY_NEXT)}
				>
					Shift{shiftOn ? " on" : ""}
				</button>
				<button
					type="button"
					tabIndex={-1}
					onPointerDown={hold}
					onMouseDown={hold}
					onClick={onSpace}
					className={cn(KEY_BASE, wide, "flex-1", hint === "space" && KEY_NEXT)}
				>
					Space
				</button>
				<button
					type="button"
					tabIndex={-1}
					onPointerDown={hold}
					onMouseDown={hold}
					onClick={onBackspace}
					className={cn(KEY_BASE, wide, hint === "backspace" && KEY_NEXT)}
				>
					<Delete className="h-4 w-4" aria-hidden="true" />
					Backspace
				</button>
			</div>
		</div>
	);
});

/* ------------------------------------------------------------------ */
/* Result                                                              */
/* ------------------------------------------------------------------ */

function MarkedWord({ text, other }: { text: string; other: string }) {
	return (
		<span lang="hi" style={{ fontFamily: HINDI_FONT }} className="text-lg leading-loose">
			{markGraphemes(text, other).map((part, i) =>
				part.ok ? (
					<span key={i}>{part.text}</span>
				) : (
					<strong key={i} className="text-(--color-text-error) underline decoration-2 underline-offset-4">
						{part.text}
					</strong>
				),
			)}
		</span>
	);
}

function ResultPanel({
	score,
	backspaces,
	layout,
	panelRef,
	onRetry,
	onPractise,
}: {
	score: Score;
	backspaces: number;
	layout: LayoutId | null;
	panelRef: React.RefObject<HTMLHeadingElement | null>;
	onRetry: () => void;
	onPractise: () => void;
}) {
	// Written so that the sum on screen can be checked with a calculator.
	const perMinute = score.seconds % 60 === 0 ? `÷ ${score.seconds / 60} min` : `× 60 ÷ ${score.seconds} s`;
	const shown = score.mistakes.slice(0, MISTAKES_SHOWN);
	const canPractise = score.mistakes.some((m) => m.expected);
	return (
		<ToolPanel>
			<h2 ref={panelRef} tabIndex={-1} className="text-lg font-semibold scroll-mt-24 outline-none">
				Your result
			</h2>
			<dl className={cn(DS.kpiBar.container, "text-center")}>
				{[
					["Gross speed", `${one(score.grossWpm)} wpm`],
					["Net speed", `${one(score.netWpm)} wpm`],
					["Accuracy", `${one(score.accuracy)}%`],
					["Keystrokes", String(score.keystrokes)],
				].map(([label, value]) => (
					<div key={label} className={DS.kpiBar.item}>
						<dt className={DS.kpiBar.label}>{label}</dt>
						<dd className="text-xl sm:text-2xl font-bold text-(--color-text-primary)">{value}</dd>
					</div>
				))}
			</dl>
			<p className="text-sm">
				{score.right} right, {score.wrong} wrong, {score.missed} missed, {score.extra} extra. Backspace pressed {backspaces}{" "}
				{backspaces === 1 ? "time" : "times"}. Time used {clock(score.seconds)}.
				{score.unfinished && " The word you were in the middle of is not counted as a mistake."}
			</p>
			{score.seconds < 30 && (
				<p className="text-sm text-(--color-text-warning)">
					This attempt lasted under 30 seconds. Speeds from very short attempts jump around, so use a longer one to judge yourself.
				</p>
			)}

			<div className={DS.panel.divider}>
				<h3 className="text-sm font-semibold mb-2">How these numbers were worked out</h3>
				<ul className="text-sm space-y-1.5 text-(--color-text-secondary)">
					<li>
						Gross speed: {score.keystrokes} keystrokes ÷ 5 {perMinute} = {one(score.grossWpm)} wpm
					</li>
					<li>
						Net speed: ({score.keystrokes} ÷ 5 − {score.errors} {score.errors === 1 ? "mistake" : "mistakes"}) {perMinute} ={" "}
						{one(score.netWpm)} wpm{score.netWpm === 0 && score.errors > 0 ? " (never below 0)" : ""}
					</li>
					<li>
						Accuracy: {score.right} right words ÷ {score.typedWords} typed words = {one(score.accuracy)}%
					</li>
					<li>
						By CPCT&apos;s own formula, which counts whole words: {score.typedWords} typed {perMinute} = {one(score.cpctGross)}{" "}
						GWPM, and {score.right} right {perMinute} = <strong className="text-(--color-text-primary)">{one(score.cpctNet)} NWPM</strong>
					</li>
				</ul>
			</div>

			<div className={DS.panel.divider}>
				<h3 className="text-sm font-semibold mb-2">Words to look at again ({score.mistakes.length})</h3>
				{score.mistakes.length === 0 ? (
					<p className="text-sm">{score.typedWords > 0 ? "No mistakes in this attempt." : "Nothing was typed."}</p>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">In the passage</th>
									<th scope="col" className="py-2 pr-3 font-medium">You typed</th>
									{layout && <th scope="col" className="py-2 font-medium">Keys on {LAYOUTS[layout].name}</th>}
								</tr>
							</thead>
							<tbody>
								{shown.map((m, i) => (
									<tr key={i} className="border-t border-(--color-border) align-top">
										<td className="py-1 pr-3">
											{m.expected ? <MarkedWord text={m.expected} other={m.typed || m.expected} /> : <span className="text-(--color-text-secondary)">not in passage</span>}
										</td>
										<td className="py-1 pr-3">
											{m.typed ? <MarkedWord text={m.typed} other={m.expected} /> : <span className="text-(--color-text-secondary)">missed</span>}
										</td>
										{layout && (
											<td className="py-2 font-mono text-xs">
												{(m.expected && planKeys(layout, m.expected)?.map((k) => keyLabel(layout, k)).join(" ")) || "–"}
											</td>
										)}
									</tr>
								))}
							</tbody>
						</table>
						{score.mistakes.length > shown.length && (
							<p className="mt-2 text-xs text-(--color-text-secondary)">
								Showing the first {shown.length} of {score.mistakes.length}.
							</p>
						)}
					</div>
				)}
			</div>
			<div className="flex flex-wrap gap-2">
				<Button type="button" onClick={onRetry}>
					<RotateCcw className="h-4 w-4" aria-hidden="true" />
					Try again
				</Button>
				{canPractise && (
					<Button type="button" variant="outline" onClick={onPractise}>
						Practise these words
					</Button>
				)}
			</div>
		</ToolPanel>
	);
}

/* ------------------------------------------------------------------ */
/* Tool                                                                */
/* ------------------------------------------------------------------ */

export default function HindiTypingTest() {
	const [minutes, setMinutes] = useState(1);
	const [keyboard, setKeyboard] = useState<KeyboardMode>("inscript");
	/** Remington only: ि before its letter and र् after, as on a typewriter. */
	const [iFirst, setIFirst] = useState(true);
	const [source, setSource] = useState<"ready" | "custom">("ready");
	const [passageId, setPassageId] = useState(HINDI_PASSAGES[0].id);
	const [customText, setCustomText] = useState("");
	const [allowBackspace, setAllowBackspace] = useState(true);
	const [showHints, setShowHints] = useState(true);

	const [status, setStatus] = useState<Status>("ready");
	const [typed, setTyped] = useState("");
	const [elapsed, setElapsed] = useState(0);
	const [shiftOn, setShiftOn] = useState(false);
	const [backspaces, setBackspaces] = useState(0);
	const [result, setResult] = useState<Score | null>(null);
	const [notice, setNotice] = useState("");
	const [announcement, setAnnouncement] = useState("");

	const boxRef = useRef<HTMLTextAreaElement>(null);
	const resultRef = useRef<HTMLHeadingElement>(null);
	const startedAt = useRef(0);
	const statusRef = useRef<Status>("ready");
	const touchedKeyboard = useRef(false);

	const layout: LayoutId | null = keyboard === "own" ? null : keyboard === "remington" && iFirst ? "typewriter" : keyboard;
	const duration = minutes * 60;

	// Phones have a Hindi keyboard of their own that beats tapping a 47-key chart.
	useEffect(() => {
		const phone = window.matchMedia("(pointer: coarse) and (max-width: 640px)").matches;
		if (phone && !touchedKeyboard.current) setKeyboard("own");
	}, []);

	const customWords = useMemo(() => splitWords(customText).length, [customText]);
	const customError =
		source !== "custom"
			? null
			: customWords === 0
				? "empty"
				: !hasDevanagari(customText)
					? "There are no Devanagari letters in this text. If it looks like fgUnh, it is Kruti Dev text, which this test cannot use: convert it to Unicode first."
					: customWords < MIN_CUSTOM_WORDS
						? `Add at least ${MIN_CUSTOM_WORDS} words.`
						: null;

	const paragraphs = useMemo(() => {
		if (source === "ready") return buildTestParagraphs(passageId, minutes).map(splitWords);
		return customError ? [] : buildCustomParagraphs(splitWords(customText).join(" "), minutes).map(splitWords);
	}, [source, passageId, minutes, customText, customError]);

	const referenceWords = useMemo(() => paragraphs.flat(), [paragraphs]);
	const aligner = useMemo(() => new WordAligner(referenceWords), [referenceWords]);

	const lacking = useMemo(
		() => (layout && source === "custom" && !customError ? missingCharacters(layout, customText) : []),
		[layout, source, customText, customError],
	);

	const { doneText, partial } = useMemo(() => {
		const { done, partial } = splitTyped(typed);
		return { doneText: done.join(" "), partial };
	}, [typed]);
	// Depends on finished words only, so the passage is not redrawn for every key.
	const { statuses, currentIndex } = useMemo(() => {
		const marks: RefStatus[] = [];
		let next = 0;
		for (const step of aligner.align(splitWords(doneText))) {
			if (step.kind === "extra") continue;
			marks[step.ref] = step.kind;
			next = step.ref + 1;
		}
		return { statuses: marks, currentIndex: next };
	}, [doneText, aligner]);
	const expected = referenceWords[currentIndex] ?? "";
	const partialBad = useMemo(() => partial !== "" && !isOnTheWay(layout, partial, expected), [layout, partial, expected]);

	const live = useMemo(
		() => (status === "running" && elapsed >= 3 ? scoreAttempt({ referenceWords, typed, seconds: elapsed, onTheWay: (p, e) => isOnTheWay(layout, p, e) }, aligner) : null),
		[status, elapsed, typed, referenceWords, aligner, layout],
	);

	const hint: NextPress = layout && showHints && status !== "done" && expected ? nextPress(layout, partial, expected) : null;

	const reset = useCallback((focus = false) => {
		statusRef.current = "ready";
		setStatus("ready");
		setTyped("");
		setElapsed(0);
		setBackspaces(0);
		setShiftOn(false);
		setResult(null);
		setNotice("");
		setAnnouncement("");
		if (boxRef.current) {
			boxRef.current.value = "";
			if (focus) boxRef.current.focus();
		}
	}, []);

	const finish = useCallback(
		(seconds: number) => {
			if (statusRef.current !== "running") return;
			statusRef.current = "done";
			const used = Math.max(0.1, Math.round(seconds * 10) / 10);
			const score = scoreAttempt({
				referenceWords,
				typed: boxRef.current?.value ?? "",
				seconds: used,
				onTheWay: (p, e) => isOnTheWay(layout, p, e),
			});
			setElapsed(used);
			setResult(score);
			setStatus("done");
			setAnnouncement(`Test finished. Net speed ${one(score.netWpm)} words per minute, accuracy ${one(score.accuracy)} percent.`);
			requestAnimationFrame(() => resultRef.current?.focus());
		},
		[referenceWords, layout],
	);

	useEffect(() => {
		if (status !== "running") return;
		const tick = () => {
			const seconds = (performance.now() - startedAt.current) / 1000;
			if (seconds >= duration) finish(duration);
			else setElapsed(seconds);
		};
		const id = window.setInterval(tick, 200);
		return () => window.clearInterval(id);
	}, [status, duration, finish]);

	const minuteLeft = status === "running" && duration > 60 && duration - elapsed <= 60;
	const onText = useCallback(
		(value: string) => {
			if (statusRef.current === "done") return;
			if (statusRef.current === "ready" && value.trim() !== "") {
				startedAt.current = performance.now();
				statusRef.current = "running";
				setStatus("running");
				setAnnouncement("Test started.");
			}
			setTyped(value);
			// The whole text is typed: stop the clock there.
			const { done, partial } = splitTyped(value);
			if (done.length + 1 >= referenceWords.length || partial === "") {
				const all = partial ? [...done, partial] : done;
				const steps = aligner.align(all);
				const last = steps[steps.length - 1];
				const reachedEnd = last && last.kind !== "extra" && last.ref === referenceWords.length - 1;
				if (reachedEnd && (partial === "" || last.kind === "right")) {
					finish(Math.min(duration, (performance.now() - startedAt.current) / 1000));
				}
			}
		},
		[aligner, referenceWords, duration, finish],
	);

	/** Replaces the selection (or the text just before the caret) in the typing box. */
	const edit = useCallback(
		(change: (before: string) => string | null) => {
			const box = boxRef.current;
			if (!box || box.readOnly || box.disabled) return;
			const start = box.selectionStart ?? box.value.length;
			const end = box.selectionEnd ?? start;
			const from = Math.max(0, start - 16);
			const next = change(box.value.slice(from, start));
			if (next === null) return;
			box.setRangeText(next, from, end, "end");
			box.scrollTop = box.scrollHeight;
			onText(box.value);
		},
		[onText],
	);

	const pressKey = useCallback(
		(press: KeyPress) => {
			if (!layout) return;
			edit((before) => applyKey(layout, before, press));
			setShiftOn(false);
		},
		[edit, layout],
	);

	const typeSpace = useCallback(() => edit((before) => `${before} `), [edit]);

	const eraseOne = useCallback(() => {
		if (!allowBackspace) {
			setNotice("Backspace is switched off. Turn on Allow Backspace to correct mistakes.");
			return;
		}
		if (!boxRef.current?.value) return;
		setBackspaces((n) => n + 1);
		edit((before) => (before.endsWith(WAITING_I) ? before.slice(0, -WAITING_I.length) : Array.from(before).slice(0, -1).join("")));
	}, [allowBackspace, edit]);

	// beforeinput sees every edit, including phone keyboards that send no key events.
	useEffect(() => {
		const box = boxRef.current;
		if (!box) return;
		const onBeforeInput = (e: InputEvent) => {
			if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") {
				e.preventDefault();
				setNotice("Pasting is switched off in the typing box. To use your own passage, choose Your own text above.");
			} else if (e.inputType.startsWith("delete")) {
				if (allowBackspace) {
					if (box.value) setBackspaces((n) => n + 1);
				} else {
					e.preventDefault();
					setNotice("Backspace is switched off. Turn on Allow Backspace to correct mistakes.");
				}
			}
		};
		box.addEventListener("beforeinput", onBeforeInput);
		return () => box.removeEventListener("beforeinput", onBeforeInput);
	}, [allowBackspace]);

	const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (!layout || e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
		const box = e.currentTarget;
		// A waiting ि is two characters, the sign and its dotted circle: Backspace removes both.
		if (e.key === "Backspace" && box.selectionStart === box.selectionEnd && box.value.slice(0, box.selectionStart).endsWith(WAITING_I)) {
			e.preventDefault();
			eraseOne();
			return;
		}
		const press: KeyPress | null = keyDef(layout, e.code)
			? { code: e.code, shift: e.shiftKey || shiftOn }
			: e.code === "" && e.key.length === 1
				? pressFromChar(layout, e.key)
				: null;
		if (!press) return;
		e.preventDefault();
		pressKey(press);
	};

	const latinTyped = keyboard === "own" && status !== "done" && /[A-Za-z]{3}/.test(typed) && !/[A-Za-z]/.test(expected);

	const change = <T,>(set: (v: T) => void) => (value: T) => {
		set(value);
		reset();
	};

	const practise = () => {
		if (!result) return;
		const words = [...new Set(result.mistakes.map((m) => m.expected).filter(Boolean))];
		setCustomText(Array.from({ length: 3 }, () => words.join(" ")).join(" "));
		setSource("custom");
		reset(true);
	};

	const stats = result ?? live;
	const timeLeft = duration - elapsed;
	const canType = referenceWords.length > 0;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Timer className="h-4 w-4" aria-hidden="true" />} title="Set up the test" />
				<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
					<div className="space-y-1.5">
						<p className="text-sm font-medium">Time in minutes</p>
						<ToolModeTabs
							ariaLabel="Time in minutes"
							value={String(minutes)}
							onChange={change((v: string) => setMinutes(Number(v)))}
							tabs={TIMERS.map((m) => ({ value: String(m), label: String(m) }))}
						/>
					</div>
					<div className="space-y-1.5">
						<p className="text-sm font-medium">Keyboard</p>
						<ToolModeTabs
							ariaLabel="Keyboard"
							value={keyboard}
							onChange={(v) => {
								touchedKeyboard.current = true;
								setKeyboard(v as KeyboardMode);
								reset();
							}}
							tabs={[
								{ value: "own", label: "My own" },
								{ value: "inscript", label: "Inscript" },
								{ value: "remington", label: "Remington" },
							]}
						/>
					</div>
				</div>
				<p className="text-xs text-(--color-text-secondary)">
					{keyboard === "own"
						? "Type with the Hindi keyboard already set up on this device. Any Unicode layout works, including phonetic ones."
						: keyboard === "inscript"
							? "Your English keyboard types Inscript inside the box below. Nothing to install."
							: "Remington GAIL in Unicode: your English keyboard types it inside the box below. Nothing to install."}
				</p>
				{keyboard === "remington" && (
					<div className="flex items-start gap-2">
						<Switch id="hindi-i-first" checked={iFirst} onCheckedChange={change(setIFirst)} />
						<div className="space-y-0.5">
							<Label htmlFor="hindi-i-first">Typewriter order (ि before its letter)</Label>
							<p className="text-xs text-(--color-text-secondary)">
								{iFirst
									? "किताब is F D R K C, and र् comes after its letter: the order of Kruti Dev and of Hindi Indic Input 3."
									: "किताब is D F R K C, and र् comes before its letter: the order of the Remington GAIL keyboard by SIL."}
							</p>
						</div>
					</div>
				)}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
					<div className="space-y-1.5">
						<p className="text-sm font-medium">Text</p>
						<ToolModeTabs
							ariaLabel="Text to type"
							value={source}
							onChange={change((v: string) => setSource(v as "ready" | "custom"))}
							tabs={[
								{ value: "ready", label: "Ready passages" },
								{ value: "custom", label: "Your own text" },
							]}
						/>
					</div>
					{source === "ready" && (
						<div className="space-y-1.5">
							<Label htmlFor="hindi-passage">Passage</Label>
							<Select value={passageId} onValueChange={change(setPassageId)}>
								<SelectTrigger id="hindi-passage" className="w-full">
									<SelectValue placeholder="Passage" />
								</SelectTrigger>
								<SelectContent>
									{HINDI_PASSAGES.map((p) => (
										<SelectItem key={p.id} value={p.id}>
											{`${p.title} (${p.level})`}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					)}
				</div>
				{source === "custom" && (
					<div className="space-y-2">
						<Label htmlFor="hindi-custom">Your Hindi passage (Unicode)</Label>
						<Textarea
							id="hindi-custom"
							lang="hi"
							rows={4}
							value={customText}
							onChange={(e) => {
								setCustomText(e.target.value);
								reset();
							}}
							placeholder="यहाँ अपना हिंदी गद्यांश चिपकाएँ"
							className="min-h-24"
						/>
						<p className="text-xs text-(--color-text-secondary)">
							{customWords} words. {customWords > MAX_CUSTOM_WORDS ? `Only the first ${MAX_CUSTOM_WORDS} are used. ` : ""}
							A short text repeats until the time is up.
						</p>
						{customError && customWords > 0 && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{customError}
							</p>
						)}
						{lacking.length > 0 && layout && (
							<div role="alert" className="space-y-2 text-sm text-(--color-text-warning)">
								<p>
									{LAYOUTS[layout].name} has no key for: <span className="font-mono">{lacking.join(" ")}</span>. Remove them, or switch
									Keyboard to My own.
								</p>
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={() => {
										setCustomText((text) => Array.from(text.normalize("NFC")).filter((ch) => !lacking.includes(ch)).join(""));
										reset();
									}}
								>
									Remove these characters
								</Button>
							</div>
						)}
					</div>
				)}
				<div className="flex flex-wrap gap-x-6 gap-y-3">
					<div className="flex items-center gap-2">
						<Switch id="hindi-backspace" checked={allowBackspace} onCheckedChange={change(setAllowBackspace)} />
						<Label htmlFor="hindi-backspace">Allow Backspace</Label>
					</div>
					{layout && (
						<div className="flex items-center gap-2">
							<Switch id="hindi-hints" checked={showHints} onCheckedChange={setShowHints} />
							<Label htmlFor="hindi-hints">Show the next key</Label>
						</div>
					)}
				</div>
			</ToolPanel>

			{result && (
				<ResultPanel
					score={result}
					backspaces={backspaces}
					layout={layout}
					panelRef={resultRef}
					onRetry={() => reset(true)}
					onPractise={practise}
				/>
			)}

			<ToolPanel>
				<div className={DS.kpiBar.container}>
					{[
						["Time left", clock(timeLeft)],
						["Gross", stats ? `${one(stats.grossWpm)} wpm` : "–"],
						["Net", stats ? `${one(stats.netWpm)} wpm` : "–"],
						["Accuracy", stats && stats.typedWords > 0 ? `${one(stats.accuracy)}%` : "–"],
					].map(([label, value]) => (
						<div key={label} className={DS.kpiBar.item}>
							<span className={DS.kpiBar.label}>{label}</span>
							<span className="text-base sm:text-lg font-bold tabular-nums">{value}</span>
						</div>
					))}
				</div>
				<p className="sr-only" aria-live="polite">
					{minuteLeft ? "One minute left." : announcement}
				</p>

				{canType ? (
					<Passage paragraphs={paragraphs} statuses={statuses} currentIndex={status === "done" ? -1 : currentIndex} partialBad={partialBad} />
				) : (
					<p className="text-sm text-(--color-text-secondary)">
						{customWords === 0 ? "Paste or type a Hindi passage above and it will appear here." : "Fix the passage above to start."}
					</p>
				)}

				<div className="space-y-1.5">
					<Label htmlFor="hindi-typing-box">Type here. The clock starts with your first key.</Label>
					<Textarea
						id="hindi-typing-box"
						ref={boxRef}
						defaultValue=""
						lang="hi"
						rows={3}
						readOnly={status === "done"}
						disabled={!canType}
						inputMode={layout ? "none" : "text"}
						autoComplete="off"
						autoCorrect="off"
						autoCapitalize="off"
						spellCheck={false}
						data-gramm="false"
						onKeyDown={onKeyDown}
						onInput={(e) => onText(e.currentTarget.value)}
						style={{ fontFamily: HINDI_FONT }}
						className="min-h-24 text-xl sm:text-xl leading-relaxed"
					/>
				</div>

				{latinTyped && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						Your keyboard is typing English letters. Switch this device to a Hindi keyboard, or choose Inscript or Remington above.
					</p>
				)}
				{notice && (
					<p role="status" className="text-sm text-(--color-text-warning)">
						{notice}
					</p>
				)}

				<div className="flex flex-wrap items-center gap-2">
					<Button type="button" variant="outline" onClick={() => reset(true)}>
						<RotateCcw className="h-4 w-4" aria-hidden="true" />
						Restart
					</Button>
					<Button
						type="button"
						variant="outline"
						disabled={status !== "running"}
						onClick={() => finish(Math.min(duration, (performance.now() - startedAt.current) / 1000))}
					>
						<Square className="h-4 w-4" aria-hidden="true" />
						Finish now
					</Button>
					<p className="basis-full sm:basis-auto text-xs text-(--color-text-secondary) flex flex-wrap gap-x-3">
						<span className={WORD_STYLES.right}>right</span>
						<span className={WORD_STYLES.wrong}>wrong</span>
						<span className={WORD_STYLES.missed}>missed</span>
					</p>
				</div>
			</ToolPanel>

			{layout && (
				<ToolPanel>
					<ToolSectionTitle
						icon={<Keyboard className="h-4 w-4" aria-hidden="true" />}
						title={`${LAYOUTS[layout].name} layout`}
						subtitle="Bottom letter: the key alone. Top letter: the key with Shift. You can also click or tap the keys."
					/>
					{showHints && status !== "done" && expected && (
						<p className="text-sm">
							Next key:{" "}
							<strong className="font-mono">
								{hint === "space" ? "Space" : hint === "backspace" ? "Backspace" : hint ? keyLabel(layout, hint) : "not on this layout"}
							</strong>
						</p>
					)}
					<KeyboardChart
						layout={layout}
						hint={hint}
						shiftOn={shiftOn}
						onShift={() => setShiftOn((on) => !on)}
						onPress={pressKey}
						onSpace={typeSpace}
						onBackspace={eraseOne}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
