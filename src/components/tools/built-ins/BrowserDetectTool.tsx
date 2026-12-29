"use client";

import { useEffect, useState } from "react";
import { CopyButton, NoteList, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { type BrowserIdentity, identifyBrowser, isBraveBrowser, readClientHints } from "@/lib/text/dev/client-hints";
import { type Fact, FactList } from "./FactList";

interface Reading {
	identity: BrowserIdentity;
	facts: Fact[];
}

async function read(): Promise<Reading> {
	const [hints, isBrave] = await Promise.all([readClientHints(), isBraveBrowser()]);
	const identity = identifyBrowser(navigator.userAgent, hints, { isBrave, touchPoints: navigator.maxTouchPoints });
	const facts: Fact[] = [
		{ label: "Version", value: identity.version || "Not shared" },
		{ label: "Engine", value: identity.engine, hint: { Blink: "Shared by Chrome, Edge, Opera, Brave, Vivaldi and Samsung Internet", Gecko: "Used by Firefox", WebKit: "Used by Safari, and by nearly all browsers on iPhone and iPad" }[identity.engine] },
		{ label: "Operating system", value: identity.system },
		{ label: "Device", value: [identity.device, identity.model].filter(Boolean).join(", ") },
		{ label: "Processor", value: identity.processor || "Not shared" },
		{ label: "Window", value: `${window.innerWidth} × ${window.innerHeight} CSS pixels` },
		{ label: "Language", value: navigator.languages.join(", ") },
		{ label: "Time zone", value: Intl.DateTimeFormat().resolvedOptions().timeZone },
		{ label: "Cookies", value: navigator.cookieEnabled ? "Allowed" : "Blocked" },
	];
	return { identity, facts };
}

export default function BrowserDetectTool() {
	const [reading, setReading] = useState<Reading | null>(null);

	useEffect(() => {
		let live = true;
		const update = () => void read().then((next) => live && setReading(next));
		update();
		window.addEventListener("resize", update);
		return () => {
			live = false;
			window.removeEventListener("resize", update);
		};
	}, []);

	const name = reading?.identity.browser ?? "";
	const major = reading?.identity.version.split(".")[0] ?? "";
	const report = reading ? [`Browser: ${name}`, ...reading.facts.map((fact) => `${fact.label}: ${String(fact.value)}`)].join("\n") : "";
	return (
		<ToolShell>
			<ToolPanel>
				<ResultHeader title="Your browser">
					<CopyButton text={report} label="Copy for a support request" />
				</ResultHeader>
				<div role="status">
					<p className="text-2xl font-semibold break-words text-(--color-text-primary) sm:text-3xl">{reading ? `${name} ${major}`.trim() : "Reading…"}</p>
					<p className="mt-1 min-h-5 text-sm text-(--color-text-secondary)">{reading ? `on ${reading.identity.system}` : ""}</p>
				</div>
				{reading && <FactList facts={reading.facts} />}
			</ToolPanel>
			{reading && reading.identity.hidden.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle>What your browser does not tell a website</ToolSectionTitle>
					<NoteList notes={reading.identity.hidden} />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
