"use client";

import { useEffect, useRef, useState } from "react";
import { Network } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { cleanHost, explainStatus, lookup, recordsText, RECORD_TYPES, RESOLVERS, ttlWords, type DnsAnswer, type DnsRecord, type RecordType, type ResolverId } from "@/lib/network/dns";

type Ask = "IP" | "ALL" | RecordType;

const ASKS: { value: Ask; label: string }[] = [
	{ value: "IP", label: "IP addresses (A and AAAA)" },
	{ value: "ALL", label: "All common records" },
	{ value: "A", label: "A, IPv4 address" },
	{ value: "AAAA", label: "AAAA, IPv6 address" },
	{ value: "MX", label: "MX, mail servers" },
	{ value: "TXT", label: "TXT, SPF and verification" },
	{ value: "CNAME", label: "CNAME, alias" },
	{ value: "NS", label: "NS, name servers" },
	{ value: "SOA", label: "SOA, zone details" },
	{ value: "CAA", label: "CAA, certificate issuers" },
];
const typesFor = (ask: Ask): RecordType[] => (ask === "IP" ? ["A", "AAAA"] : ask === "ALL" ? (Object.keys(RECORD_TYPES) as RecordType[]) : [ask]);

interface Section {
	type: RecordType;
	answer?: DnsAnswer;
	error?: string;
}
interface Outcome {
	host: string;
	resolver: ResolverId;
	sections: Section[];
}

export default function DnsLookupTool() {
	const [domain, setDomain] = useState("");
	const [ask, setAsk] = useState<Ask>("IP");
	const [resolver, setResolver] = useState<ResolverId>("google");
	const [outcome, setOutcome] = useState<Outcome | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);
	const requestRef = useRef<AbortController | null>(null);

	useEffect(() => () => requestRef.current?.abort(), []);

	const run = async (raw: string) => {
		requestRef.current?.abort();
		setOutcome(null);
		const cleaned = cleanHost(raw);
		if ("error" in cleaned) {
			setError(cleaned.error);
			setBusy(false);
			return;
		}
		setError(null);
		const controller = new AbortController();
		requestRef.current = controller;
		const timer = setTimeout(() => controller.abort("slow"), 12_000);
		setBusy(true);
		const sections = await Promise.all(
			typesFor(ask).map(async (type): Promise<Section> => {
				try {
					return { type, answer: await lookup(cleaned.host, type, resolver, controller.signal) };
				} catch (e) {
					return { type, error: controller.signal.aborted ? `${RESOLVERS[resolver].host} did not answer within 12 seconds. Try again, or switch the resolver.` : (e as Error).message };
				}
			}),
		);
		clearTimeout(timer);
		if (requestRef.current !== controller) return;
		setBusy(false);
		// One message is enough when every question failed the same way.
		const failures = new Set(sections.map((s) => s.error));
		if (failures.size === 1 && sections[0].error) {
			setError(sections[0].error);
			return;
		}
		setOutcome({ host: cleaned.host, resolver, sections });
	};

	const statuses = outcome?.sections.map((s) => s.answer?.status) ?? [];
	const missing = outcome && statuses.every((s) => s === 3) ? explainStatus(3, outcome.host) : null;
	const records: DnsRecord[] = [];
	const seen = new Set<string>();
	for (const record of outcome?.sections.flatMap((s) => s.answer?.records ?? []) ?? []) {
		const key = `${record.name}|${record.type}|${record.data}`;
		if (!seen.has(key)) records.push(record);
		seen.add(key);
	}
	const signed = outcome?.sections.some((s) => s.answer?.records.length) && outcome.sections.every((s) => s.answer?.signed);

	return (
		<ToolShell>
			<ToolPanel>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault();
						void run(domain);
					}}
				>
					<ToolSectionTitle icon={<Network className="h-4 w-4" aria-hidden="true" />} title="Domain to look up" subtitle={`The name is sent to ${RESOLVERS[resolver].name} (${RESOLVERS[resolver].host}), because a browser cannot ask DNS servers itself.`} />
					<ToolField label="Domain name" value={domain} placeholder="example.com" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={(e) => setDomain(e.target.value)} hint="A pasted web address works too." />
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<Choice id="dns-ask" label="Records" value={ask} onChange={setAsk} options={ASKS} />
						<Choice
							id="dns-resolver"
							label="Resolver"
							value={resolver}
							onChange={setResolver}
							options={(Object.keys(RESOLVERS) as ResolverId[]).map((id) => ({ value: id, label: RESOLVERS[id].name }))}
						/>
					</div>
					<div className="flex flex-wrap gap-2">
						<Button type="submit" size="lg" className="min-h-11" disabled={busy}>
							Look up
						</Button>
						<Button
							type="button"
							size="lg"
							variant="outline"
							className="min-h-11"
							disabled={busy}
							onClick={() => {
								setDomain("example.com");
								void run("example.com");
							}}
						>
							Try example.com
						</Button>
					</div>
				</form>
				<p role="status" className="text-sm">
					{busy ? `Asking ${RESOLVERS[resolver].host}` : outcome ? `${records.length} ${records.length === 1 ? "record" : "records"} for ${outcome.host} from ${RESOLVERS[outcome.resolver].name}.${signed ? " The answers passed DNSSEC checks." : ""}` : ""}
				</p>
				{error && <ErrorText>{error}</ErrorText>}
				{missing && <ErrorText>{missing}</ErrorText>}
			</ToolPanel>
			{outcome && !missing && (
				<ToolPanel>
					<div className="flex items-start justify-between gap-3">
						<ToolSectionTitle title="Records" />
						<CopyButton text={recordsText(records)} label="Copy all" />
					</div>
					{outcome.sections.map(({ type, answer, error: failed }) => {
						const wanted = answer?.records.filter((r) => r.type === type) ?? [];
						const steps = answer?.records.filter((r) => r.type === "CNAME" && type !== "CNAME") ?? [];
						const problem = failed ?? (answer ? explainStatus(answer.status, outcome.host) : null);
						return (
							<section key={type} aria-label={`${type} records`} className="border-t border-(--color-border) pt-4 first-of-type:border-t-0 first-of-type:pt-0">
								<h3 className="text-sm font-semibold">{type}</h3>
								{steps.map((r) => (
									<p key={r.name} className="text-xs text-(--color-text-secondary) [overflow-wrap:anywhere]">
										{r.name} is an alias of {r.data.replace(/\.$/, "")}
									</p>
								))}
								{problem ? (
									<p className="text-sm">{problem}</p>
								) : wanted.length === 0 ? (
									<p className="text-sm text-(--color-text-secondary)">No {type} record. The name exists but has none of this type.</p>
								) : (
									<ul className="mt-1 space-y-2">
										{wanted.map((r) => (
											<li key={r.data} className="flex items-start justify-between gap-3 rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-3 py-2">
												<div className="min-w-0">
													<p className="font-mono text-sm [overflow-wrap:anywhere]">{r.data}</p>
													<p className="text-xs text-(--color-text-secondary)">
														{type === "MX" && r.data === "0 ." ? "This domain accepts no email. " : ""}
														Kept in caches for up to {ttlWords(r.ttl)} (TTL {r.ttl})
													</p>
												</div>
												<CopyButton text={r.data} what={`${type} record ${r.data.slice(0, 40)}`} />
											</li>
										))}
									</ul>
								)}
							</section>
						);
					})}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
