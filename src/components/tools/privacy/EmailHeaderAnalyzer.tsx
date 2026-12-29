"use client";

import { useMemo, useState } from "react";
import { Route } from "lucide-react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { analyseEmailHeader, delayWords, type AuthMethod, type AuthVerdict } from "@/lib/privacy/email-headers";
import { Finding, Findings, TextField, type Tone } from "./parts";

const EXAMPLE = `Delivered-To: you@example.org
Received: by 2002:a05:6402:1:b0 with SMTP id k1csp123; Mon, 28 Dec 2026 02:14:09 -0800 (PST)
Authentication-Results: mx.example.org;
       dkim=pass header.i=@mailer.example.net header.s=s1;
       spf=pass (example.org: domain of bounce@mailer.example.net designates 203.0.113.25 as permitted sender) smtp.mailfrom=bounce@mailer.example.net;
       dmarc=fail (p=NONE sp=NONE dis=NONE) header.from=example.com
Received: from out.mailer.example.net (out.mailer.example.net [203.0.113.25])
        by mx.example.org with ESMTPS id a1si456
        (version=TLS1_3 cipher=TLS_AES_256_GCM_SHA384 bits=256/256);
        Mon, 28 Dec 2026 02:14:08 -0800 (PST)
Received: from web01 (localhost [127.0.0.1])
        by out.mailer.example.net with SMTP id 77; Mon, 28 Dec 2026 10:11:32 +0000
From: "Example Bank" <service@example.com>
Reply-To: support@mailer.example.net
To: you@example.org
Subject: Please confirm your account
Date: Mon, 28 Dec 2026 10:11:30 +0000
Message-ID: <77@out.mailer.example.net>`;

const WHAT: Record<AuthMethod, string> = {
	spf: "The server that delivered the mail was allowed to send for this domain.",
	dkim: "The message was signed by this domain and not changed on the way.",
	dmarc: "SPF or DKIM passed for the same domain that the From line shows.",
};
const FAILED: Record<AuthMethod, string> = {
	spf: "The server that delivered the mail is not one that this domain allows. Forwarding also causes this.",
	dkim: "The signature does not fit. The message was changed on the way, or the signature is forged.",
	dmarc: "Neither SPF nor DKIM passed for the domain in the From line.",
};
const NAMES: Record<AuthMethod, string> = { spf: "SPF", dkim: "DKIM", dmarc: "DMARC" };

function verdict({ method, result }: AuthVerdict): { tone: Tone; tag: string; text: string } {
	if (result === "pass") return { tone: "good", tag: "Pass", text: WHAT[method] };
	if (result === "none") return { tone: "warn", tag: "None", text: method === "dkim" ? "The message has no signature." : "The domain publishes no rule for this check." };
	if (result === "softfail") return { tone: "warn", tag: "Soft fail", text: "The server is not on the domain's list, and the domain asks receivers to be careful, not to refuse." };
	if (result === "neutral") return { tone: "warn", tag: "Neutral", text: "The domain gives no opinion about this server." };
	if (result === "temperror" || result === "permerror") return { tone: "warn", tag: "Error", text: result === "temperror" ? "The receiving server could not read the record at that moment." : "The published record is broken." };
	return { tone: "bad", tag: result === "fail" ? "Fail" : result, text: `This check failed. ${FAILED[method]}` };
}

export default function EmailHeaderAnalyzer() {
	const [input, setInput] = useState("");
	const report = useMemo(() => (input.trim() ? analyseEmailHeader(input) : null), [input]);
	const ok = report && !("error" in report) ? report : null;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Route className="h-4 w-4" aria-hidden="true" />} title="Message source" subtitle="Gmail: open the mail, three dots, Show original. Outlook on the web: three dots, View, View message source. Apple Mail: View, Message, All Headers." />
				<TextField id="header-input" label="Email header" value={input} onChange={setInput} placeholder="Delivered-To: ..." tall mono hint="A whole message works too. Only the lines before the first empty line are read." />
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" size="lg" className="min-h-11" onClick={() => setInput(EXAMPLE)}>
						Load example
					</Button>
					<Button type="button" variant="ghost" size="lg" className="min-h-11" disabled={!input} onClick={() => setInput("")}>
						Clear
					</Button>
				</div>
				{report && "error" in report && <ErrorText>{report.error}</ErrorText>}
				<p role="status" className="sr-only">
					{ok ? `Header read: ${ok.hops.length} servers, ${ok.warnings.length} warnings.` : ""}
				</p>
			</ToolPanel>
			{ok && (
				<>
					<ToolPanel>
						<ToolSectionTitle title="Who sent it" subtitle={ok.checkedBy ? `Results written by ${ok.checkedBy}. Trust them only if that is your own mail provider.` : undefined} />
						{(ok.warnings.length > 0 || ok.auth.length > 0) && (
							<Findings>
								{ok.warnings.map((w) => (
									<Finding key={w} tone={w.startsWith("DMARC failed") ? "bad" : "warn"} tag={w.startsWith("DMARC failed") ? "Warning" : "Check"} title={w} />
								))}
								{ok.auth.map((a, i) => {
									const v = verdict(a);
									return (
										<Finding key={`${a.method}-${i}`} tone={v.tone} tag={v.tag} title={`${NAMES[a.method]}${a.domain ? ` for ${a.domain}` : ""}`}>
											<p>{v.text}</p>
										</Finding>
									);
								})}
							</Findings>
						)}
						{ok.warnings.length === 0 && ok.auth.some((a) => a.method === "dmarc" && a.result === "pass") && <p className="text-sm">The From address is confirmed. It can still be a look-alike domain or a hacked account, so read the name letter by letter.</p>}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Message" />
						<Facts rows={ok.fields.map((f) => [f.label, f.value] as const)} />
					</ToolPanel>
					{ok.hops.length > 0 && (
						<ToolPanel>
							<ToolSectionTitle title={`Way of the mail (${ok.hops.length} ${ok.hops.length === 1 ? "server" : "servers"}${ok.totalSeconds !== null ? `, ${delayWords(ok.totalSeconds)}` : ""})`} subtitle="Oldest first. Each server adds its line above the ones before, so a sender can invent only the first ones." />
							<ol className="list-none p-0">
								{ok.hops.map((h, i) => (
									<li key={`${h.by}-${i}`} className="border-t border-(--color-border) py-3 text-sm first:border-t-0 first:pt-0 last:pb-0">
										<p className="font-medium [overflow-wrap:anywhere]">
											{i + 1}. {h.by || "Unnamed server"}
											{h.delay !== null && <span className="ml-2 font-normal text-(--color-text-secondary)">{h.delay < 0 ? delayWords(h.delay) : `after ${delayWords(h.delay)}`}</span>}
										</p>
										<p className="text-(--color-text-secondary) [overflow-wrap:anywhere]">
											{h.from ? `Received from ${h.from}${h.ip ? ` (${h.ip})` : ""}, ${h.encrypted ? "encrypted" : "no encryption noted"}` : "Internal step"}
										</p>
										{h.time !== null && <p className="text-(--color-text-secondary)">{new Date(h.time).toISOString().replace("T", " ").slice(0, 19)} UTC</p>}
									</li>
								))}
							</ol>
						</ToolPanel>
					)}
				</>
			)}
		</ToolShell>
	);
}
