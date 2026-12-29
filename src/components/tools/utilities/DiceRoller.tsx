"use client";

import { useEffect, useState } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { chanceAtLeast, DICE_SIDES, MAX_DICE, MAX_SIDES, notation, parseDice, rollDice, rollRange, type DiceRoll, type Keep } from "@/lib/random/dice";

const HISTORY = 20;

const share = (p: number) => (p >= 0.9995 && p < 1 ? "over 99.9%" : p > 0 && p < 0.0005 ? "under 0.1%" : `${(p * 100).toFixed(1).replace(/\.0$/, "")}%`);

/** Pip positions on a 3 by 3 grid for each face of a six-sided die. */
const PIPS: Record<number, number[]> = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

function Die({ value, sides, kept }: { value: number; sides: number; kept: boolean }) {
	const label = `${value}${kept ? "" : ", dropped"}`;
	return (
		<li
			className={cn(
				"flex h-14 min-w-14 items-center justify-center rounded-(--radius-container) border-2 bg-(--color-background-card) px-2",
				kept ? "border-(--color-text-primary)" : "border-dashed border-(--color-border-emphasized) text-(--color-text-secondary) line-through",
			)}
		>
			{sides === 6 ? (
				<>
					<span aria-hidden="true" className={cn("grid h-9 w-9 grid-cols-3 grid-rows-3 place-items-center", !kept && "opacity-50")}>
						{Array.from({ length: 9 }, (_, i) => (
							<span key={i} className={cn("h-2 w-2 rounded-full", PIPS[value].includes(i) && "bg-current")} />
						))}
					</span>
					<span className="sr-only">{label}</span>
				</>
			) : (
				<span className="text-xl font-bold tabular-nums">
					{value}
					{!kept && <span className="sr-only">, dropped</span>}
				</span>
			)}
		</li>
	);
}

export default function DiceRoller() {
	const [sides, setSides] = useState("6");
	const [count, setCount] = useState("2");
	const [modifier, setModifier] = useState("0");
	const [keep, setKeep] = useState<Keep>("all");
	const [history, setHistory] = useState<DiceRoll[]>([]);

	const request = parseDice(count, sides, modifier, keep);
	const roll = () => {
		if ("error" in request) return;
		const next = rollDice(request);
		setHistory((old) => [next, ...old].slice(0, HISTORY));
	};
	// The first roll happens in the visitor's browser, not while the page is built.
	useEffect(() => setHistory([rollDice({ count: 2, sides: 6, modifier: 0, keep: "all" })]), []);

	const last = history[0];
	const range = last ? rollRange(last) : null;
	const chance = last ? chanceAtLeast(last, last.total) : null;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<form
							className="space-y-5"
							onSubmit={(e) => {
								e.preventDefault();
								roll();
							}}
						>
							<ToolSectionTitle icon={<Dices className="h-4 w-4" aria-hidden="true" />} title="Dice" />
							<div className="flex flex-wrap gap-2" role="group" aria-label="Type of die">
								{DICE_SIDES.map((n) => (
									<Button key={n} type="button" size="sm" variant={sides === String(n) ? "default" : "outline"} aria-pressed={sides === String(n)} onClick={() => setSides(String(n))} className="min-h-10 min-w-14">
										{`d${n}`}
									</Button>
								))}
							</div>
							<div className="grid grid-cols-2 gap-3">
								<ToolField label="Number of dice" type="number" min="1" max={MAX_DICE} step="1" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} />
								<ToolField label="Sides" type="number" min="2" max={MAX_SIDES} step="1" inputMode="numeric" value={sides} onChange={(e) => setSides(e.target.value)} />
								<ToolField label="Add to the total" type="number" step="1" value={modifier} onChange={(e) => setModifier(e.target.value)} />
								<Choice
									id="dice-keep"
									label="Count"
									value={keep}
									onChange={setKeep}
									options={[
										{ value: "all", label: "All dice" },
										{ value: "highest", label: "Highest only" },
										{ value: "lowest", label: "Lowest only" },
									]}
								/>
							</div>
							<div className="flex flex-wrap gap-2" role="group" aria-label="Common rolls">
								{([
									["2d6", "2", "6", "all"],
									["d20 advantage", "2", "20", "highest"],
									["d20 disadvantage", "2", "20", "lowest"],
									["d100", "1", "100", "all"],
								] as const).map(([label, c, s, k]) => (
									<Button
										key={label}
										type="button"
										size="sm"
										variant="outline"
										onClick={() => {
											setCount(c);
											setSides(s);
											setKeep(k);
										}}
									>
										{label}
									</Button>
								))}
							</div>
							{"error" in request && <ErrorText>{request.error}</ErrorText>}
							<Button type="submit" size="lg" className="min-h-14 w-full text-lg" disabled={"error" in request}>
								{"error" in request ? "Roll" : `Roll ${notation(request)}`}
							</Button>
						</form>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title={last ? notation(last) : "Result"} />
						<div role="status" className="min-h-16">
							{last && (
								<>
									<p className="text-sm text-(--color-text-secondary)">Total</p>
									<p className="text-5xl font-bold tabular-nums">{last.total}</p>
								</>
							)}
						</div>
						{last && (
							<ul key={history.length} className="flex max-h-72 flex-wrap gap-2 overflow-y-auto" aria-label="Dice">
								{last.rolls.map((value, i) => (
									<Die key={i} value={value} sides={last.sides} kept={last.kept[i]} />
								))}
							</ul>
						)}
						{range && (
							<Facts
								rows={[
									["Possible totals", `${range.low} to ${range.high}`],
									["Long-run average", range.average.toLocaleString("en-US", { maximumFractionDigits: 3 })],
									chance !== null ? [`Chance of ${last.total} or more`, share(chance)] : null,
								]}
							/>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{history.length > 1 && (
				<ToolPanel>
					<div className="flex flex-wrap items-start justify-between gap-3">
						<ToolSectionTitle title="Recent rolls" subtitle={`Newest first, up to ${HISTORY}. They are gone when you close the page.`} />
						<div className="flex gap-2">
							<CopyButton text={history.map((r) => `${notation(r)}: ${r.rolls.join(", ")} = ${r.total}`).join("\n")} what="recent rolls" />
							<Button type="button" variant="outline" size="sm" className="min-h-9" onClick={() => setHistory((old) => old.slice(0, 1))}>
								<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
								Clear
							</Button>
						</div>
					</div>
					<ol className="text-sm">
						{history.map((r, i) => (
							<li key={history.length - i} className="flex flex-wrap justify-between gap-x-4 border-t border-(--color-border) py-1.5 first:border-t-0">
								<span className="min-w-0 [overflow-wrap:anywhere]">
									{notation(r)}: {r.rolls.slice(0, 20).join(", ")}
									{r.rolls.length > 20 ? " and more" : ""}
								</span>
								<strong className="tabular-nums">{r.total}</strong>
							</li>
						))}
					</ol>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
