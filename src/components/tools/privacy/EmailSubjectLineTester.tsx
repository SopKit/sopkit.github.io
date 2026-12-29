"use client";

import { useMemo, useState } from "react";
import { Mail } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { checkSubject } from "@/lib/privacy/subject-line";
import { Finding, Findings } from "./parts";

/** One line of an inbox. The browser cuts the text at the edge, as a mail program does. */
function InboxRow({ sender, subject, preheader }: { sender: string; subject: string; preheader: string }) {
	return (
		<div className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-surface) p-3 text-sm">
			<p className="truncate font-semibold">{sender || "Sender name"}</p>
			<p className="truncate">{subject || "Subject line"}</p>
			<p className="truncate text-(--color-text-secondary)">{preheader || "First words of the email"}</p>
		</div>
	);
}

export default function EmailSubjectLineTester() {
	const [sender, setSender] = useState("");
	const [subject, setSubject] = useState("");
	const [preheader, setPreheader] = useState("");
	const report = useMemo(() => checkSubject(subject, preheader), [subject, preheader]);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Mail className="h-4 w-4" aria-hidden="true" />} title="Your email" />
				<ToolField label="Subject line" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Your March invoice is ready" autoComplete="off" hint={`${report.characters} characters, ${report.words} ${report.words === 1 ? "word" : "words"}`} />
				<ToolField label="Preview text" value={preheader} onChange={(e) => setPreheader(e.target.value)} placeholder="Pay by 15 March, by card or bank transfer" autoComplete="off" hint="Also called preheader: the grey text after the subject." />
				<ToolField label="Sender name" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="Example Shop" autoComplete="off" />
				<div className="flex flex-wrap gap-2">
					<Button
						type="button"
						variant="outline"
						size="lg"
						className="min-h-11"
						onClick={() => {
							setSender("Example Shop");
							setSubject("RE: YOUR ORDER IS WAITING!!! Finish it today and save 20% on everything");
							setPreheader("");
						}}
					>
						Load example
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="lg"
						className="min-h-11"
						disabled={!subject && !preheader && !sender}
						onClick={() => {
							setSender("");
							setSubject("");
							setPreheader("");
						}}
					>
						Clear
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="In the inbox" subtitle="A sketch at typical widths. Each mail program, font size and window cuts at a different place." />
				<div className="space-y-4">
					<div>
						<p className="mb-1 text-xs text-(--color-text-secondary)">Phone, 300 px of text</p>
						<div className="max-w-[326px]">
							<InboxRow sender={sender} subject={subject} preheader={preheader} />
						</div>
					</div>
					{/* A phone is too narrow to show how a computer cuts the line. */}
					<div className="hidden sm:block">
						<p className="mb-1 text-xs text-(--color-text-secondary)">Computer, one line</p>
						<div className="flex gap-3 rounded-(--radius-container) border border-(--color-border) bg-(--color-background-surface) p-3 text-sm">
							<span className="w-36 shrink-0 truncate font-semibold">{sender || "Sender name"}</span>
							<span className="min-w-0 truncate">
								{subject || "Subject line"}
								<span className="text-(--color-text-secondary)"> - {preheader || "First words of the email"}</span>
							</span>
						</div>
					</div>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Notes" subtitle="Facts about the line, with no score: nobody can compute an open rate from the words alone." />
				<div aria-live="polite">
					{!subject.trim() ? (
						<p className="text-sm text-(--color-text-secondary)">Type a subject line to see notes.</p>
					) : report.notes.length === 0 ? (
						<p className="text-sm">Nothing to fix. Send yourself a test and look at it on your phone.</p>
					) : (
						<Findings>
							{report.notes.map((n) => (
								<Finding key={n.title} tone={n.level === "fix" ? "bad" : "warn"} tag={n.level === "fix" ? "Fix" : "Check"} title={n.title}>
									<p>{n.detail}</p>
								</Finding>
							))}
						</Findings>
					)}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
