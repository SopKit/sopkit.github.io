"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Delete } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField, ToolModeTabs, DS } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { evaluate, formatAnswer, type AngleUnit } from "@/lib/calculators/scientific";
import CopyResult from "./CopyResult";

interface Key {
	label: string;
	insert: string;
	/** Spoken name when the symbol alone is unclear. */
	name?: string;
}

const FUNCTION_KEYS: Key[] = [
	{ label: "sin", insert: "sin(" },
	{ label: "cos", insert: "cos(" },
	{ label: "tan", insert: "tan(" },
	{ label: "ln", insert: "ln(", name: "natural log" },
	{ label: "log", insert: "log(", name: "log base 10" },
	{ label: "sin⁻¹", insert: "asin(", name: "inverse sine" },
	{ label: "cos⁻¹", insert: "acos(", name: "inverse cosine" },
	{ label: "tan⁻¹", insert: "atan(", name: "inverse tangent" },
	{ label: "√", insert: "√(", name: "square root" },
	{ label: "∛", insert: "∛(", name: "cube root" },
	{ label: "x²", insert: "²", name: "squared" },
	{ label: "xʸ", insert: "^", name: "to the power of" },
	{ label: "n!", insert: "!", name: "factorial" },
	{ label: "nCr", insert: "nCr(", name: "combinations" },
	{ label: ",", insert: ", ", name: "comma" },
	{ label: "π", insert: "π", name: "pi" },
	{ label: "e", insert: "e", name: "Euler's number" },
	{ label: "%", insert: "%", name: "percent" },
	{ label: "(", insert: "(", name: "open bracket" },
	{ label: ")", insert: ")", name: "close bracket" },
];

const HISTORY_LENGTH = 12;

interface Entry {
	id: number;
	expression: string;
	angle: AngleUnit;
	value: number;
}

export default function ScientificCalculator() {
	const [expression, setExpression] = useState("sin(30) + 2^3 + 5!");
	const [angle, setAngle] = useState<AngleUnit>("deg");
	const [history, setHistory] = useState<Entry[]>([]);
	const [submitted, setSubmitted] = useState(false);
	const nextId = useRef(1);
	const caret = useRef<number | null>(null);
	const inputId = "sci-expression";

	const ans = history[0]?.value ?? 0;
	let value: number | null = null;
	let message = "";
	try {
		value = evaluate(expression, { angle, ans });
	} catch (error) {
		message = error instanceof Error ? error.message : "The calculation cannot be read.";
	}

	// Keep the text cursor where the last key was inserted.
	useLayoutEffect(() => {
		const input = document.getElementById(inputId) as HTMLInputElement | null;
		if (input && caret.current !== null && document.activeElement === input) input.setSelectionRange(caret.current, caret.current);
	}, [expression]);

	const edit = (next: string, position: number) => {
		caret.current = position;
		setExpression(next);
		setSubmitted(false);
	};
	const range = (): [number, number] => {
		const input = document.getElementById(inputId) as HTMLInputElement | null;
		const end = expression.length;
		if (!input || document.activeElement !== input) {
			const at = Math.min(caret.current ?? end, end);
			return [at, at];
		}
		return [input.selectionStart ?? end, input.selectionEnd ?? end];
	};
	const insert = (text: string) => {
		const [start, end] = range();
		edit(expression.slice(0, start) + text + expression.slice(end), start + text.length);
	};
	const erase = () => {
		const [start, end] = range();
		if (start !== end) edit(expression.slice(0, start) + expression.slice(end), start);
		else if (start > 0) edit(expression.slice(0, start - 1) + expression.slice(start), start - 1);
	};
	const submit = (event: FormEvent) => {
		event.preventDefault();
		setSubmitted(true);
		if (value === null) return;
		const entry = { id: nextId.current++, expression: expression.trim(), angle, value };
		setHistory((all) => [entry, ...all].slice(0, HISTORY_LENGTH));
	};

	const keyClass = "min-h-11 w-full min-w-0 px-0 font-mono";
	const numberKey = (label: string, text = label, name?: string) => (
		<Button key={label} type="button" variant="outline" className={keyClass} aria-label={name ?? label} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(text)}>
			{label}
		</Button>
	);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolModeTabs
							tabs={[
								{ value: "deg", label: "Degrees" },
								{ value: "rad", label: "Radians" },
							]}
							value={angle}
							onChange={(v) => setAngle(v as AngleUnit)}
							ariaLabel="Angle unit"
						/>
						<form onSubmit={submit} className="space-y-4">
							<ToolField
								label="Calculation"
								fieldId={inputId}
								value={expression}
								onChange={(e) => {
									setExpression(e.target.value);
									setSubmitted(false);
									caret.current = e.target.selectionStart;
								}}
								onSelect={(e) => {
									caret.current = (e.target as HTMLInputElement).selectionStart;
								}}
								autoComplete="off"
								autoCapitalize="none"
								spellCheck={false}
								className="font-mono"
							/>
							<div className="flex items-end justify-between gap-3">
								<output aria-live="polite" htmlFor={inputId} className="min-w-0 break-words text-3xl font-bold tracking-tight">
									{value === null ? "—" : `= ${formatAnswer(value)}`}
								</output>
								<CopyResult text={value === null ? "" : formatAnswer(value).replace(/−/g, "-").replace(/ × 10\^/, "e")} />
							</div>
							<p className="min-h-10 text-sm text-(--color-text-secondary)" role={submitted && message ? "alert" : undefined}>
								{message && <span className={submitted ? "text-(--color-text-error)" : undefined}>{message}</span>}
							</p>

							<div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="group" aria-label="Function keys">
								{FUNCTION_KEYS.map((key) => (
									<Button key={key.label} type="button" variant="ghost" className={cn(keyClass, "bg-(--color-background-muted)")} aria-label={key.name ?? key.label} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(key.insert)}>
										{key.label}
									</Button>
								))}
							</div>
							<div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="group" aria-label="Number keys">
								{["7", "8", "9"].map((d) => numberKey(d))}
								<Button type="button" variant="outline" className={keyClass} aria-label="Delete last character" onMouseDown={(e) => e.preventDefault()} onClick={erase}>
									<Delete className="h-4 w-4" aria-hidden="true" />
								</Button>
								<Button type="button" variant="outline" className={keyClass} aria-label="Clear calculation" onMouseDown={(e) => e.preventDefault()} onClick={() => edit("", 0)}>
									AC
								</Button>
								{["4", "5", "6"].map((d) => numberKey(d))}
								{numberKey("×", " × ", "times")}
								{numberKey("÷", " ÷ ", "divided by")}
								{["1", "2", "3"].map((d) => numberKey(d))}
								{numberKey("+", " + ", "plus")}
								{numberKey("−", " − ", "minus")}
								{numberKey("0")}
								{numberKey(".", ".", "decimal point")}
								{numberKey("Ans", "Ans", "previous answer")}
								<Button type="submit" className="col-span-2 min-h-11 w-full" aria-label="Equals, save to history">
									=
								</Button>
							</div>
						</form>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="History" subtitle="Press = or Enter to keep a result. Cleared when you leave the page." />
						{history.length === 0 ? (
							<p className="text-sm text-(--color-text-secondary)">Nothing saved yet.</p>
						) : (
							<>
								<ul className="space-y-2">
									{history.map((entry) => (
										<li key={entry.id}>
											<button
												type="button"
												onClick={() => {
													setAngle(entry.angle);
													edit(entry.expression, entry.expression.length);
												}}
												className={cn("w-full min-h-11 border border-(--color-border) px-3 py-2 text-left hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent)", DS.radius.lg)}
												aria-label={`Use again: ${entry.expression}`}
											>
												<span className="block break-words font-mono text-xs text-(--color-text-secondary)">{`${entry.expression}${/sin|cos|tan|sec|csc|cot/i.test(entry.expression) ? ` (${entry.angle})` : ""}`}</span>
												<span className="block break-words font-mono text-sm font-semibold">= {formatAnswer(entry.value)}</span>
											</button>
										</li>
									))}
								</ul>
								<Button type="button" variant="outline" size="sm" className="min-h-10" onClick={() => setHistory([])}>
									Clear history
								</Button>
							</>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="You can also type" />
						<ul className="space-y-1.5 text-sm">
							{[
								["17 mod 5", "remainder"],
								["log(8, 2)", "log in base 2"],
								["nPr(5, 2)", "permutations"],
								["1.5e6", "1,500,000"],
								["200 + 10%", "220"],
								["sinh, cosh, tanh, sec, csc, cot, abs, round", ""],
							].map(([code, meaning]) => (
								<li key={code} className="flex flex-wrap justify-between gap-x-3">
									<code className="font-mono text-xs">{code}</code>
									<span className="text-xs text-(--color-text-secondary)">{meaning}</span>
								</li>
							))}
						</ul>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
