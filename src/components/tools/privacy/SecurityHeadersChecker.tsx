"use client";

import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ProblemNote, WaitNote } from "@/components/tools/shared/server-answer";
import { CopyButton, ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { analyseHeaders, CORE, headerNotes, parseHeaders, type HeaderFinding } from "@/lib/privacy/security-headers";
import { askServer } from "@/lib/server-api/client";
import { asProblem, ServerProblem } from "@/lib/server-api/problem";
import { Finding, Findings, Quote, TextField, useRequest, type Tone } from "./parts";

interface ApiAnswer {
	finalUrl: string;
	status: number;
	redirectChain?: { url: string; status: number }[];
	headers: Record<string, string>;
}

const TAGS: Record<HeaderFinding["status"], { tone: Tone; tag: string }> = {
	ok: { tone: "good", tag: "Works" },
	weak: { tone: "warn", tag: "Weak" },
	missing: { tone: "bad", tag: "Missing" },
	optional: { tone: "info", tag: "Optional" },
};

function Report({ headers, https }: { headers: Record<string, string>; https: boolean }) {
	const findings = analyseHeaders(headers, https);
	const notes = headerNotes(headers);
	const core = findings.filter((f) => CORE.includes(f.id));
	const suggestions = findings.flatMap((f) => (f.suggestion && f.status !== "optional" ? [f.suggestion] : []));
	return (
		<>
			<ToolPanel>
				<ToolSectionTitle title="Result" />
				<p className="text-sm font-medium">
					{core.filter((f) => f.status === "ok").length} of the {core.length} basic protections work.
				</p>
				<Findings>
					{findings.map((f) => (
						<Finding key={f.id} {...TAGS[f.status]} title={f.name}>
							<p>{f.detail}</p>
							{f.value && <Quote>{f.value}</Quote>}
						</Finding>
					))}
				</Findings>
				{notes.length > 0 && (
					<>
						<ToolSectionTitle title="Also in the answer" />
						<ul className="list-disc space-y-1 pl-5 text-sm text-(--color-text-secondary) [overflow-wrap:anywhere]">
							{notes.map((n) => (
								<li key={n}>{n}</li>
							))}
						</ul>
					</>
				)}
			</ToolPanel>
			{suggestions.length > 0 && (
				<ToolPanel>
					<div className="flex flex-wrap items-start justify-between gap-2">
						<ToolSectionTitle title="Headers to start from" subtitle="Test them on a copy of your site first. includeSubDomains forces https on every subdomain, and a strict Content-Security-Policy blocks scripts and pictures that you forgot to list." />
						<CopyButton text={suggestions.join("\n")} what="the headers" />
					</div>
					<Quote>{suggestions.join("\n")}</Quote>
				</ToolPanel>
			)}
		</>
	);
}

const WAIT_STEPS = [
	[0, "Our server is opening the page."],
	[4, "The page is slow. Our server waits 12 seconds at each address."],
] as const;

export default function SecurityHeadersChecker() {
	const [mode, setMode] = useState("live");
	const [address, setAddress] = useState("");
	const [answer, setAnswer] = useState<ApiAnswer | null>(null);
	const [problem, setProblem] = useState<ServerProblem | null>(null);
	/** Not for a mistyped address: pasted headers would not help there. */
	const [pasteHelps, setPasteHelps] = useState(false);
	const [pasted, setPasted] = useState("");
	const { busy, run, cancel } = useRequest(40);
	const parsed = useMemo(() => parseHeaders(pasted), [pasted]);

	const check = (raw: string) => {
		setAnswer(null);
		setProblem(null);
		setPasteHelps(false);
		cancel();
		const text = raw.trim();
		let url: URL;
		try {
			url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
			if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) throw new Error("not a web address");
		} catch {
			setProblem(new ServerProblem("Enter a public web address, for example https://example.com."));
			return;
		}
		// A password or token in the address is nobody's business.
		url.username = "";
		url.password = "";
		url.hash = "";
		void run(
			async (signal) => {
				const data = await askServer<ApiAnswer>({ path: `/v1/net/headers?url=${encodeURIComponent(url.href)}`, kind: "net", target: url.host, signal });
				if (!data?.headers) throw new ServerProblem("Our server sent an answer without headers. Try again in a few minutes.");
				return data;
			},
			setAnswer,
			(reason, e) => {
				setPasteHelps(true);
				setProblem(reason === "slow" ? new ServerProblem(`There was no answer about ${url.host} within 40 seconds.`) : asProblem(e));
			},
		);
	};

	return (
		<ToolShell>
			<ToolModeTabs
				tabs={[
					{ value: "live", label: "Live website" },
					{ value: "paste", label: "Paste headers" },
				]}
				value={mode}
				onChange={setMode}
				ariaLabel="Source of the headers"
			/>
			{mode === "live" ? (
				<div className="space-y-6">
					<ToolPanel>
						<form
							className="space-y-4"
							onSubmit={(e) => {
								e.preventDefault();
								check(address);
							}}
						>
							<ToolSectionTitle icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />} title="Page to check" subtitle="The address goes to our server, which opens the page once and returns the headers it got." />
							<ToolField label="Web address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="https://example.com" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} />
							<div className="flex flex-wrap gap-2">
								<Button type="submit" size="lg" className="min-h-11" disabled={busy}>
									Check Headers
								</Button>
								<Button
									type="button"
									size="lg"
									variant="outline"
									className="min-h-11"
									disabled={busy}
									onClick={() => {
										setAddress("https://example.com");
										check("https://example.com");
									}}
								>
									Try example.com
								</Button>
							</div>
						</form>
						<WaitNote isWaiting={busy} steps={WAIT_STEPS} done={answer ? "The headers are here." : ""} />
						{answer && (
							<Facts
								rows={[
									["Page that answered", answer.finalUrl],
									["Status", answer.status],
									(answer.redirectChain?.length ?? 0) > 1 ? ["Redirects on the way", (answer.redirectChain?.length ?? 1) - 1] : null,
								]}
							/>
						)}
						{problem && <ProblemNote problem={problem}>{pasteHelps && "You can also copy the headers yourself and use the Paste headers tab."}</ProblemNote>}
					</ToolPanel>
					{answer && <Report headers={answer.headers} https={answer.finalUrl.startsWith("https:")} />}
				</div>
			) : (
				<div className="space-y-6">
					<ToolPanel>
						<TextField
							id="header-paste"
							label="Response headers"
							value={pasted}
							onChange={setPasted}
							placeholder={"HTTP/2 200\ncontent-type: text/html\nstrict-transport-security: max-age=31536000"}
							hint={
								<>
									From <code>curl -I https://your-site</code>, or from the Network panel of your browser. This text stays in your browser, so it also works for a site inside a company network.
								</>
							}
							tall
							mono
						/>
						{pasted.trim() && Object.keys(parsed).length === 0 && <ErrorText>No header lines found. Each line needs a name, a colon and a value.</ErrorText>}
					</ToolPanel>
					{Object.keys(parsed).length > 0 && <Report headers={parsed} https />}
				</div>
			)}
		</ToolShell>
	);
}
