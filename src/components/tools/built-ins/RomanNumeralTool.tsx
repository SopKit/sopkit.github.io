"use client";

import { useState } from "react";
import { ToolShell, ToolPanel, ToolSectionTitle, ToolField, ToolModeTabs, DS } from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DATE_ORDERS, ROMAN_MAX, fromRoman, romanDate, romanParts, toRoman, type DateOrder } from "@/lib/calculators/roman-numerals";
import { cn } from "@/lib/utils";
import CopyResult from "../calculators/CopyResult";

const SEPARATORS = [
	{ value: " · ", label: "Dots (VII · IV)" },
	{ value: ".", label: "Full stops (VII.IV)" },
	{ value: " - ", label: "Dashes (VII - IV)" },
	{ value: " / ", label: "Slashes (VII / IV)" },
	{ value: " ", label: "Spaces (VII IV)" },
];

const LETTERS = [
	["I", "1"], ["V", "5"], ["X", "10"], ["L", "50"], ["C", "100"], ["D", "500"], ["M", "1,000"],
];
const CHART = Array.from({ length: 9 }, (_, i) => i + 1);

interface Answer {
	main: string;
	caption: string;
	note?: string;
	parts: string;
}

function convert(raw: string): Answer {
	const text = raw.trim();
	if (!text) throw new Error("Enter a number such as 2026 or a numeral such as MMXXVI.");
	if (/^[+-−]?[\d,.\s]+$/.test(text)) {
		const plain = text.replace(/,(?=\d{3}\b)|\s/g, "");
		if (/^[-−]/.test(plain)) throw new Error("Roman numerals have no negative numbers.");
		if (!/^\+?\d+$/.test(plain)) throw new Error("Roman numerals are for whole numbers. Leave out the decimal part.");
		const value = Number(plain);
		if (value === 0) throw new Error("There is no Roman numeral for 0. The system starts at I, which is 1.");
		if (value > ROMAN_MAX) throw new Error(`The largest number this converter writes is ${ROMAN_MAX.toLocaleString("en-US")}.`);
		return {
			main: toRoman(value),
			caption: `${value.toLocaleString("en-US")} in Roman numerals`,
			note: value > 3999 ? "A line above a letter multiplies it by 1,000." : undefined,
			parts: explain(value),
		};
	}
	const { value, standard, isStandard } = fromRoman(text);
	return {
		main: value.toLocaleString("en-US"),
		caption: `${isStandard ? standard : text.toUpperCase()} as a number`,
		note: isStandard ? undefined : `This is not the standard spelling. ${value.toLocaleString("en-US")} is normally written ${standard}.`,
		parts: explain(value),
	};
}

function explain(value: number): string {
	const parts = romanParts(value);
	return parts.length > 1 ? parts.map((part) => `${part.amount.toLocaleString("en-US")} = ${part.numeral}`).join(", ") : "";
}

/** `toRoman` only sets the example shown first; both directions always work. */
export default function RomanNumeralTool({ toRoman: startWithNumber = true }: { toRoman?: boolean }) {
	const [mode, setMode] = useState("convert");
	const [input, setInput] = useState(startWithNumber ? "2026" : "MMXXVI");
	const [date, setDate] = useState("2026-07-04");
	const [order, setOrder] = useState<DateOrder>("Day, month, year");
	const [separator, setSeparator] = useState(SEPARATORS[0].value);

	let answer: Answer | null = null;
	let error = "";
	try {
		answer =
			mode === "convert"
				? convert(input)
				: { main: romanDate(date, order, separator), caption: `${order} in Roman numerals`, parts: "" };
	} catch (e) {
		error = e instanceof Error ? e.message : "That could not be read.";
	}

	return (
		<ToolShell>
			<ToolModeTabs
				tabs={[
					{ value: "convert", label: "Number or numeral" },
					{ value: "date", label: "Date" },
				]}
				value={mode}
				onChange={setMode}
				ariaLabel="What to convert"
			/>
			<ToolPanel>
				{mode === "convert" ? (
					<ToolField
						label="Number or Roman numeral"
						value={input}
						onChange={(e) => setInput(e.target.value)}
						autoComplete="off"
						autoCapitalize="characters"
						spellCheck={false}
						hint="Type digits to get numerals, or letters to get the number."
					/>
				) : (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<ToolField label="Date" type="date" min="0001-01-01" value={date} onChange={(e) => setDate(e.target.value)} />
						<ToolField label="Order" fieldId="roman-order">
							<Select value={order} onValueChange={(v) => setOrder(v as DateOrder)}>
								<SelectTrigger id="roman-order" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{DATE_ORDERS.map((o) => (
										<SelectItem key={o} value={o}>{o}</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						<ToolField label="Between the parts" fieldId="roman-separator">
							<Select value={separator} onValueChange={setSeparator}>
								<SelectTrigger id="roman-separator" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{SEPARATORS.map((s) => (
										<SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
					</div>
				)}
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
				{answer && (
					<div aria-live="polite" className={cn("flex flex-wrap items-end justify-between gap-4 bg-(--color-background-muted) p-4", DS.radius.lg)}>
						<div className="min-w-0 space-y-1">
							<p className="text-xs text-(--color-text-secondary)">{answer.caption}</p>
							<p className="break-words text-3xl font-bold leading-relaxed tracking-wide">{answer.main}</p>
							{answer.parts && <p className="text-sm">{answer.parts}</p>}
							{answer.note && <p className="text-sm">{answer.note}</p>}
						</div>
						<CopyResult text={answer.main.replace(/,(?=\d)/g, "")} />
					</div>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Roman numerals chart" />
				<div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
					{LETTERS.map(([letter, value]) => (
						<div key={letter} className={cn("border border-(--color-border) px-2 py-2 text-center", DS.radius.lg)}>
							<span className="block text-lg font-bold">{letter}</span>
							<span className="block text-xs text-(--color-text-secondary)">{value}</span>
						</div>
					))}
				</div>
				<table className="w-full text-xs sm:text-sm">
					<caption className="sr-only">Ones, tens and hundreds in Roman numerals</caption>
					<thead>
						<tr className="text-left text-(--color-text-secondary)">
							<th scope="col" className="py-2 pr-2 font-medium">Digit</th>
							<th scope="col" className="py-2 pr-2 font-medium">Ones</th>
							<th scope="col" className="py-2 pr-2 font-medium">Tens</th>
							<th scope="col" className="py-2 font-medium">Hundreds</th>
						</tr>
					</thead>
					<tbody>
						{CHART.map((n) => (
							<tr key={n} className="border-t border-(--color-border)">
								<th scope="row" className="py-1.5 pr-2 text-left font-normal">{n}</th>
								<td className="py-1.5 pr-2 font-mono">{toRoman(n)}</td>
								<td className="py-1.5 pr-2 font-mono">{toRoman(n * 10)}</td>
								<td className="py-1.5 font-mono">{toRoman(n * 100)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</ToolPanel>
		</ToolShell>
	);
}
