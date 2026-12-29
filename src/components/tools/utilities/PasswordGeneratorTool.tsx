"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import {
	bitsOf,
	characterSets,
	countPasswords,
	generatePassword,
	guessingTime,
	MAX_LENGTH,
	MIN_LENGTH,
	type CharacterSet,
} from "@/lib/security/passwords";

const SETS: { name: CharacterSet; label: string; hint: string }[] = [
	{ name: "upper", label: "Capital letters", hint: "A to Z" },
	{ name: "lower", label: "Small letters", hint: "a to z" },
	{ name: "digits", label: "Digits", hint: "0 to 9" },
	{ name: "symbols", label: "Symbols", hint: "! @ # $ % ^ & * ( ) _ + - = [ ] { } | ; : , . < > ?" },
];

/** Our own limits, explained in the page text. */
function verdict(bits: number): { label: string; bar: string } {
	if (bits < 50) return { label: "Weak", bar: "bg-rose-500" };
	if (bits < 70) return { label: "Fair", bar: "bg-amber-500" };
	if (bits < 100) return { label: "Strong", bar: "bg-emerald-500" };
	return { label: "Very strong", bar: "bg-emerald-500" };
}

export default function PasswordGeneratorTool() {
	const [length, setLength] = useState("16");
	const [chosen, setChosen] = useState<Record<CharacterSet, boolean>>({ upper: true, lower: true, digits: true, symbols: true });
	const [skipLookalikes, setSkipLookalikes] = useState(false);
	const [password, setPassword] = useState("");

	const size = Number(length);
	const sets = useMemo(
		() => characterSets(SETS.map(({ name }) => name).filter((name) => chosen[name]), skipLookalikes),
		[chosen, skipLookalikes],
	);
	const error =
		sets.length === 0
			? "Switch on at least one type of character."
			: !Number.isInteger(size) || length.trim() === "" || size < MIN_LENGTH || size > MAX_LENGTH
				? `Enter a length from ${MIN_LENGTH} to ${MAX_LENGTH}.`
				: "";

	const generate = useCallback(() => setPassword(error ? "" : generatePassword(sets, size)), [error, sets, size]);

	// A first password on load and a new one after every change. Random values cannot be part of the prebuilt page.
	useEffect(generate, [generate]);

	const bits = useMemo(
		() => (error ? 0 : bitsOf(countPasswords(sets.map((set) => set.length), size))),
		[error, sets, size],
	);
	const { label, bar } = verdict(bits);
	const poolSize = sets.reduce((sum, set) => sum + set.length, 0);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Your password" />
				{error ? (
					<ErrorText>{error}</ErrorText>
				) : (
					<>
						<output className="block min-h-14 select-all rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-4 py-3 font-mono text-lg leading-relaxed text-(--color-text-primary) [overflow-wrap:anywhere]">
							{password}
						</output>
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								onClick={() => {
									generate();
									trackToolAction("password-generator", "start");
								}}
							>
								<RefreshCw className="h-4 w-4" aria-hidden="true" />
								New password
							</Button>
							<CopyButton text={password} what="password" />
						</div>
						<div className="space-y-1.5">
							<div className="flex flex-wrap justify-between gap-x-4 text-sm">
								<span className="font-medium">{label}</span>
								<span className="text-(--color-text-secondary)">{(Math.floor(bits * 10) / 10).toFixed(1)} bits</span>
							</div>
							<div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-(--color-background-muted)">
								<div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(100, (bits / 128) * 100)}%` }} />
							</div>
							<p className="text-xs text-(--color-text-secondary)">
								{size} characters from a pool of {poolSize}. At 10 billion guesses a second, finding it takes {guessingTime(bits)} on average.
							</p>
						</div>
					</>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Settings" />
				<div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
					<div className="sm:col-span-2">
						<ToolField label="Length" fieldId="password-length">
							<div id="password-length-row" className="flex items-center gap-4">
								<input
									type="range"
									aria-label="Length slider"
									min={MIN_LENGTH}
									max={64}
									value={Number.isFinite(size) ? Math.min(64, Math.max(MIN_LENGTH, size)) : MIN_LENGTH}
									onChange={(event) => setLength(event.target.value)}
									className="h-11 min-w-0 flex-1 accent-(--color-accent)"
								/>
								<input
									id="password-length"
									type="number"
									inputMode="numeric"
									min={MIN_LENGTH}
									max={MAX_LENGTH}
									value={length}
									onChange={(event) => setLength(event.target.value)}
									className="h-11 w-20 shrink-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base text-(--color-text-primary) outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) sm:text-sm"
								/>
							</div>
						</ToolField>
					</div>
					{SETS.map(({ name, label: setLabel, hint }) => (
						<SwitchRow
							key={name}
							id={`password-${name}`}
							label={setLabel}
							hint={hint}
							checked={chosen[name]}
							onChange={(on) => setChosen((before) => ({ ...before, [name]: on }))}
						/>
					))}
					<SwitchRow
						id="password-lookalikes"
						label="Leave out look-alikes"
						hint="No I, l, 1, |, O, 0 or o"
						checked={skipLookalikes}
						onChange={setSkipLookalikes}
					/>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
