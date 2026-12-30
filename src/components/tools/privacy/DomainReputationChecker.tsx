"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ProblemNote, WaitNote } from "@/components/tools/shared/server-answer";
import { Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { askMalwareFilter, type FilterVerdict } from "@/lib/privacy/dns-filter";
import { hostFrom, splitHost } from "@/lib/privacy/host";
import { askServer } from "@/lib/server-api/client";
import { asProblem, ServerProblem } from "@/lib/server-api/problem";
import { Finding, Findings, useRequest, type Tone } from "./parts";

interface ApiAnswer {
	registrar: string | null;
	createdDate: string | null;
	expiresDate: string | null;
	ageDays: number | null;
	dns: { a: string[]; aaaa: string[]; mx: string[]; ns: string[]; hasSpf: boolean; hasDmarc: boolean };
}
interface Answers {
	host: string;
	registered: string;
	sharedHost: string | null;
	facts: ApiAnswer | null;
	/** Why there are no facts. */
	factsProblem: ServerProblem | null;
	filter: FilterVerdict | null;
}
interface Note {
	tone: Tone;
	tag: string;
	title: string;
	detail: string;
}
interface Outcome extends Answers {
	notes: Note[];
}

function ageWords(days: number): string {
	if (days < 60) return `${days} ${days === 1 ? "day" : "days"}`;
	const months = Math.floor(days / 30.44);
	if (months < 24) return `${months} months`;
	return `${Math.floor(days / 365.25)} years`;
}

function notesFor({ host, registered, sharedHost, facts, filter }: Answers, now: number): Note[] {
	const out: Note[] = [];
	if (filter === "listed") out.push({ tone: "bad", tag: "Listed", title: `Cloudflare lists ${host} as malware or phishing`, detail: "Stay away from it. If it is your own domain, look for a hacked page, then ask Cloudflare for a review." });
	else if (filter === "no-such-name") out.push({ tone: "bad", tag: "Not found", title: `${host} does not exist in DNS`, detail: "Check the spelling. Such a name can still be registered, but nothing answers under it." });
	else if (filter === "not-listed") out.push({ tone: "info", tag: "Not listed", title: "Not on Cloudflare's malware and phishing list", detail: "One list out of many. New scam sites are missing from every list at first." });
	else out.push({ tone: "warn", tag: "No answer", title: "Cloudflare's list could not be asked", detail: "The other results below still hold." });

	if (sharedHost) out.push({ tone: "warn", tag: "Check", title: `Anybody can publish under ${sharedHost}`, detail: `The registration date belongs to ${sharedHost} and says nothing about who runs this page.` });
	const age = facts?.ageDays ?? null;
	if (age !== null && age < 90 && !sharedHost) out.push({ tone: "warn", tag: "New", title: `Registered ${ageWords(age)} ago`, detail: "Scam shops use fresh domains and drop them after a few weeks. Every honest new business starts this way too, so look for more evidence." });
	if (facts?.expiresDate) {
		const left = Math.floor((Date.parse(facts.expiresDate) - now) / 86_400_000);
		if (left < 0) out.push({ tone: "warn", tag: "Expired", title: `The registration ended on ${facts.expiresDate}`, detail: "The owner can usually renew for some weeks. After that anybody can buy the name." });
		else if (left < 30) out.push({ tone: "warn", tag: "Expires soon", title: `The registration ends in ${left} days`, detail: "If this is your domain, renew it and turn on automatic renewal." });
	}
	if (facts && !facts.createdDate && filter !== "no-such-name") out.push({ tone: "info", tag: "Unknown", title: `No registration date for ${registered}`, detail: "Some registries, mostly for country endings, do not publish it in the public RDAP service. Their own website may have a lookup page." });
	return out;
}

const WAIT_STEPS = [
	[0, "Looking up the domain."],
	[4, "Waiting for the registration data. This can take 10 seconds."],
] as const;

export default function DomainReputationChecker() {
	const [domain, setDomain] = useState("");
	const [outcome, setOutcome] = useState<Outcome | null>(null);
	const [problem, setProblem] = useState<ServerProblem | null>(null);
	const { busy, run, cancel } = useRequest(30);

	const check = (raw: string) => {
		setOutcome(null);
		setProblem(null);
		cancel();
		const read = hostFrom(raw);
		if ("error" in read) {
			setProblem(new ServerProblem(read.error));
			return;
		}
		const { registered, sharedHost } = splitHost(read.host);
		void run(
			async (signal): Promise<Outcome> => {
				const [facts, filter] = await Promise.allSettled([
					askServer<ApiAnswer>({ path: `/v1/net/domain?domain=${encodeURIComponent(registered)}`, kind: "net", target: registered, signal }).then((data) => {
						if (!data?.dns) throw new ServerProblem("Our server sent an incomplete answer. Try again in a few minutes.");
						return data;
					}),
					askMalwareFilter(read.host, signal),
				]);
				if (facts.status === "rejected" && filter.status === "rejected") throw facts.reason;
				const answers: Answers = { host: read.host, registered, sharedHost, facts: facts.status === "fulfilled" ? facts.value : null, factsProblem: facts.status === "rejected" ? asProblem(facts.reason) : null, filter: filter.status === "fulfilled" ? filter.value : null };
				return { ...answers, notes: notesFor(answers, Date.now()) };
			},
			setOutcome,
			(reason, e) => setProblem(reason === "slow" ? new ServerProblem("The lookup took more than 30 seconds. Try again.") : asProblem(e)),
		);
	};

	const facts = outcome?.facts;
	const mx = facts?.dns.mx.map((m) => m.replace(/^\d+\s*/, "").replace(/\.$/, "")) ?? [];
	return (
		<ToolShell>
			<ToolPanel>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault();
						check(domain);
					}}
				>
					<ToolSectionTitle icon={<Globe className="h-4 w-4" aria-hidden="true" />} title="Domain to look up" subtitle="Our server reads the public registration and DNS data. Your browser asks Cloudflare's malware filter (security.cloudflare-dns.com) about the same name." />
					<ToolField label="Domain name" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} hint="A pasted web address works too." />
					<div className="flex flex-wrap gap-2">
						<Button type="submit" size="lg" className="min-h-11" disabled={busy}>
							Check Domain
						</Button>
						<Button
							type="button"
							size="lg"
							variant="outline"
							className="min-h-11"
							disabled={busy}
							onClick={() => {
								setDomain("example.com");
								check("example.com");
							}}
						>
							Try example.com
						</Button>
					</div>
				</form>
				<WaitNote isWaiting={busy} steps={WAIT_STEPS} done={outcome ? `Result for ${outcome.host}.` : ""} />
				{problem && <ProblemNote problem={problem} />}
			</ToolPanel>
			{outcome && (
				<ToolPanel>
					<Findings>
						{outcome.notes.map((f) => (
							<Finding key={f.title} tone={f.tone} tag={f.tag} title={f.title}>
								<p>{f.detail}</p>
							</Finding>
						))}
					</Findings>
				</ToolPanel>
			)}
			{outcome?.factsProblem && (
				<ToolPanel>
					<ToolSectionTitle title={`No registration data for ${outcome.registered}`} />
					<ProblemNote problem={outcome.factsProblem} />
				</ToolPanel>
			)}
			{outcome && facts && (outcome.filter !== "no-such-name" || facts.createdDate) && (
				<ToolPanel>
					<ToolSectionTitle title={`Public records of ${outcome.registered}`} />
					<Facts
						rows={[
							["Registered on", facts.createdDate],
							["Age", facts.ageDays === null ? null : ageWords(facts.ageDays)],
							["Paid until", facts.expiresDate],
							["Registrar", facts.registrar],
							["Name servers", facts.dns.ns.join(", ")],
							["Addresses", [...facts.dns.a, ...facts.dns.aaaa].join(", ")],
							["Mail", mx.length === 0 ? "No mail server seen" : mx.every((m) => !m) ? "States that it takes no mail" : mx.filter(Boolean).join(", ")],
							["SPF record", facts.dns.hasSpf ? "Published" : "Not seen by our server"],
							["DMARC record", facts.dns.hasDmarc ? "Published" : "Not seen by our server"],
						]}
					/>
					<p className="text-xs text-(--color-text-secondary)">These are facts about the name and no measure of honesty. An old domain can be sold or hacked.</p>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
