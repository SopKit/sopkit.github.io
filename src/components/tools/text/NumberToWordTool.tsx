"use client";

import { useState } from "react";
import { ToolShell, ToolPanel, ToolSectionTitle, ToolField, ToolModeTabs, DS } from "@/components/tools/shared/design-system";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CURRENCIES, applyCase, groupDigits, moneyWords, numberWords, parseFigure, type LetterCase, type NumberSystem } from "@/lib/calculators/number-words";
import { cn } from "@/lib/utils";
import CopyResult from "../calculators/CopyResult";

type SystemChoice = "auto" | NumberSystem;

const CASES: { value: LetterCase; label: string }[] = [
	{ value: "title", label: "Title Case" },
	{ value: "sentence", label: "Sentence case" },
	{ value: "lower", label: "lower case" },
	{ value: "upper", label: "CAPITALS" },
];

export default function NumberToWordTool() {
	const [mode, setMode] = useState("money");
	const [input, setInput] = useState("123456.50");
	const [code, setCode] = useState("INR");
	const [system, setSystem] = useState<SystemChoice>("auto");
	const [letterCase, setLetterCase] = useState<LetterCase>("title");
	const [useAnd, setUseAnd] = useState(false);

	const currency = CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
	const money = mode === "money";

	let results: { label: string; text: string }[] = [];
	let error = "";
	let negative = false;
	try {
		const figure = parseFigure(input);
		negative = figure.negative;
		const sign = figure.negative ? "−" : "";
		if (money) {
			const used = system === "auto" ? currency.system : system;
			const words = moneyWords(figure, currency, { system: used, useAnd });
			const cents = currency.subOne === null ? "" : `.${figure.decimals.replace(/0+$/, "").padEnd(2, "0")}`;
			results = [
				{ label: "Cheque line", text: applyCase(words.cheque, letterCase) },
				{ label: "Plain amount", text: applyCase(words.plain, letterCase) },
				{ label: "In figures", text: `${sign}${groupDigits(figure.whole, used)}${cents}` },
			];
		} else {
			const both: NumberSystem[] = system === "auto" ? ["international", "indian"] : [system];
			results = both.map((s) => ({
				label: `${s === "indian" ? "Indian system" : "International system"} (${sign}${groupDigits(figure.whole, s)}${figure.decimals ? `.${figure.decimals}` : ""})`,
				text: applyCase(numberWords(figure, { system: s, useAnd }), letterCase),
			}));
		}
	} catch (e) {
		error = e instanceof Error ? e.message : "That number could not be read.";
	}

	return (
		<ToolShell>
			<ToolModeTabs
				tabs={[
					{ value: "money", label: "Money or cheque" },
					{ value: "number", label: "Plain number" },
				]}
				value={mode}
				onChange={setMode}
				ariaLabel="What to write out"
			/>
			<ToolPanel>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label={money ? "Amount" : "Number"} inputMode="decimal" autoComplete="off" value={input} onChange={(e) => setInput(e.target.value)} hint="Commas and a currency sign are fine." />
					{money && (
						<ToolField label="Currency" fieldId="words-currency">
							<Select value={code} onValueChange={setCode}>
								<SelectTrigger id="words-currency" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{CURRENCIES.map((c) => (
										<SelectItem key={c.code} value={c.code}>{c.label}</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
					)}
					<ToolField label="Counting system" fieldId="words-system">
						<Select value={system} onValueChange={(v) => setSystem(v as SystemChoice)}>
							<SelectTrigger id="words-system" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="auto">{money ? "Match the currency" : "Show both"}</SelectItem>
								<SelectItem value="indian">Lakh and crore</SelectItem>
								<SelectItem value="international">Thousand, million, billion</SelectItem>
							</SelectContent>
						</Select>
					</ToolField>
					<ToolField label="Letter case" fieldId="words-case">
						<Select value={letterCase} onValueChange={(v) => setLetterCase(v as LetterCase)}>
							<SelectTrigger id="words-case" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{CASES.map((c) => (
									<SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
				</div>
				<div className="flex items-start gap-2.5">
					<Checkbox id="words-and" checked={useAnd} onCheckedChange={(v) => setUseAnd(v === true)} />
					<Label htmlFor="words-and" className="text-sm leading-snug">
						Add “and” after hundreds, as in British English (one hundred and five)
					</Label>
				</div>
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>
			{results.length > 0 && (
				<ToolPanel aria-live="polite">
					<ToolSectionTitle title="In words" />
					{results.map((result) => (
						<div key={result.label} className={cn("flex flex-wrap items-start justify-between gap-3 bg-(--color-background-muted) p-4", DS.radius.lg)}>
							<div className="min-w-0 flex-1 basis-56 space-y-1">
								<p className="text-xs text-(--color-text-secondary)">{result.label}</p>
								<p className="break-words text-base font-semibold leading-relaxed sm:text-lg">{result.text}</p>
							</div>
							<CopyResult text={result.text} />
						</div>
					))}
					{money && negative && <p className="text-sm">A cheque cannot be written for a negative amount. The wording above suits a credit note or a statement.</p>}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
