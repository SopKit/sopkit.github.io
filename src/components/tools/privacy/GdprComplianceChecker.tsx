"use client";

import { useMemo, useState } from "react";
import { ListChecks } from "lucide-react";
import { ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { CHECKLIST, CHECKLIST_ITEMS, scanPolicy } from "@/lib/privacy/policy-scan";
import { cn } from "@/lib/utils";
import { Finding, Findings, TextField } from "./parts";

type Answer = "yes" | "no" | "na";
const ANSWERS: { value: Answer; label: string }[] = [
	{ value: "yes", label: "Done" },
	{ value: "no", label: "Open" },
	{ value: "na", label: "Does not apply" },
];

const EXAMPLE = `Privacy policy of Example Shop
Example Shop Ltd, 1 High Street, Dublin, is the controller of your data. You can reach us at privacy@example.com.
We collect your name, address and email address to deliver your order. The legal basis is the performance of a contract.
We share your address with our delivery company. We keep invoices for 6 years.
You have the right to access, correct and delete your personal data.`;

export default function GdprComplianceChecker() {
	const [mode, setMode] = useState("list");
	const [answers, setAnswers] = useState<Record<string, Answer>>({});
	const [policy, setPolicy] = useState("");
	const points = useMemo(() => (policy.trim() ? scanPolicy(policy) : []), [policy]);

	const done = CHECKLIST_ITEMS.filter((i) => answers[i.id] === "yes").length;
	const relevant = CHECKLIST_ITEMS.filter((i) => answers[i.id] !== "na").length;
	const open = CHECKLIST_ITEMS.filter((i) => answers[i.id] === "no");
	const missing = points.filter((p) => !p.quote);

	return (
		<ToolShell>
			<ToolModeTabs
				tabs={[
					{ value: "list", label: "Checklist" },
					{ value: "policy", label: "Scan a privacy policy" },
				]}
				value={mode}
				onChange={setMode}
			/>
			{mode === "list" ? (
				<div className="space-y-6">
					<ToolPanel>
						<ToolSectionTitle icon={<ListChecks className="h-4 w-4" aria-hidden="true" />} title="Your own answers" subtitle="No website can look into your company, so this list depends on what you answer. It is a to-do list and no certificate." />
						<p role="status" className="text-sm font-medium">
							{done} of {relevant} points done{open.length > 0 ? `, ${open.length} marked open` : ""}.
						</p>
						<div className="flex flex-wrap gap-2">
							<CopyButton text={open.map((i) => `- ${i.label} (${i.article})`).join("\n")} label="Copy open points" />
							<Button type="button" variant="outline" size="sm" className="min-h-9" disabled={Object.keys(answers).length === 0} onClick={() => setAnswers({})}>
								Start over
							</Button>
						</div>
					</ToolPanel>
					{CHECKLIST.map((group) => (
						<ToolPanel key={group.title}>
							<ToolSectionTitle title={group.title} />
							<ul className="list-none p-0">
								{group.items.map((item) => (
									<li key={item.id} className="border-t border-(--color-border) py-4 first:border-t-0 first:pt-0 last:pb-0">
										<fieldset className="min-w-0">
											<legend className="text-sm font-medium">
												{item.label} <span className="font-normal text-(--color-text-secondary)">({item.article})</span>
											</legend>
											<p className="mt-1 text-sm text-(--color-text-secondary)">{item.help}</p>
											<div className="mt-2 flex flex-wrap gap-2">
												{ANSWERS.map((a) => (
													<label key={a.value} className={cn("flex min-h-10 cursor-pointer items-center gap-2 rounded-(--radius-container) border px-3 text-sm has-[:focus-visible]:outline-2", answers[item.id] === a.value ? "border-(--color-accent) font-medium" : "border-(--color-border)")}>
														<input type="radio" name={`gdpr-${item.id}`} checked={answers[item.id] === a.value} onChange={() => setAnswers((old) => ({ ...old, [item.id]: a.value }))} />
														{a.label}
													</label>
												))}
											</div>
										</fieldset>
									</li>
								))}
							</ul>
						</ToolPanel>
					))}
				</div>
			) : (
				<div className="space-y-6">
					<ToolPanel>
						<ToolSectionTitle title="Text of the policy" subtitle="Searches an English text for the points that GDPR Article 13 asks for, and shows the sentence it found. It reads words, not meaning: judge each sentence yourself." />
						<TextField id="policy-text" label="Privacy policy" value={policy} onChange={setPolicy} placeholder="Open your privacy policy, select all, copy, and paste it here" tall />
						<div className="flex flex-wrap gap-2">
							<Button type="button" variant="outline" size="lg" className="min-h-11" onClick={() => setPolicy(EXAMPLE)}>
								Load example
							</Button>
							<Button type="button" variant="ghost" size="lg" className="min-h-11" disabled={!policy} onClick={() => setPolicy("")}>
								Clear
							</Button>
						</div>
					</ToolPanel>
					{points.length > 0 && (
						<ToolPanel>
							<p role="status" className="text-sm font-medium">
								{points.length - missing.length} of {points.length} points have a sentence that may cover them. {missing.length} not found.
							</p>
							<Findings>
								{[...missing, ...points.filter((p) => p.quote)].map(({ point, quote }) => (
									<Finding key={point.id} tone={quote ? "good" : point.conditional ? "info" : "warn"} tag={quote ? "Found" : point.conditional ? "If it applies" : "Not found"} title={`${point.label} (${point.article})`}>
										{quote ? <p>&quot;{quote}&quot;</p> : null}
										{(point.expect || point.conditional) && (
											<p>
												{quote && point.expect ? "Should contain: " : ""}
												{point.expect}
												{!quote && point.conditional ? ` ${point.conditional}.` : ""}
											</p>
										)}
									</Finding>
								))}
							</Findings>
						</ToolPanel>
					)}
				</div>
			)}
			<p className="text-xs text-(--color-text-secondary)">This is general information and not legal advice. National law can add duties. For a binding answer ask a lawyer or your data protection authority.</p>
		</ToolShell>
	);
}
