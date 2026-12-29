"use client";

import { useEffect, useMemo, useState } from "react";
import SecretField from "@/components/tools/security/SecretField";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import type { StrengthReport } from "@/lib/security/password-strength";

type Checker = (password: string) => StrengthReport;

const BARS = ["bg-rose-500", "bg-orange-500", "bg-amber-500", "bg-lime-500", "bg-emerald-500"];

export default function PasswordStrengthChecker() {
	const [password, setPassword] = useState("");
	const [checker, setChecker] = useState<Checker | null>(null);
	const [loadError, setLoadError] = useState("");
	const hasInput = password !== "";

	// The word lists are about 60 KB compressed, so they load with the first character.
	useEffect(() => {
		if (!hasInput || checker) return;
		let live = true;
		Promise.all([import("@/lib/security/password-strength"), import("@/lib/security/eff-wordlist")]).then(
			([{ checkPassword }, { EFF_WORDS }]) => {
				if (!live) return;
				const words = new Set(EFF_WORDS);
				setLoadError("");
				setChecker(() => (text: string) => checkPassword(text, words));
			},
			() => live && setLoadError("The word lists did not load. Check your connection and type one more character."),
		);
		return () => {
			live = false;
		};
	}, [hasInput, checker, password]);

	const report = useMemo(() => (checker && password ? checker(password) : null), [checker, password]);
	const found = report?.patterns.filter((part) => part.note) ?? [];

	return (
		<ToolShell>
			<ToolPanel>
				<SecretField
					id="strength-password"
					label="Password"
					value={password}
					onChange={setPassword}
					hint="Try one that is built like yours instead of the real one. It is checked in this tab and not sent or kept."
				/>
				{loadError && !report && <ErrorText>{loadError}</ErrorText>}
				{!report && !loadError && (
					<p className="text-sm text-(--color-text-secondary)">
						{hasInput ? "Loading the word lists…" : "The result shows how many guesses the password would take, and which parts of it are easy to guess."}
					</p>
				)}
				{report && (
					<div className="space-y-2">
						<p role="status" className="text-lg font-semibold">
							{report.verdict}
						</p>
						<div aria-hidden="true" className="grid grid-cols-5 gap-1.5">
							{BARS.map((bar, index) => (
								<div key={bar} className={`h-2 rounded-full ${index <= report.score ? BARS[report.score] : "bg-(--color-background-muted)"}`} />
							))}
						</div>
						<p className="text-sm text-(--color-text-secondary)">
							About 10^{Math.max(0, Math.round(report.log10))} guesses{report.isCut ? ", counting the first 100 characters only" : ""}.
						</p>
					</div>
				)}
			</ToolPanel>
			{report && (
				<>
					<ToolPanel>
						<ToolSectionTitle title="Time to guess it" />
						<Facts rows={report.times.map(({ how, time }) => [how, time] as const)} />
						{report.asRandom && (
							<p className="text-sm text-(--color-text-secondary)">
								No pattern was found, so each character counts as only 10 tries. If a password generator made it, the fastest rate above needs {report.asRandom} instead.
							</p>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="What makes it easier to guess" />
						{found.length > 0 ? (
							<ul className="list-disc space-y-1 pl-5 text-sm">
								{found.map((part) => (
									<li key={`${part.kind}-${part.start}`}>{part.note}</li>
								))}
							</ul>
						) : (
							<p className="text-sm">No common password, word, date, keyboard line or repetition was found.</p>
						)}
						{report.advice.length > 0 && (
							<ul className="space-y-1 text-sm text-(--color-text-secondary)">
								{report.advice.map((line) => (
									<li key={line}>{line}</li>
								))}
							</ul>
						)}
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
