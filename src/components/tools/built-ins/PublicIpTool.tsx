"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CopyButton, ErrorNote, NoteList } from "@/components/tools/developer/dev-ui";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { pageHref } from "@/seo/canonical";

// api.ipify.org has only IPv4 addresses and api6.ipify.org only IPv6 ones, so each answer shows one kind.
const SERVICES = { v4: "https://api.ipify.org?format=json", v6: "https://api6.ipify.org?format=json" };

type Answer = { state: "loading" } | { state: "found"; ip: string } | { state: "none" };

async function ask(address: string, signal: AbortSignal): Promise<Answer> {
	const limit = new AbortController();
	const stop = () => limit.abort();
	const timer = setTimeout(stop, 8000);
	signal.addEventListener("abort", stop);
	try {
		const response = await fetch(address, { signal: limit.signal, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
		const { ip } = (await response.json()) as { ip?: string };
		return response.ok && ip ? { state: "found", ip } : { state: "none" };
	} catch {
		return { state: "none" };
	} finally {
		clearTimeout(timer);
		signal.removeEventListener("abort", stop);
	}
}

function Address({ label, answer, none }: { label: string; answer: Answer; none: string }) {
	return (
		<div className="space-y-1">
			<p className="text-sm text-(--color-text-secondary)">{label}</p>
			{answer.state === "found" ? (
				<div className="flex flex-wrap items-center gap-3">
					<p className="min-w-0 font-mono text-2xl font-semibold break-all text-(--color-text-primary)">{answer.ip}</p>
					<CopyButton text={answer.ip} ariaLabel={`Copy the ${label}`} />
				</div>
			) : (
				<p className="text-sm text-(--color-text-primary)">{answer.state === "loading" ? "Asking…" : none}</p>
			)}
		</div>
	);
}

export default function PublicIpTool() {
	const [v4, setV4] = useState<Answer>({ state: "loading" });
	const [v6, setV6] = useState<Answer>({ state: "loading" });
	const [run, setRun] = useState(0);
	const again = useCallback(() => {
		setV4({ state: "loading" });
		setV6({ state: "loading" });
		setRun((count) => count + 1);
	}, []);

	useEffect(() => {
		const control = new AbortController();
		const show = (set: (answer: Answer) => void) => (answer: Answer) => {
			if (!control.signal.aborted) set(answer);
		};
		void ask(SERVICES.v4, control.signal).then(show(setV4));
		void ask(SERVICES.v6, control.signal).then(show(setV6));
		return () => control.abort();
	}, [run]);

	const isBusy = v4.state === "loading" || v6.state === "loading";
	const isLost = v4.state === "none" && v6.state === "none";
	const notes = [
		v4.state === "found" && v6.state === "found" && "You have both. A site that supports IPv6 usually sees the IPv6 address, other sites see the IPv4 address.",
		v4.state === "found" && v6.state === "none" && "No IPv6 answer usually means that your provider, router or VPN does not offer IPv6. Almost every site still works over IPv4.",
		v4.state === "none" && v6.state === "found" && "The IPv4 service did not answer. Your network may use IPv6 only, or something blocks the service.",
	].filter((note): note is string => typeof note === "string");

	return (
		<ToolShell>
			<ToolPanel>
				<div aria-live="polite" aria-busy={isBusy} className="space-y-5">
					<Address label="IPv4 address" answer={v4} none="No answer over IPv4." />
					<Address label="IPv6 address" answer={v6} none="None found. The IPv6 service could not be reached." />
				</div>
				{isLost && <ErrorNote>The lookup service ipify.org could not be reached. Check your connection, or allow ipify.org in your ad blocker, and press Check again.</ErrorNote>}
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" size="sm" disabled={isBusy} onClick={again}>
						<RefreshCw className="h-4 w-4" aria-hidden="true" /> Check again
					</Button>
				</div>
				<NoteList notes={notes} />
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>Where these numbers come from</ToolSectionTitle>
				<p className="text-sm text-(--color-text-primary)">A browser does not know its own public address. This page asks two servers of ipify.org, api.ipify.org for IPv4 and api6.ipify.org for IPv6, which send back the address they see. SopKit does not receive or store it.</p>
				<p className="text-sm text-(--color-text-primary)">
					For the provider and the rough area of an address, use the <Link href={pageHref("/ip-address-lookup")} className="font-medium text-(--color-text-accent) underline underline-offset-4">IP address lookup</Link>.
				</p>
			</ToolPanel>
		</ToolShell>
	);
}
