"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SaveButton } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { buildXmlPrompt, closesEarly, type PromptPart, readXmlPrompt, TAG_NAME, type TagNode } from "@/lib/ai/xml-prompt";

const START: (PromptPart & { id: number })[] = [
	{ id: 1, tag: "document", text: "Returns are open for 14 days after delivery. Sale items can be exchanged but not refunded." },
	{ id: 2, tag: "examples", text: "<example>\nQuestion: Can I return a full-price mug after ten days?\nAnswer: Yes. Returns are open for 14 days.\n</example>" },
	{ id: 3, tag: "instructions", text: "Answer the customer's question from the document. If the document does not say, reply that you will ask a colleague." },
	{ id: 4, tag: "output_format", text: "One or two sentences, no greeting." },
];
const SAMPLE = "<instructions>\nCompare the two reports and list the figures that differ.\n</instructions>\n\n<documents>\n<document index=\"1\">\nSales in March: 412\n</document>\n<document index=\"2\">\nSales in March: 421\n</documents>";

function Tree({ nodes }: { nodes: TagNode[] }) {
	return (
		<ul className="space-y-1 border-l border-(--color-border) pl-3">
			{nodes.map((node) => (
				<li key={`${node.line}-${node.name}`}>
					<p className="break-words text-sm text-(--color-text-primary)">
						<code className="font-mono">&lt;{node.name}&gt;</code>
						<span className="text-(--color-text-secondary)">
							{" "}
							line {node.line}
							{node.snippet && `: ${node.snippet}`}
						</span>
					</p>
					{node.children.length > 0 && <Tree nodes={node.children} />}
				</li>
			))}
		</ul>
	);
}

export default function XmlPromptFormatter() {
	const [mode, setMode] = useState("build");
	const [parts, setParts] = useState(START);
	const [source, setSource] = useState(SAMPLE);
	const nextId = useRef(START.length + 1);

	const change = (id: number, next: Partial<PromptPart>) => setParts((current) => current.map((part) => (part.id === id ? { ...part, ...next } : part)));
	const built = useMemo(() => {
		try {
			return { text: buildXmlPrompt(parts), error: "" };
		} catch (error) {
			return { text: "", error: (error as Error).message };
		}
	}, [parts]);
	const warnings = parts.filter(closesEarly).map(({ tag }) => `The text of <${tag}> holds </${tag}>, which ends the section too early. Rename the tag.`);
	const check = useMemo(() => readXmlPrompt(source), [source]);

	return (
		<ToolShell>
			<ToolModeTabs
				tabs={[
					{ value: "build", label: "Write a prompt" },
					{ value: "check", label: "Check a prompt" },
				]}
				value={mode}
				onChange={setMode}
				ariaLabel="Write or check"
			/>
			{mode === "build" ? (
				<>
					<ToolPanel>
						<ToolSectionTitle>Sections</ToolSectionTitle>
						<div className="space-y-5">
							{parts.map((part) => (
								<div key={part.id} className="space-y-2">
									<div className="flex items-end gap-2">
										<ToolField label="Tag name" className="min-w-0 flex-1" value={part.tag} error={part.text.trim() && !TAG_NAME.test(part.tag) ? "Use letters, digits, - and _. Start with a letter." : undefined} onChange={(event) => change(part.id, { tag: event.target.value.trim() })} />
										<Button variant="ghost" aria-label={`Remove section ${part.tag}`} onClick={() => setParts((current) => current.filter((other) => other.id !== part.id))}>
											<Trash2 className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
									<Textarea rows={4} aria-label={`Text of ${part.tag || "this section"}`} value={part.text} onChange={(event) => change(part.id, { text: event.target.value })} />
								</div>
							))}
						</div>
						<Button variant="outline" size="sm" className="mt-4" onClick={() => setParts((current) => [...current, { id: nextId.current++, tag: "context", text: "" }])}>
							<Plus className="h-4 w-4" aria-hidden="true" /> Add a section
						</Button>
					</ToolPanel>
					{built.error ? (
						<ErrorNote>{built.error}</ErrorNote>
					) : (
						<ToolPanel>
							<ResultHeader title="Prompt">
								<CopyButton text={built.text} label="Copy prompt" />
								<SaveButton content={built.text} name="prompt.txt" disabled={!built.text} />
							</ResultHeader>
							<pre className={`mt-3 ${PRE_CLASS}`}>{built.text || "Fill in at least one section."}</pre>
							<NoteList notes={warnings} className="mt-3 text-(--color-text-error)" />
						</ToolPanel>
					)}
				</>
			) : (
				<>
					<ToolPanel>
						<ToolField label="Prompt with tags">
							<Textarea rows={12} className="font-mono text-sm" value={source} onChange={(event) => setSource(event.target.value)} />
						</ToolField>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle>Result</ToolSectionTitle>
						<p className="text-sm text-(--color-text-primary)" role="status">
							{check.problems.length ? `${check.problems.length} ${check.problems.length === 1 ? "tag needs" : "tags need"} attention.` : check.tree.length ? "Every tag is closed." : "No tags found."}
						</p>
						<NoteList notes={check.problems} className="mt-2 text-(--color-text-error)" />
						{check.tree.length > 0 && (
							<div className="mt-4">
								<Tree nodes={check.tree} />
							</div>
						)}
						{check.outside > 0 && check.tree.length > 0 && <p className="mt-3 text-sm text-(--color-text-secondary)">{check.outside.toLocaleString("en-US")} characters stand outside any tag.</p>}
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
