"use client";

import { Play, RotateCcw, Trash2 } from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, ResultHeader, SaveButton, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type ConsoleLine, type PlaygroundParts, playgroundPage, savedPage } from "@/lib/text/dev/playground";
import { cn } from "@/lib/utils";

type Pane = keyof PlaygroundParts;

const SAMPLES: Record<Pane, PlaygroundParts> = {
	html: {
		html: '<h1>Tea order</h1>\n<p>Cups: <output id="count">1</output></p>\n<button id="more">One more</button>',
		css: "body {\n  font-family: system-ui;\n  padding: 1rem;\n}\nbutton {\n  padding: .5rem 1rem;\n}",
		js: 'let cups = 1;\ndocument.querySelector("#more").onclick = () => {\n  cups += 1;\n  document.querySelector("#count").textContent = cups;\n  console.log("cups:", cups);\n};',
	},
	css: {
		html: '<div class="card">\n  <h2>Assam tea</h2>\n  <p>Strong and dark.</p>\n  <a href="#">Order</a>\n</div>',
		css: ".card {\n  max-width: 16rem;\n  padding: 1rem 1.25rem;\n  border-radius: 12px;\n  font-family: system-ui;\n  background: linear-gradient(135deg, #fff7e6, #ffe0b3);\n}\n.card a:hover {\n  color: crimson;\n}",
		js: "",
	},
	js: {
		html: "",
		css: "",
		js: 'const orders = [\n  { tea: "Assam", cups: 2 },\n  { tea: "Sencha", cups: 5 },\n];\n\nconst total = orders.reduce((sum, order) => sum + order.cups, 0);\nconsole.log("Cups:", total);\nconsole.log(orders.filter((order) => order.cups > 2));',
	},
};

const PANES: { value: Pane; label: string }[] = [{ value: "html", label: "HTML" }, { value: "css", label: "CSS" }, { value: "js", label: "JavaScript" }];

/** Tab puts in two spaces. Escape first lets the key move on to the next field, so nobody is locked in. */
function useTabKey(change: (value: string) => void) {
	const free = useRef(false);
	return (event: KeyboardEvent<HTMLTextAreaElement>) => {
		if (event.key === "Escape") free.current = true;
		else if (event.key === "Tab" && !event.shiftKey && !free.current) {
			event.preventDefault();
			const box = event.currentTarget;
			const { selectionStart, selectionEnd, value } = box;
			change(`${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`);
			requestAnimationFrame(() => box.setSelectionRange(selectionStart + 2, selectionStart + 2));
		} else if (event.key !== "Tab" && event.key !== "Shift") free.current = false;
	};
}

export default function CodePlayground({ start = "html" }: { start?: Pane }) {
	const sample = SAMPLES[start];
	const [parts, setParts] = useState<PlaygroundParts>(sample);
	const [pane, setPane] = useState<Pane>(start);
	const [live, setLive] = useState(start !== "js");
	const [web, setWeb] = useState(false);
	const [page, setPage] = useState("");
	const [lines, setLines] = useState<ConsoleLine[]>([]);
	const [runs, setRuns] = useState(0);
	const channel = useRef("");
	const change = useCallback((value: string) => setParts((current) => ({ ...current, [pane]: value })), [pane]);
	const onKeyDown = useTabKey(change);

	const run = useCallback(() => {
		// Lines of an older run carry an older name and are dropped.
		channel.current = crypto.randomUUID();
		setLines([]);
		setPage(playgroundPage(parts, channel.current, web));
		setRuns((count) => count + 1);
	}, [parts, web]);

	useEffect(() => {
		if (!live) return;
		const timer = setTimeout(run, 500);
		return () => clearTimeout(timer);
	}, [live, run]);

	useEffect(() => {
		const listen = (event: MessageEvent) => {
			if (event.origin !== "null" || !event.data || event.data.channel !== channel.current) return;
			setLines((current) => [...current, { kind: event.data.kind, text: String(event.data.text) }]);
		};
		window.addEventListener("message", listen);
		return () => window.removeEventListener("message", listen);
	}, []);

	const file = useMemo(() => savedPage(parts, "My page"), [parts]);
	const visible = start !== "js" || parts.html.trim() !== "" || parts.css.trim() !== "" || /\bdocument\b/.test(parts.js);
	const output = (
		<ToolPanel key="console">
			<ResultHeader title="Console">
				<CopyButton text={lines.map((line) => line.text).join("\n")} label="Copy output" />
			</ResultHeader>
			<div role="log" aria-label="Console output" className="max-h-80 min-h-16 overflow-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3 font-mono text-sm">
				{lines.length === 0 && <p className="text-(--color-text-secondary)">{runs === 0 ? "Press Run to start the code." : "No output. Use console.log() to print a value."}</p>}
				{lines.map((line, i) => (
					<p key={i} className={cn("whitespace-pre-wrap break-words border-b border-(--color-border) py-1 last:border-0", line.kind === "error" ? "text-(--color-text-error)" : line.kind === "warn" ? "font-semibold text-(--color-text-primary)" : "text-(--color-text-primary)")}>
						{line.kind === "error" ? "Error: " : line.kind === "warn" ? "Warning: " : ""}
						{line.text}
					</p>
				))}
			</div>
		</ToolPanel>
	);
	const preview = (
		<ToolPanel key="preview">
			<ResultHeader title="Preview" />
			<iframe key={runs} title="Preview of your page" sandbox="allow-scripts allow-modals" srcDoc={page} className="h-96 w-full rounded-(--radius-container) border border-(--color-border) bg-white" />
		</ToolPanel>
	);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolModeTabs ariaLabel="Code" value={pane} onChange={(value) => setPane(value as Pane)} tabs={PANES} />
				<ToolField label={PANES.find((item) => item.value === pane)?.label ?? ""} fieldId={`play-${pane}`} hint="Tab adds two spaces. Press Escape, then Tab, to leave the box.">
					<Textarea key={pane} id={`play-${pane}`} value={parts[pane]} onChange={(event) => change(event.target.value)} onKeyDown={onKeyDown} spellCheck={false} autoCapitalize="off" autoCorrect="off" className="min-h-64 font-mono text-sm" />
				</ToolField>
				<div className="flex flex-wrap items-center gap-2">
					<Button type="button" onClick={run}>
						<Play className="h-4 w-4" aria-hidden="true" /> Run
					</Button>
					<SaveButton content={file} name="page.html" type="text/html;charset=utf-8" label="Download .html" />
					<CopyButton text={file} label="Copy page" />
					<Button type="button" size="sm" variant="ghost" onClick={() => setParts({ html: "", css: "", js: "" })}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
					<Button type="button" size="sm" variant="ghost" onClick={() => setParts(sample)}>
						<RotateCcw className="h-4 w-4" aria-hidden="true" /> Example
					</Button>
				</div>
				<SwitchRow id="play-live" label="Run while I type" checked={live} onChange={setLive} />
				<SwitchRow id="play-web" label="Allow files from the web" hint="For libraries, fonts and pictures of other sites. Those sites then see your address." checked={web} onChange={setWeb} />
			</ToolPanel>
			{start === "js" ? [output, visible && preview] : [preview, output]}
			{!visible && page && <iframe key={`hidden-${runs}`} title="Code runner" sandbox="allow-scripts allow-modals" srcDoc={page} className="sr-only" tabIndex={-1} aria-hidden="true" />}
		</ToolShell>
	);
}
