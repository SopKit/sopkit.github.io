"use client";

import { useState } from "react";
import { AtSign, Download, QrCode } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { FormatChecks } from "@/components/tools/shared/FormatChecks";
import { CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { loadQrCodeLibrary } from "@/lib/load-qrcode";
import { checkUpiId, readUpiAmount, upiLink } from "@/lib/utilities/upi";

/** The picture belongs to one link; editing a field makes it stale and hides it. */
type Qr = { link: string; url: string } | { link: string; failed: true };

export default function UpiIdChecker() {
	const [id, setId] = useState("");
	const [name, setName] = useState("");
	const [amount, setAmount] = useState("");
	const [note, setNote] = useState("");
	const [qr, setQr] = useState<Qr | null>(null);

	const empty = id.trim() === "";
	const r = checkUpiId(id);
	const rupees = readUpiAmount(amount);
	const link = r.valid && !rupees.error ? upiLink({ id: r.id, name, amount: rupees.value, note }) : "";
	const shown = qr && qr.link === link ? qr : null;

	const makeQr = async () => {
		try {
			const lib = await loadQrCodeLibrary();
			setQr({ link, url: await lib.toDataURL(link, { width: 480, margin: 4, errorCorrectionLevel: "M" }) });
		} catch {
			setQr({ link, failed: true });
		}
	};

	return (
		<ToolShell data-no-share data-clarity-mask="true">
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<AtSign className="h-4 w-4" aria-hidden="true" />} title="UPI ID to check" />
						<ToolField label="UPI ID" autoComplete="off" autoCapitalize="none" spellCheck={false} inputMode="email" value={id} onChange={(e) => setId(e.target.value)} hint="It looks like name@bank. Capital letters make no difference." />
						{empty ? (
							<Button type="button" variant="outline" onClick={() => setId("test.shop@okbank")}>
								Try a made-up example
							</Button>
						) : (
							<FormatChecks checks={r.checks} />
						)}
						{r.hint && <p className="text-sm">{r.hint}</p>}
					</ToolPanel>
					{r.valid && (
						<ToolPanel>
							<ToolSectionTitle title="Payment link" subtitle="Optional. All three fields can stay empty." />
							<div className="grid gap-4 sm:grid-cols-2">
								<ToolField label="Payee name" autoComplete="off" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
								<ToolField label="Amount (₹)" inputMode="decimal" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} error={rupees.error} hint="Empty lets the payer type it." />
								<ToolField label="Note" autoComplete="off" maxLength={50} className="sm:col-span-2" value={note} onChange={(e) => setNote(e.target.value)} />
							</div>
							{link && (
								<>
									<p className="rounded-lg bg-(--color-background-muted) p-3 font-mono text-sm [overflow-wrap:anywhere]">{link}</p>
									<div className="flex flex-wrap gap-2">
										<CopyButton text={link} label="Copy link" />
										<Button type="button" size="sm" className="min-h-9" onClick={() => void makeQr()}>
											<QrCode className="h-4 w-4" aria-hidden="true" />
											Make QR code
										</Button>
									</div>
								</>
							)}
							{shown && "failed" in shown && <ErrorText>The QR code could not be made. Reload the page and try again.</ErrorText>}
							{shown && "url" in shown && (
								<div className="space-y-3">
									{/* eslint-disable-next-line @next/next/no-img-element -- made in the browser, nothing to optimise */}
									<img src={shown.url} width={240} height={240} alt={`QR code to pay ${r.id}`} className="rounded-lg bg-white" />
									<Button asChild variant="outline" size="sm">
										<a href={shown.url} download="upi-qr.png">
											<Download className="h-4 w-4" aria-hidden="true" />
											Download PNG
										</a>
									</Button>
								</div>
							)}
						</ToolPanel>
					)}
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Result" />
						<div role="status">
							{empty ? (
								<p className="text-sm">Enter a UPI ID to check its format.</p>
							) : (
								<>
									<p className="text-2xl font-semibold">{r.valid ? "Format is correct" : "Not a UPI ID"}</p>
									<p className="mt-1 text-sm">{r.valid ? "Whether it is registered was not checked." : "See which line failed."}</p>
								</>
							)}
						</div>
						{r.valid && (
							<ResultRows
								rows={[
									{ label: "Before the @", value: <span className="[overflow-wrap:anywhere]">{r.handle}</span> },
									{ label: "Bank or app suffix", value: `@${r.suffix}` },
								]}
							/>
						)}
					</ToolPanel>
					<SmallNote>
						Only a UPI app can tell whether an ID exists and whose it is. Type it there, read the name it shows, and stop if the name is not the one you expect. You never need your UPI PIN to receive money.
					</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
