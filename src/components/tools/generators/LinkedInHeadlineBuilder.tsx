"use client";

import { useState } from "react";
import { UserRound } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { buildHeadlines, LINKEDIN_HEADLINE_LIMIT, stockPhrases, type HeadlineInput } from "@/lib/writers/job-messages";
import { countChars } from "@/lib/writers/draft";
import { CopyButton, ExampleButtons, TextRow } from "./writer-kit";
import { Textarea } from "@/components/ui/textarea";

const EMPTY: HeadlineInput = { role: "", company: "", skills: "", who: "", result: "", proof: "", target: "" };

const EXAMPLE: HeadlineInput = {
	role: "Payroll Consultant",
	company: "",
	skills: "Tally, Zoho Payroll, PF and ESI filings",
	who: "small factories",
	result: "pay 50 to 500 workers on time",
	proof: "9 years, 60+ audits",
	target: "",
};

export default function LinkedInHeadlineBuilder() {
	const [form, setForm] = useState<HeadlineInput>(EXAMPLE);
	const [own, setOwn] = useState("");
	const set = (key: keyof HeadlineInput) => (value: string) => setForm((c) => ({ ...c, [key]: value }));
	const headlines = buildHeadlines(form);
	const ownChars = countChars(own);
	const ownStock = stockPhrases(own);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<UserRound className="h-4 w-4" aria-hidden="true" />}
							title="What you do"
							subtitle="The boxes start with an example. Clear them and type your own; empty boxes only remove the formats that need them."
						/>
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Job title people search for" value={form.role} onChange={set("role")} />
							<TextRow label="Company (optional)" value={form.company} onChange={set("company")} />
						</div>
						<TextRow label="Skills, separated by commas" value={form.skills} onChange={set("skills")} />
						<TextRow label="I help (who)" value={form.who} onChange={set("who")} placeholder="first-time landlords" />
						<TextRow label="...to do what" value={form.result} onChange={set("result")} placeholder="let a flat without an agent" hint="Start with a verb" />
						<TextRow label="Proof: a number, client or certificate" value={form.proof} onChange={set("proof")} />
						<TextRow label="Open to (job hunters only)" value={form.target} onChange={set("target")} placeholder="payroll roles in Pune" hint="Your current employer can read this" />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title={`Headlines (${headlines.length})`} />
						{headlines.length === 0 ? (
							<p className="text-sm">Type a job title to see the first headline.</p>
						) : (
							<ul className="space-y-4">
								{headlines.map((headline) => (
									<li key={headline.style} className="space-y-2 border-t border-(--color-border) pt-3 first:border-t-0 first:pt-0">
										<p className="text-xs text-(--color-text-secondary)">
											{headline.style}, {headline.chars} of {LINKEDIN_HEADLINE_LIMIT} characters
										</p>
										<p className="text-sm break-words">{headline.text}</p>
										{headline.fits ? null : (
											<p className="text-xs font-medium text-(--color-text-error)">
												{headline.chars - LINKEDIN_HEADLINE_LIMIT} characters too long. Shorten a box on the form.
											</p>
										)}
										<CopyButton text={headline.text} label={`Copy ${headline.style.toLowerCase()}`} />
									</li>
								))}
							</ul>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				<ToolSectionTitle title={<label htmlFor="own-headline">Check a headline you already have</label>} />
				<Textarea id="own-headline" value={own} onChange={(event) => setOwn(event.target.value)} className="min-h-20" placeholder="Paste your current headline" />
				<div role="status" className="space-y-1 text-sm">
					<p>
						{ownChars} of {LINKEDIN_HEADLINE_LIMIT} characters{ownChars > LINKEDIN_HEADLINE_LIMIT ? `, ${ownChars - LINKEDIN_HEADLINE_LIMIT} too many` : ""}.
					</p>
					{ownStock.length > 0 ? <p>Words anyone could use: {ownStock.join(", ")}. A skill or a number says more in the same space.</p> : null}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
