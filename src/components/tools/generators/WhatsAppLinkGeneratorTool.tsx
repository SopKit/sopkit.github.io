"use client";

import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { QrPanel } from "@/components/tools/utilities/QrPanel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { readWaNumber, waLink, type WaNumber } from "@/lib/text/wa-link";

const NONE: WaNumber = { digits: "", shown: "", notes: [], problem: "" };

export default function WhatsAppLinkGeneratorTool() {
	const [code, setCode] = useState("91");
	const [phone, setPhone] = useState("");
	const [message, setMessage] = useState("Hello, I have a question about your shop.");
	const [number, setNumber] = useState<WaNumber>(NONE);

	useEffect(() => {
		let live = true;
		const timer = setTimeout(() => {
			readWaNumber(code, phone).then(
				(result) => live && setNumber(result),
				() => live && setNumber({ ...NONE, problem: "The number check could not be loaded. Check your connection and type again." }),
			);
		}, 200);
		return () => {
			live = false;
			clearTimeout(timer);
		};
	}, [code, phone]);

	const link = number.problem ? "" : waLink(number.digits, message);
	const notes = [
		...number.notes,
		...(!phone.trim() && message.trim() ? ["There is no number yet. This link opens WhatsApp with the text and lets the reader choose who gets it. Add your number for a link that opens a chat with you."] : []),
	];
	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
					<ToolField label="Country code" fieldId="country-code" hint="91 is India" value={code} onChange={(event) => setCode(event.target.value.replace(/[^\d+]/g, ""))} inputMode="tel" autoComplete="tel-country-code" placeholder="91" />
					<ToolField label="WhatsApp number" fieldId="phone-number" hint="Spaces, dashes, a 0 in front or a full number with + are fine." value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210" />
				</div>
				{number.problem && <ErrorNote>{number.problem}</ErrorNote>}
				<ToolField label="Message (optional)" fieldId="message" hint="The reader sees this text in the message box, can change it, and has to press send.">
					<Textarea id="message" value={message} onChange={(event) => setMessage(event.target.value)} className="min-h-24" placeholder="Hello, I have a question about…" />
				</ToolField>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="Your WhatsApp link">
					<CopyButton text={link} label="Copy link" variant="default" />
					<Button size="sm" variant="outline" disabled={!link} asChild={!!link}>
						{link ? (
							<a href={link} target="_blank" rel="noopener noreferrer">
								Test the link <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
							</a>
						) : (
							<>
								Test the link <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
							</>
						)}
					</Button>
				</ResultHeader>
				<Textarea readOnly aria-label="WhatsApp link" value={link} spellCheck={false} className="min-h-20 bg-(--color-background-muted) font-mono text-sm break-all" placeholder="Enter a number or a message" />
				{number.shown && (
					<p role="status" className="text-sm text-(--color-text-primary)">
						Opens a chat with <strong>{number.shown}</strong>. Compare it with your number.
					</p>
				)}
				<NoteList notes={notes} />
			</ToolPanel>
			{link && (
				<ToolPanel>
					<ToolSectionTitle>QR code of the link</ToolSectionTitle>
					<QrPanel link={link} fileName="whatsapp-qr-code.png" />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
