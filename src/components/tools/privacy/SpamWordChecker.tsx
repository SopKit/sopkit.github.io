"use client";

import { useMemo, useState } from "react";
import { MailWarning } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { checkSpam, SPAM_THRESHOLD } from "@/lib/privacy/spam-rules";
import { Finding, Findings, TextField } from "./parts";

const EXAMPLE_SUBJECT = "YOU HAVE WON A PRIZE!!!";
const EXAMPLE_BODY = "Dear friend,\n\nCongratulations! You have been selected. Click here to claim your FREE gift: http://bit.ly/claim-now\n\nThis is a limited time offer, 100% guaranteed. Act now!!!";

export default function SpamWordChecker() {
	const [subject, setSubject] = useState("");
	const [body, setBody] = useState("");
	const report = useMemo(() => checkSpam(subject, body), [subject, body]);
	const empty = !subject.trim() && !body.trim();

	const marked: { text: string; on: boolean; at: number }[] = [];
	let at = 0;
	for (const m of report.marks) {
		if (m.start > at) marked.push({ text: body.slice(at, m.start), on: false, at });
		marked.push({ text: body.slice(m.start, m.end), on: true, at: m.start });
		at = m.end;
	}
	if (at < body.length) marked.push({ text: body.slice(at), on: false, at });

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<MailWarning className="h-4 w-4" aria-hidden="true" />} title="Your email" />
				<ToolField label="Subject line" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Your March invoice is ready" autoComplete="off" />
				<TextField id="spam-body" label="Message, as text or HTML" value={body} onChange={setBody} placeholder="Paste the text of the email" tall />
				<div className="flex flex-wrap gap-2">
					<Button
						type="button"
						variant="outline"
						size="lg"
						className="min-h-11"
						onClick={() => {
							setSubject(EXAMPLE_SUBJECT);
							setBody(EXAMPLE_BODY);
						}}
					>
						Load example
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="lg"
						className="min-h-11"
						disabled={!subject && !body}
						onClick={() => {
							setSubject("");
							setBody("");
						}}
					>
						Clear
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="SpamAssassin text rules" subtitle={`Rules of the open-source filter SpamAssassin that look at wording. It marks a mail as spam at ${SPAM_THRESHOLD} points, counted over all its rules.`} />
				<div aria-live="polite" className="space-y-3">
					{empty ? (
						<p className="text-sm text-(--color-text-secondary)">Paste a message to see which rules it meets.</p>
					) : (
						<>
							<p className="text-sm font-medium">
								{report.hits.length === 0 ? "No wording rule applies: 0 points." : `${report.points.toFixed(1)} of ${SPAM_THRESHOLD} points from ${report.hits.length} ${report.hits.length === 1 ? "rule" : "rules"}.`}
							</p>
							{report.hits.length > 0 && (
								<Findings>
									{report.hits.map((h) => (
										<Finding key={h.id} tone={h.points >= 1 ? "bad" : "warn"} tag={`+${h.points}`} title={h.why}>
											<p>
												{h.where}: &quot;{h.text}&quot; ({h.id})
											</p>
										</Finding>
									))}
								</Findings>
							)}
							<p className="text-xs text-(--color-text-secondary)">Sender reputation, SPF, DKIM, blocklists and reader complaints weigh more than words. Gmail and Outlook use their own systems. No page can promise that a mail reaches the inbox.</p>
						</>
					)}
				</div>
			</ToolPanel>
			{report.notes.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Links and form" />
					<Findings>
						{report.notes.map((n) => (
							<Finding key={n.title} tone="warn" tag="Check" title={n.title}>
								<p>{n.detail}</p>
							</Finding>
						))}
					</Findings>
				</ToolPanel>
			)}
			{report.words.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Common trigger words" subtitle="From the lists that marketing guides repeat. They carry no points here: a normal mail may say free." />
					<p className="text-sm">{report.words.map((w) => (w.count > 1 ? `${w.word} (${w.count})` : w.word)).join(", ")}</p>
					<div tabIndex={0} role="region" aria-label="Message with trigger words marked" className="max-h-72 overflow-auto rounded-(--radius-container) border border-(--color-border) p-3 text-sm whitespace-pre-wrap [overflow-wrap:anywhere]">
						{marked.map((part) =>
							part.on ? (
								<mark key={part.at} className="bg-amber-200 px-0.5 text-black">
									{part.text}
								</mark>
							) : (
								<span key={part.at}>{part.text}</span>
							),
						)}
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
