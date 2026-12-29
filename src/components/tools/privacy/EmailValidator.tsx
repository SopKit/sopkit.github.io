"use client";

import { useState } from "react";
import { AtSign } from "lucide-react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { checkAddress, mailWords, readMx, splitAddresses, type AddressCheck, type MailStatus } from "@/lib/privacy/email-address";
import { Finding, Findings, TextField, useRequest } from "./parts";

const MAX = 50;
const EXAMPLE = "hello@gmail.com\npriya@gmial.com\nsomeone@example.com\njohn..smith@outlook.com\nteam@no-such-domain-7k2q.com";

async function ask(domain: string, type: "MX" | "A" | "AAAA", signal: AbortSignal) {
	const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${type}`, { signal });
	if (!response.ok) throw new Error(`dns.google answered with HTTP ${response.status}`);
	return (await response.json()) as { Status: number; Answer?: { type: number; data: string }[] };
}

async function mailStatus(domain: string, signal: AbortSignal): Promise<MailStatus> {
	try {
		const mx = readMx(await ask(domain, "MX", signal));
		if (mx !== "ask-address") return mx;
		const addresses = await Promise.all([ask(domain, "A", signal), ask(domain, "AAAA", signal)]);
		return addresses.some((a) => a.Answer?.some((r) => r.type === 1 || r.type === 28)) ? { kind: "address-only" } : { kind: "nothing" };
	} catch (e) {
		if (signal.aborted) throw e;
		return { kind: "unknown", reason: e instanceof TypeError ? "dns.google could not be reached" : (e as Error).message };
	}
}

interface Row {
	check: AddressCheck;
	mail: MailStatus | null;
}
const verdictOf = ({ check, mail }: Row) => {
	if (check.problems.length > 0) return { tone: "bad", tag: "Not valid" } as const;
	if (mail?.kind === "accepts") return check.suggestion ? ({ tone: "warn", tag: "Typo?" } as const) : ({ tone: "good", tag: "Plausible" } as const);
	if (mail?.kind === "address-only" || mail?.kind === "unknown") return { tone: "warn", tag: "Unclear" } as const;
	return { tone: "bad", tag: "Bounces" } as const;
};

export default function EmailValidator() {
	const [input, setInput] = useState("");
	const [rows, setRows] = useState<Row[]>([]);
	const [error, setError] = useState<string | null>(null);
	const { busy, run, cancel } = useRequest(20);

	const validate = (text: string) => {
		const list = splitAddresses(text);
		setRows([]);
		setError(list.length === 0 ? "Enter at least one email address." : list.length > MAX ? `That is ${list.length} addresses. Check up to ${MAX} at a time.` : null);
		if (list.length === 0 || list.length > MAX) {
			cancel();
			return;
		}
		const checks = list.map(checkAddress);
		void run(
			async (signal) => {
				const domains = [...new Set(checks.filter((c) => c.problems.length === 0).map((c) => c.asciiDomain))];
				const status = new Map(await Promise.all(domains.map(async (d) => [d, await mailStatus(d, signal)] as const)));
				return checks.map((check): Row => ({ check, mail: check.problems.length === 0 ? (status.get(check.asciiDomain) ?? null) : null }));
			},
			setRows,
			() => setError("dns.google did not answer within 20 seconds. Try again."),
		);
	};

	const good = rows.filter((r) => verdictOf(r).tone === "good");
	return (
		<ToolShell>
			<ToolPanel>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault();
						validate(input);
					}}
				>
					<ToolSectionTitle icon={<AtSign className="h-4 w-4" aria-hidden="true" />} title="Email addresses" subtitle="The spelling is checked in your browser. Then Google's DNS service is asked whether the domain takes mail. It sees only the part after the @." />
					<TextField id="email-list" label="One or more addresses" value={input} onChange={setInput} placeholder="name@example.com" hint={`Up to ${MAX}, one per line or separated by commas.`} />
					<div className="flex flex-wrap gap-2">
						<Button type="submit" size="lg" className="min-h-11" disabled={busy}>
							Validate
						</Button>
						<Button
							type="button"
							size="lg"
							variant="outline"
							className="min-h-11"
							disabled={busy}
							onClick={() => {
								setInput(EXAMPLE);
								validate(EXAMPLE);
							}}
						>
							Try examples
						</Button>
					</div>
				</form>
				<p role="status" className="text-sm">
					{busy ? "Asking dns.google" : rows.length > 0 ? `${good.length} of ${rows.length} plausible.` : ""}
				</p>
				{error && <ErrorText>{error}</ErrorText>}
			</ToolPanel>
			{rows.length > 0 && (
				<ToolPanel>
					<div className="flex flex-wrap items-start justify-between gap-2">
						<ToolSectionTitle title="Result" subtitle="Plausible means: written correctly, and the domain takes mail. Whether this mailbox exists is known only to its own mail server." />
						{good.length > 0 && rows.length > 1 && <CopyButton text={good.map((r) => r.check.address).join("\n")} label="Copy plausible" what="addresses" />}
					</div>
					<Findings>
						{rows.map((row) => {
							const { tone, tag } = verdictOf(row);
							return (
								<Finding key={row.check.input} tone={tone} tag={tag} title={row.check.address || row.check.input}>
									{row.check.problems.map((p) => (
										<p key={p}>{p}</p>
									))}
									{row.check.suggestion && <p>Did you mean {row.check.suggestion}?</p>}
									{row.mail && <p>{mailWords(row.mail, row.check.domain)}</p>}
									{row.check.notes.map((n) => (
										<p key={n}>{n}</p>
									))}
								</Finding>
							);
						})}
					</Findings>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
