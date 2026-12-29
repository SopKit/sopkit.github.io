"use client";

import { useState } from "react";
import { MailCheck } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { checkDkim, checkDmarc, checkSpf, type AuthResult, type TxtLookup } from "@/lib/privacy/email-auth";
import { hostFrom } from "@/lib/privacy/host";
import { mailWords, readMx } from "@/lib/privacy/email-address";
import { Finding, Findings, Quote, useRequest, type Tone } from "./parts";

const TAGS: Record<AuthResult["verdict"], { tone: Tone; tag: string }> = { good: { tone: "good", tag: "Good" }, warn: { tone: "warn", tag: "Check" }, bad: { tone: "bad", tag: "Problem" } };

async function ask(name: string, type: "MX" | "TXT", signal: AbortSignal) {
	const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`, { signal });
	if (!response.ok) throw new Error(`dns.google answered with HTTP ${response.status}. Try again in a minute.`);
	return (await response.json()) as { Status: number; Answer?: { type: number; data: string }[] };
}

interface Outcome {
	domain: string;
	mail: string;
	spf: AuthResult;
	dkim: AuthResult;
	dmarc: AuthResult;
}

export default function EmailDeliverabilityChecker() {
	const [domain, setDomain] = useState("");
	const [selector, setSelector] = useState("");
	const [outcome, setOutcome] = useState<Outcome | null>(null);
	const [error, setError] = useState<string | null>(null);
	const { busy, run, cancel } = useRequest(20);

	const check = (raw: string, customSelector: string) => {
		setOutcome(null);
		setError(null);
		cancel();
		// People paste their address here as often as their domain.
		const read = hostFrom(raw.trim().replace(/^[^@\s/]+@/, ""));
		if ("error" in read) {
			setError(read.error);
			return;
		}
		const own = customSelector.trim().replace(/\._domainkey.*$/i, "");
		if (own && !/^[a-z0-9._-]+$/i.test(own)) {
			setError("A DKIM selector has only letters, digits, dots and hyphens. It is the value after s= in the DKIM-Signature line of an email.");
			return;
		}
		void run(
			async (signal): Promise<Outcome> => {
				const mx = await ask(read.host, "MX", signal);
				if (mx.Status === 3) throw new Error(`${read.host} does not exist. Check the spelling.`);
				const cache = new Map<string, Promise<string[]>>();
				const txt: TxtLookup = (name) => {
					let answer = cache.get(name);
					if (!answer) {
						answer = ask(name, "TXT", signal).then((json) => {
							if (json.Status !== 0 && json.Status !== 3) throw new Error(`The name servers of ${name} returned error code ${json.Status}, so the records could not be read. Try again later.`);
							// Long records arrive in several quoted pieces that belong together.
							return (json.Answer ?? []).filter((r) => r.type === 16).map((r) => r.data.replace(/^"|"$/g, "").replace(/"\s*"/g, ""));
						});
						cache.set(name, answer);
					}
					return answer;
				};
				const [spf, dkim, dmarc] = await Promise.all([checkSpf(read.host, txt), checkDkim(read.host, own, txt), checkDmarc(read.host, txt)]);
				const mail = readMx(mx);
				return { domain: read.host, mail: mail === "ask-address" ? `${read.host} has no MX record, so replies to it will usually bounce.` : mailWords(mail, read.host), spf, dkim, dmarc };
			},
			setOutcome,
			(reason, e) => setError(reason === "slow" ? "dns.google did not answer within 20 seconds. Try again." : e instanceof TypeError ? "dns.google could not be reached from your network." : e.message),
		);
	};

	const parts = outcome ? ([["SPF", outcome.spf], ["DKIM", outcome.dkim], ["DMARC", outcome.dmarc]] as const) : [];
	return (
		<ToolShell>
			<ToolPanel>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault();
						check(domain, selector);
					}}
				>
					<ToolSectionTitle icon={<MailCheck className="h-4 w-4" aria-hidden="true" />} title="Domain you send from" subtitle="Your browser asks Google's DNS service (dns.google) for the public records." />
					<ToolField label="Domain name" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} hint="The part after the @ in your From address." />
					<ToolField label="DKIM selector, if you know it" value={selector} onChange={(e) => setSelector(e.target.value)} placeholder="google" autoComplete="off" autoCapitalize="none" spellCheck={false} hint="The value after s= in the DKIM-Signature line of an email you sent. Without it the page tries common names." />
					<div className="flex flex-wrap gap-2">
						<Button type="submit" size="lg" className="min-h-11" disabled={busy}>
							Check Deliverability
						</Button>
						<Button
							type="button"
							size="lg"
							variant="outline"
							className="min-h-11"
							disabled={busy}
							onClick={() => {
								setDomain("gmail.com");
								setSelector("");
								check("gmail.com", "");
							}}
						>
							Try gmail.com
						</Button>
					</div>
				</form>
				<p role="status" className="text-sm">
					{busy ? "Asking dns.google" : outcome ? `Records of ${outcome.domain}: ${parts.map(([name, r]) => `${name} ${TAGS[r.verdict].tag.toLowerCase()}`).join(", ")}.` : ""}
				</p>
				{error && <ErrorText>{error}</ErrorText>}
			</ToolPanel>
			{outcome && (
				<ToolPanel>
					<Findings>
						{parts.map(([name, r]) => (
							<Finding key={name} {...TAGS[r.verdict]} title={`${name}: ${r.summary}`}>
								{r.record && <Quote>{r.record}</Quote>}
								{r.notes.map((n) => (
									<p key={n}>{n}</p>
								))}
							</Finding>
						))}
						<Finding tone="info" tag="Receiving" title={outcome.mail} />
					</Findings>
					<p className="text-xs text-(--color-text-secondary)">These records prove who sent a mail. Whether it lands in the inbox also depends on the reputation of the sending server, on complaints and on the content.</p>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
