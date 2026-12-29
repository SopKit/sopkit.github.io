"use client";

import { useMemo, useState } from "react";
import { Link2 } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { askMalwareFilter, type FilterVerdict } from "@/lib/privacy/dns-filter";
import { readUrl } from "@/lib/privacy/url-signals";
import { Finding, Findings, useRequest } from "./parts";

const EXAMPLE = "http://amazon.com.account-verify.example/signin?user=you";

const FILTER_WORDS: Record<FilterVerdict, { tone: "bad" | "info" | "warn"; tag: string; title: string; detail: string }> = {
	listed: { tone: "bad", tag: "Listed", title: "Cloudflare lists this name as malware or phishing", detail: "Do not open the link and do not enter anything there." },
	"not-listed": { tone: "info", tag: "Not listed", title: "Cloudflare's list does not contain this name", detail: "That is not a clean bill. Phishing sites often live for a few hours, before any list knows them." },
	"no-such-name": { tone: "warn", tag: "Gone", title: "This name does not exist in DNS", detail: "The site may have been taken down already, or the link has a typing error." },
	unclear: { tone: "warn", tag: "Unclear", title: "No usable answer for this name", detail: "Its name servers returned an error. Try again later." },
};

export default function PhishingUrlChecker() {
	const [input, setInput] = useState("");
	const [answer, setAnswer] = useState<{ host: string; verdict: FilterVerdict } | null>(null);
	const [failure, setFailure] = useState<string | null>(null);
	const { busy, run, cancel } = useRequest(12);
	const report = useMemo(() => (input.trim() ? readUrl(input) : null), [input]);

	const change = (value: string) => {
		setInput(value);
		setAnswer(null);
		setFailure(null);
		cancel();
	};
	const askFilter = (host: string) => {
		setAnswer(null);
		setFailure(null);
		void run(
			(signal) => askMalwareFilter(host, signal),
			(verdict) => setAnswer({ host, verdict }),
			(reason, e) => setFailure(reason === "slow" ? "Cloudflare did not answer within 12 seconds. Try again." : e instanceof TypeError ? "Cloudflare's filter could not be reached from your network. The notes above still hold." : e.message),
		);
	};
	const url = report && !("error" in report) ? report : null;
	const strong = url?.signals.filter((s) => s.level === "strong").length ?? 0;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Link2 className="h-4 w-4" aria-hidden="true" />} title="Suspicious link" subtitle="Copy the link without opening it: long press on a phone, right click on a computer. This page reads the address and never opens it." />
				<ToolField label="Web address" value={input} onChange={(e) => change(e.target.value)} placeholder="https://..." inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} />
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" size="lg" className="min-h-11" onClick={() => change(EXAMPLE)}>
						Load example
					</Button>
					<Button type="button" variant="ghost" size="lg" className="min-h-11" disabled={!input} onClick={() => change("")}>
						Clear
					</Button>
				</div>
				{report && "error" in report && <ErrorText>{report.error}</ErrorText>}
			</ToolPanel>
			{url && (
				<ToolPanel>
					<div aria-live="polite" className="space-y-4">
						<div>
							<p className="text-sm text-(--color-text-secondary)">This link goes to</p>
							<p className="text-lg font-semibold [overflow-wrap:anywhere]">{url.registered}</p>
							<p className="text-sm text-(--color-text-secondary)">Ask yourself whether the sender owns this name.{url.host !== url.registered ? " Whatever stands in front of it was chosen by its owner." : ""}</p>
						</div>
						<Facts
							rows={[
								["Full host name", url.host],
								url.shown !== url.host ? ["Shown in a browser as", url.shown] : null,
								["Page", url.path || "/"],
							]}
						/>
						<p className="text-sm font-medium">
							{url.signals.length === 0
								? "No warning sign in the address. That does not make it safe: a good-looking name can belong to anybody."
								: strong > 0
									? `${strong} strong warning ${strong === 1 ? "sign" : "signs"}. Do not enter a password or card number there.`
									: `${url.signals.length} ${url.signals.length === 1 ? "point" : "points"} to check.`}
						</p>
						{url.signals.length > 0 && (
							<Findings>
								{url.signals.map((s) => (
									<Finding key={s.title} tone={s.level === "strong" ? "bad" : "warn"} tag={s.level === "strong" ? "Warning" : "Check"} title={s.title}>
										<p>{s.detail}</p>
									</Finding>
								))}
							</Findings>
						)}
						{url.inFavour && <p className="text-sm">{url.inFavour}</p>}
					</div>
				</ToolPanel>
			)}
			{url && (
				<ToolPanel>
					<ToolSectionTitle title="Known bad sites" subtitle={`Asks Cloudflare's malware filter (security.cloudflare-dns.com) about ${url.host}. Only that name is sent, not the rest of the link.`} />
					<Button type="button" size="lg" className="min-h-11" disabled={busy} onClick={() => askFilter(url.host)}>
						Check Malware List
					</Button>
					<div role="status">
						{busy && <p className="text-sm">Asking Cloudflare</p>}
						{answer && (
							<Findings>
								<Finding tone={FILTER_WORDS[answer.verdict].tone} tag={FILTER_WORDS[answer.verdict].tag} title={FILTER_WORDS[answer.verdict].title}>
									<p>{FILTER_WORDS[answer.verdict].detail}</p>
								</Finding>
							</Findings>
						)}
					</div>
					{failure && <ErrorText>{failure}</ErrorText>}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
