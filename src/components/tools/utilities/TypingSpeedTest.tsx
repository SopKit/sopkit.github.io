"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Timer } from "lucide-react";
import { DS, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { buildEnglishTest, ENGLISH_PASSAGES } from "@/lib/typing/english-passages";
import { scoreEnglish, type EnglishScore } from "@/lib/typing/english-score";
import { splitTyped, WordAligner, type RefStatus } from "@/lib/typing/hindi-score";
import { splitWords } from "@/lib/typing/hindi-text";

const MINUTES = [1, 2, 5, 10];
const MISTAKES_SHOWN = 40;
const one = (n: number) => n.toFixed(1);
const clock = (seconds: number) => {
	const s = Math.max(0, Math.ceil(seconds));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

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
			className={cn(WORD_STYLES[status], current && "bg-(--color-background-muted) outline-2 outline-offset-1", current && (bad ? "outline-dashed outline-(--color-text-error)" : "outline-(--color-accent)"))}
		>
			{text}
		</span>
	);
});

const Passage = memo(function Passage({ paragraphs, statuses, current, bad }: { paragraphs: string[][]; statuses: RefStatus[]; current: number; bad: boolean }) {
	const box = useRef<HTMLDivElement>(null);
	// Keeps the current word near the top of the box without moving the page.
	useEffect(() => {
		const el = box.current;
		const word = el?.querySelector<HTMLElement>("[data-current]");
		if (!el || !word) return;
		const line = Number.parseFloat(getComputedStyle(el).lineHeight) || 32;
		const target = Math.max(0, word.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - line * 1.2);
		if (Math.abs(el.scrollTop - target) > line * 0.6) el.scrollTop = target;
	}, [current, paragraphs]);

	let index = -1;
	return (
		<div
			ref={box}
			tabIndex={0}
			role="region"
			aria-label="Text to type"
			className="relative max-h-44 overflow-y-auto rounded-(--radius-container) border border-(--color-border) px-4 py-3 text-lg leading-[1.9] focus-visible:outline-2 focus-visible:outline-(--color-accent) sm:text-xl"
		>
			{paragraphs.map((words, p) => (
				<p key={p} className="mb-3 last:mb-0">
					{words.map((word) => {
						index++;
						return (
							<span key={index}>
								<Word text={word} status={statuses[index] ?? "pending"} current={index === current} bad={index === current && bad} />{" "}
							</span>
						);
					})}
				</p>
			))}
		</div>
	);
});

export default function TypingSpeedTest() {
	const [minutes, setMinutes] = useState(1);
	const [passage, setPassage] = useState(ENGLISH_PASSAGES[0].id);
	const [plain, setPlain] = useState(false);
	const [status, setStatus] = useState<"ready" | "running" | "done">("ready");
	const [typed, setTyped] = useState("");
	const [elapsed, setElapsed] = useState(0);
	const [score, setScore] = useState<EnglishScore | null>(null);
	const [notice, setNotice] = useState("");

	const input = useRef<HTMLTextAreaElement>(null);
	const heading = useRef<HTMLHeadingElement>(null);
	const startedAt = useRef(0);
	const phase = useRef<"ready" | "running" | "done">("ready");
	const duration = minutes * 60;

	const paragraphs = useMemo(() => buildEnglishTest(passage, minutes, plain), [passage, minutes, plain]);
	const words = useMemo(() => paragraphs.flat(), [paragraphs]);
	const aligner = useMemo(() => new WordAligner(words), [words]);

	const { done, partial } = splitTyped(typed);
	const doneText = done.join(" ");
	// Depends on finished words only, so the text is not marked again for every key.
	const { statuses, current } = useMemo(() => {
		const marks: RefStatus[] = [];
		let next = 0;
		for (const step of aligner.align(splitWords(doneText))) {
			if (step.kind === "extra") continue;
			marks[step.ref] = step.kind;
			next = step.ref + 1;
		}
		return { statuses: marks, current: next };
	}, [doneText, aligner]);
	const bad = partial !== "" && !(words[current] ?? "").startsWith(partial);

	const reset = useCallback((focus = false) => {
		phase.current = "ready";
		setStatus("ready");
		setTyped("");
		setElapsed(0);
		setScore(null);
		setNotice("");
		if (focus) requestAnimationFrame(() => input.current?.focus());
	}, []);
	const choose = <T,>(set: (value: T) => void) => (value: T) => {
		set(value);
		reset();
	};

	const finish = useCallback(
		(seconds: number) => {
			if (phase.current !== "running") return;
			phase.current = "done";
			const used = Math.max(1, Math.round(seconds * 10) / 10);
			setElapsed(used);
			setScore(scoreEnglish(words, input.current?.value ?? "", used));
			setStatus("done");
			requestAnimationFrame(() => heading.current?.focus());
		},
		[words],
	);

	useEffect(() => {
		if (status !== "running") return;
		const tick = () => {
			const seconds = (performance.now() - startedAt.current) / 1000;
			if (seconds >= duration) finish(duration);
			else setElapsed(seconds);
		};
		const id = setInterval(tick, 200);
		return () => clearInterval(id);
	}, [status, duration, finish]);

	const onType = (value: string) => {
		if (phase.current === "done") return;
		if (phase.current === "ready" && value.trim() !== "") {
			phase.current = "running";
			startedAt.current = performance.now();
			setStatus("running");
		}
		setTyped(value);
	};
	// beforeinput also sees pastes and drops from a phone menu.
	useEffect(() => {
		const box = input.current;
		if (!box) return;
		const guard = (e: InputEvent) => {
			if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") {
				e.preventDefault();
				setNotice("Pasting is switched off here, so the result measures typing.");
			}
		};
		box.addEventListener("beforeinput", guard);
		return () => box.removeEventListener("beforeinput", guard);
	}, []);

	const live = useMemo(() => (status === "running" && elapsed >= 3 ? scoreEnglish(words, typed, elapsed) : null), [status, elapsed, typed, words]);
	const shown = score ?? live;
	const dash = "–";
	const nextPassage = () => {
		const at = ENGLISH_PASSAGES.findIndex((p) => p.id === passage);
		setPassage(ENGLISH_PASSAGES[(at + 1) % ENGLISH_PASSAGES.length].id);
		reset(true);
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Timer className="h-4 w-4" aria-hidden="true" />} title="Set up the test" />
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
					<div className="space-y-1.5">
						<p className="text-sm font-medium">Time in minutes</p>
						<ToolModeTabs ariaLabel="Time in minutes" value={String(minutes)} onValueChange={choose((v: string) => setMinutes(Number(v)))} tabs={MINUTES.map((m) => ({ value: String(m), label: String(m) }))} />
					</div>
					<Choice id="typing-passage" label="Start with" value={passage} onChange={choose(setPassage)} options={ENGLISH_PASSAGES.map((p) => ({ value: p.id, label: p.title }))} />
				</div>
				<SwitchRow id="typing-plain" label="Small letters only" hint="Leaves out capitals and punctuation. Easier, so do not compare it with an exam." checked={plain} onChange={choose(setPlain)} />
			</ToolPanel>
			<ToolPanel>
				<dl className={cn(DS.kpiBar.container, "text-center")}>
					{[
						["Time left", clock(duration - elapsed)],
						["Net speed", shown ? `${one(shown.netWpm)} wpm` : dash],
						["Accuracy", shown ? `${one(shown.letterAccuracy)}%` : dash],
						["Mistakes", shown ? String(shown.errors) : dash],
					].map(([label, value]) => (
						<div key={label} className={DS.kpiBar.item}>
							<dt className={DS.kpiBar.label}>{label}</dt>
							<dd className="text-lg font-bold tabular-nums sm:text-2xl">{value}</dd>
						</div>
					))}
				</dl>
				<Passage paragraphs={paragraphs} statuses={statuses} current={current} bad={bad} />
				<div className="space-y-1.5">
					<Label htmlFor="typing-speed-input">Type the text here</Label>
					<Textarea
						id="typing-speed-input"
						ref={input}
						rows={4}
						value={typed}
						readOnly={status === "done"}
						onChange={(e) => onType(e.target.value)}
						placeholder="The clock starts with your first key"
						spellCheck={false}
						autoComplete="off"
						autoCapitalize="off"
						autoCorrect="off"
						data-gramm="false"
						className="text-lg"
					/>
					{notice && (
						<p role="status" className="text-sm">
							{notice}
						</p>
					)}
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" onClick={() => reset(true)}>
						<RotateCcw className="h-4 w-4" aria-hidden="true" />
						Start over
					</Button>
					<Button type="button" variant="outline" onClick={nextPassage}>
						Next text
					</Button>
					{status === "running" && (
						<Button type="button" variant="outline" onClick={() => finish((performance.now() - startedAt.current) / 1000)}>
							Finish now
						</Button>
					)}
				</div>
			</ToolPanel>
			{score && (
				<ToolPanel>
					<div className="flex items-start justify-between gap-3">
						<h2 ref={heading} tabIndex={-1} className="scroll-mt-24 text-lg font-semibold outline-none">
							{one(score.netWpm)} words per minute, {one(score.letterAccuracy)}% accurate
						</h2>
						<CopyButton
							text={`Typing test, ${clock(score.seconds)}: net ${one(score.netWpm)} wpm, gross ${one(score.grossWpm)} wpm, accuracy ${one(score.letterAccuracy)}%, ${Math.round(score.keysPerHour).toLocaleString("en-US")} key depressions per hour`}
							what="the result"
						/>
					</div>
					{score.seconds < 30 && <p className="text-sm">You typed for less than 30 seconds. Results from very short attempts jump around, so use a longer one to judge yourself.</p>}
					<ul className="space-y-1.5 text-sm">
						<li>
							Gross speed: {score.keystrokes} keystrokes ÷ 5 × 60 ÷ {score.seconds} s = <strong>{one(score.grossWpm)} wpm</strong>
						</li>
						<li>
							Net speed: ({score.keystrokes} ÷ 5 − {score.errors} wrong {score.errors === 1 ? "word" : "words"}) × 60 ÷ {score.seconds} s = <strong>{one(score.netWpm)} wpm</strong>
							{score.netWpm === 0 && score.errors > 0 ? " (never below 0)" : ""}
						</li>
						<li>
							Accuracy: {score.keystrokes - score.letterErrors < 0 ? 0 : score.keystrokes - score.letterErrors} of {score.keystrokes} keystrokes right = <strong>{one(score.letterAccuracy)}%</strong>
						</li>
						<li>
							Key depressions per hour at this pace: <strong>{Math.round(score.keysPerHour).toLocaleString("en-US")}</strong>
						</li>
						<li>
							{score.right} right words, {score.wrong} wrong, {score.missed} missed, {score.extra} extra
							{score.unfinished ? ". The word you were in the middle of is not counted as a mistake." : ""}
						</li>
					</ul>
					{score.mistakes.length > 0 && (
						<div className={DS.panel.divider}>
							<h3 className="mb-2 text-sm font-semibold">Words to look at again</h3>
							<ul className="grid grid-cols-1 gap-x-6 text-sm sm:grid-cols-2">
								{score.mistakes.slice(0, MISTAKES_SHOWN).map((m, i) => (
									<li key={i} className="border-t border-(--color-border) py-1.5 [overflow-wrap:anywhere]">
										{m.kind === "missed" ? (
											<>
												<strong>{m.expected}</strong> was missed
											</>
										) : m.kind === "extra" ? (
											<>
												<strong>{m.typed}</strong> is not in the text
											</>
										) : (
											<>
												<strong>{m.typed}</strong> should be <strong>{m.expected}</strong>
											</>
										)}
									</li>
								))}
							</ul>
							{score.mistakes.length > MISTAKES_SHOWN && <p className="mt-2 text-xs text-(--color-text-secondary)">And {score.mistakes.length - MISTAKES_SHOWN} more.</p>}
						</div>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
