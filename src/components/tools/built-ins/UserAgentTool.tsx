"use client";

import { useEffect, useState } from "react";
import { CopyButton, PRE_CLASS, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Textarea } from "@/components/ui/textarea";
import { explainAgent, hintHeaders, readClientHints } from "@/lib/text/dev/client-hints";

export default function UserAgentTool() {
	const [agent, setAgent] = useState("");
	const [headers, setHeaders] = useState<{ always: string[]; onRequest: string[] } | null | undefined>(undefined);

	useEffect(() => {
		let live = true;
		setAgent(navigator.userAgent);
		void readClientHints().then((hints) => live && setHeaders(hints && hintHeaders(hints)));
		return () => {
			live = false;
		};
	}, []);

	const pieces = explainAgent(agent);
	return (
		<ToolShell>
			<ToolPanel>
				<ResultHeader title="Your User-Agent">
					<CopyButton text={agent} label="Copy" variant="default" />
				</ResultHeader>
				<Textarea readOnly aria-label="Your User-Agent" className="min-h-24 break-all bg-(--color-background-muted) font-mono text-sm" value={agent} placeholder="Reading…" />
				{pieces.length > 0 && (
					<ul className="divide-y divide-(--color-border)" aria-label="What each piece means">
						{pieces.map(({ piece, meaning }, i) => (
							<li key={i} className="grid gap-1 py-2 text-sm sm:grid-cols-[minmax(0,18rem)_1fr] sm:gap-4">
								<code className="font-mono break-words text-(--color-text-primary) [overflow-wrap:anywhere]">{piece}</code>
								<span className="text-(--color-text-secondary)">{meaning}</span>
							</li>
						))}
					</ul>
				)}
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title="Client hints">
					<CopyButton text={headers ? [...headers.always, ...headers.onRequest].join("\n") : ""} label="Copy hints" />
				</ResultHeader>
				{headers === null ? (
					<p className="text-sm text-(--color-text-primary)">This browser does not send client hints. Firefox and Safari do not have them, so the line above is all that a site gets.</p>
				) : headers ? (
					<>
						<p className="text-sm text-(--color-text-primary)">Chromium browsers put the details that left the User-Agent into separate headers. Every https site gets these:</p>
						<pre className={PRE_CLASS} tabIndex={0} aria-label="Hints for every site">{headers.always.join("\n") || "(none)"}</pre>
						<p className="text-sm text-(--color-text-primary)">A site gets these only if it asks for them:</p>
						<pre className={PRE_CLASS} tabIndex={0} aria-label="Hints on request">{headers.onRequest.join("\n") || "(your browser refused them)"}</pre>
					</>
				) : (
					<p className="text-sm text-(--color-text-secondary)">Reading…</p>
				)}
				<p className="text-xs text-(--color-text-secondary)">Read with JavaScript on your device. An extension or a proxy that changes only the network request does not show up here.</p>
			</ToolPanel>
		</ToolShell>
	);
}
