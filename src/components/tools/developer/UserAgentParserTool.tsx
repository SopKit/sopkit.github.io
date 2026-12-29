"use client";

import { MonitorSmartphone, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyButton, NoteList, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { agentRows, readAgent } from "@/lib/text/dev/user-agent";

const EXAMPLES = [
	{ name: "iPhone", text: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" },
	{ name: "Android phone", text: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36" },
	{ name: "Edge on Windows", text: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0" },
	{ name: "Googlebot", text: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/142.0.0.0 Safari/537.36" },
];

function thisDevice(): { label: string; value: string }[] {
	const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
	return [
		{ label: "Screen", value: `${screen.width} × ${screen.height} CSS pixels, ${Number(devicePixelRatio.toFixed(2))} device pixels for each` },
		{ label: "Window", value: `${innerWidth} × ${innerHeight}` },
		{ label: "Processor threads", value: navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : "Not shared" },
		{ label: "Memory", value: memory ? `${memory} GB or more (the browser rounds and limits this number)` : "Not shared by this browser" },
		{ label: "Languages", value: navigator.languages.join(", ") },
		{ label: "Time zone", value: Intl.DateTimeFormat().resolvedOptions().timeZone },
		{ label: "Touch points", value: String(navigator.maxTouchPoints) },
	];
}

function Rows({ rows }: { rows: { label: string; value: string }[] }) {
	return (
		<dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[12rem_1fr]">
			{rows.map((row) => (
				<div key={row.label} className="contents">
					<dt className="text-(--color-text-secondary)">{row.label}</dt>
					<dd className="min-w-0 break-words font-medium text-(--color-text-primary)">{row.value}</dd>
				</div>
			))}
		</dl>
	);
}

export default function UserAgentParserTool() {
	const [text, setText] = useState("");
	const [own, setOwn] = useState("");
	const [device, setDevice] = useState<{ label: string; value: string }[]>([]);

	useEffect(() => {
		setOwn(navigator.userAgent);
		setText((current) => current || navigator.userAgent);
		const read = () => setDevice(thisDevice());
		read();
		window.addEventListener("resize", read);
		return () => window.removeEventListener("resize", read);
	}, []);

	const info = useMemo(() => (text.trim() ? readAgent(text) : null), [text]);
	const rows = info ? agentRows(info) : [];
	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="User-Agent text" fieldId="agent-input" hint={text === own && own ? "This is what your browser sends now." : undefined}>
					<Textarea id="agent-input" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} className="min-h-24 break-all font-mono text-sm" placeholder="Mozilla/5.0 (…)" />
				</ToolField>
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" variant="outline" disabled={text === own} onClick={() => setText(own)}>
						<MonitorSmartphone className="h-4 w-4" aria-hidden="true" /> My browser
					</Button>
					{EXAMPLES.map((example) => (
						<Button key={example.name} type="button" size="sm" variant="outline" onClick={() => setText(example.text)}>
							{example.name}
						</Button>
					))}
					<CopyButton text={text} label="Copy text" />
					<Button type="button" size="sm" variant="ghost" disabled={!text} onClick={() => setText("")}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
			</ToolPanel>
			{info && (
				<ToolPanel>
					<ResultHeader title="What it says">
						<CopyButton text={rows.map((row) => `${row.label}: ${row.value}`).join("\n")} label="Copy result" />
					</ResultHeader>
					<Rows rows={rows} />
					<NoteList notes={info.notes} />
				</ToolPanel>
			)}
			{device.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle>What else a page can see on this device</ToolSectionTitle>
					<Rows rows={device} />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
