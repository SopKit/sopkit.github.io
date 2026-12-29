"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, ResultHeader, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cleanCode, LANGUAGES, MOST_CHARACTERS, mostMissed, nameOf, press, type Progress, score, skipIndent, SNIPPETS, START } from "@/lib/typing/code-typing";

const STORE = "sopkit-code-typing";
const OWN = "Your own code";
const one = (value: number) => value.toFixed(1);

const readBest = (): Record<string, number> => {
	try {
		const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}");
		return saved && typeof saved === "object" ? saved : {};
	} catch {
		return {};
	}
};

export default function DevSpeedChallenge() {
	const [language, setLanguage] = useState("JavaScript");
	const [name, setName] = useState(SNIPPETS[0].name);
	const [own, setOwn] = useState("");
	const [progress, setProgress] = useState<Progress>(START);
	const [startedAt, setStartedAt] = useState<number | null>(null);
	const [finishedAt, setFinishedAt] = useState<number | null>(null);
	const [now, setNow] = useState(0);
	const [slip, setSlip] = useState(false);
	const [focused, setFocused] = useState(false);
	const [best, setBest] = useState<Record<string, number>>({});
	const [record, setRecord] = useState(false);

	const field = useRef<HTMLTextAreaElement>(null);
	const cursor = useRef<HTMLSpanElement>(null);
	const taken = useRef("");

	const texts = SNIPPETS.filter((snippet) => snippet.language === language);
	const code = useMemo(() => (language === OWN ? cleanCode(own) : (SNIPPETS.find((snippet) => snippet.language === language && snippet.name === name) ?? SNIPPETS[0]).code), [language, name, own]);
	const at = progress.at === 0 ? skipIndent(code, 0) : progress.at;
	const done = finishedAt !== null;
	const running = startedAt !== null && !done;

	useEffect(() => setBest(readBest()), []);
	useEffect(() => {
		if (!running) return;
		const timer = setInterval(() => setNow(performance.now()), 500);
		return () => clearInterval(timer);
	}, [running]);
	useEffect(() => {
		if (running) cursor.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
	}, [at, running]);

	const clearField = () => {
		taken.current = "";
		if (field.current) field.current.value = "";
	};

	const reset = (focus = true) => {
		clearField();
		setProgress(START);
		setStartedAt(null);
		setFinishedAt(null);
		setSlip(false);
		setRecord(false);
		if (focus) field.current?.focus();
	};

	const type = (keys: string) => {
		if (done || !keys || !code) return;
		const time = performance.now();
		const start = startedAt ?? time;
		if (startedAt === null) {
			setStartedAt(time);
			setNow(time);
		}
		const next = press(code, { ...progress, at }, keys);
		setProgress(next);
		setSlip(next.wrong > progress.wrong && next.at === at);
		if (next.at < code.length) return;
		setFinishedAt(time);
		if (language === OWN) return;
		const { wpm } = score(next, time - start);
		if (wpm > (best[language] ?? 0)) {
			const kept = { ...best, [language]: Math.round(wpm * 10) / 10 };
			setRecord(best[language] !== undefined);
			setBest(kept);
			try {
				localStorage.setItem(STORE, JSON.stringify(kept));
			} catch {
				// Private windows may refuse to store.
			}
		}
	};

	const result = score(progress, startedAt === null ? 0 : (finishedAt ?? now) - startedAt);
	const waiting = code[at];

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<SelectField
						label="Language"
						value={language}
						onChange={(value) => {
							setLanguage(value);
							setName(SNIPPETS.find((snippet) => snippet.language === value)?.name ?? "");
							reset(false);
						}}
						options={[...LANGUAGES, OWN].map((value) => ({ value, label: value }))}
					/>
					{language !== OWN && (
						<SelectField
							label="Text"
							value={name}
							onChange={(value) => {
								setName(value);
								reset(false);
							}}
							options={texts.map((snippet) => ({ value: snippet.name, label: snippet.name }))}
						/>
					)}
				</div>
				{language === OWN && (
					<ToolField label="Code to type" fieldId="own-code" hint={`Up to ${MOST_CHARACTERS.toLocaleString("en-US")} characters. Tabs become four spaces.`}>
						<Textarea
							id="own-code"
							rows={6}
							spellCheck={false}
							autoCapitalize="off"
							value={own}
							className="font-mono text-sm"
							onChange={(event) => {
								setOwn(event.target.value);
								reset(false);
							}}
						/>
					</ToolField>
				)}
			</ToolPanel>

			<ToolPanel>
				<dl className="flex flex-wrap gap-x-8 gap-y-2 text-(--color-text-primary)">
					{[
						["Speed", `${one(result.wpm)} wpm`],
						["Accuracy", `${one(result.accuracy)}%`],
						["Time", `${one(result.seconds)} s`],
						["Best", language !== OWN && best[language] ? `${one(best[language])} wpm` : "–"],
					].map(([term, value]) => (
						<div key={term}>
							<dt className="text-xs text-(--color-text-secondary)">{term}</dt>
							<dd className="text-lg font-semibold tabular-nums">{value}</dd>
						</div>
					))}
				</dl>

				{code && (
					<div className={`relative rounded-(--radius-container) border bg-(--color-background-muted) ${focused ? "border-(--color-accent) ring-2 ring-(--color-accent)/30" : "border-(--color-border-emphasized)"}`} onPointerDown={(event) => { event.preventDefault(); field.current?.focus(); }}>
						<pre className="max-h-96 overflow-auto p-4 font-mono text-sm leading-7 text-(--color-text-primary) sm:text-base sm:leading-8" aria-hidden="true">
							<span className="opacity-45">{code.slice(0, at)}</span>
							{!done && (
								<span ref={cursor} className={`rounded-(--radius-element) ${slip ? "bg-red-600 text-white" : focused ? "bg-(--color-accent) text-white" : "outline-1 outline-(--color-border-emphasized)"}`}>
									{waiting === "\n" ? "↵" : waiting}
								</span>
							)}
							{waiting === "\n" ? "\n" : ""}
							{code.slice(at + 1)}
						</pre>
						<textarea
							ref={field}
							rows={1}
							aria-label={`Type this code: ${code}`}
							aria-describedby="typing-help"
							spellCheck={false}
							autoCapitalize="none"
							autoCorrect="off"
							autoComplete="off"
							readOnly={done}
							className="absolute bottom-0 left-0 h-px w-px resize-none overflow-hidden text-base opacity-0"
							onFocus={() => setFocused(true)}
							onBlur={() => setFocused(false)}
							onPaste={(event) => event.preventDefault()}
							onDrop={(event) => event.preventDefault()}
							onKeyDown={(event) => {
								if (event.key === "Escape") reset();
							}}
							onInput={(event) => {
								const { value } = event.currentTarget;
								// Phone keyboards send the word so far with every letter. Only the new part counts.
								const fresh = value.startsWith(taken.current) ? value.slice(taken.current.length) : value;
								if ((event.nativeEvent as InputEvent).isComposing) taken.current = value;
								else clearField();
								type(fresh);
							}}
							onCompositionEnd={clearField}
						/>
					</div>
				)}

				<div className="flex flex-wrap items-center justify-between gap-3">
					<div id="typing-help" className="max-w-prose text-sm text-(--color-text-secondary)">
						{focused || done ? "" : "Click the code and start typing. "}A wrong key does not move on: press the right one, no Backspace needed. Indents are filled in after Enter. Esc starts again.
					</div>
					<Button type="button" size="sm" variant="outline" onClick={() => setTimeout(() => reset(), 0)}>
						<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
						Start again
					</Button>
				</div>
				<div role="status" className="sr-only">
					{done ? `Finished: ${one(result.wpm)} words per minute, ${one(result.accuracy)}% accurate` : slip ? `Expected ${nameOf(waiting)}` : ""}
				</div>
			</ToolPanel>

			{done && (
				<ToolPanel>
					<ResultHeader title={record ? `New best in ${language}` : "Result"}>
						<CopyButton text={`Code typing test, ${language}: ${one(result.wpm)} wpm, ${one(result.accuracy)}% accurate, ${one(result.seconds)} s`} label="Copy result" />
					</ResultHeader>
					<div className="text-sm text-(--color-text-primary)">
						{progress.right} right keys ÷ 5 ÷ {one(result.seconds)} s × 60 = <strong>{one(result.wpm)} wpm</strong>, or {Math.round(result.perMinute)} characters a minute. {progress.right} of {progress.right + progress.wrong} key presses were right.
					</div>
					{progress.wrong > 0 ? (
						<div className="space-y-2">
							<div className="text-sm text-(--color-text-secondary)">Characters you missed most</div>
							<ul className="flex flex-wrap gap-2">
								{mostMissed(progress.missed).map(([character, times]) => (
									<li key={character} className="rounded-full border border-(--color-border) px-3 py-1 text-sm text-(--color-text-primary)">
										<code className="font-mono font-semibold">{nameOf(character)}</code> {times}×
									</li>
								))}
							</ul>
						</div>
					) : (
						<div className="text-sm text-(--color-text-secondary)">No wrong key at all.</div>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
