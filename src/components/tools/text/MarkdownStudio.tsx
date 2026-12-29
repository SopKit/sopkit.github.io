"use client";

import { Bold, Code, Heading2, Italic, Link2, List, ListOrdered, Printer, Quote, Trash2 } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, ErrorNote, PRE_CLASS, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToolStorage } from "@/hooks/useToolStorage";
import { countWords } from "@/lib/text/count";
import { documentTitle, fileStem, htmlPage, markdownToHtml, markdownToPlain } from "@/lib/text/markdown";

const SAMPLE = `# Release notes 2.4

Thanks to everyone who sent a **bug report**. The full list is in the [change log](https://example.com/changes).

## What changed

1. Export works for files over *50 MB*
2. \`config_file\` accepts a relative path
   - on Linux and macOS
   - on Windows

| Plan | Seats | Price |
| ---- | ----: | ----: |
| Team |    10 |   $49 |
| Firm |    50 |  $199 |

- [x] Update the manual
- [ ] Tell the support team

> Back up your settings before you update.

\`\`\`bash
app update --version 2.4
\`\`\`
`;

type Target = "html" | "editor" | "pdf";
type View = "preview" | "html";
type Paper = "A4" | "Letter" | "A5" | "Legal";

const PAPERS: { value: Paper; label: string }[] = [
	{ value: "A4", label: "A4 (210 × 297 mm)" },
	{ value: "Letter", label: "US Letter (8.5 × 11 in)" },
	{ value: "A5", label: "A5 (148 × 210 mm)" },
	{ value: "Legal", label: "US Legal (8.5 × 14 in)" },
];
const MARGINS = [
	{ value: "12", label: "Narrow, 12 mm" },
	{ value: "20", label: "Normal, 20 mm" },
	{ value: "30", label: "Wide, 30 mm" },
];
const SIZES = ["10", "11", "12", "14"].map((value) => ({ value, label: `${value} pt` }));

const TOOLS = [
	{ label: "Heading", icon: Heading2, prefix: "## ", line: true },
	{ label: "Bold", icon: Bold, prefix: "**", suffix: "**", filler: "bold text" },
	{ label: "Italic", icon: Italic, prefix: "*", suffix: "*", filler: "italic text" },
	{ label: "Link", icon: Link2, prefix: "[", suffix: "](https://)", filler: "link text" },
	{ label: "Code", icon: Code, prefix: "`", suffix: "`", filler: "code" },
	{ label: "Quote", icon: Quote, prefix: "> ", line: true },
	{ label: "Bulleted list", icon: List, prefix: "- ", line: true },
	{ label: "Numbered list", icon: ListOrdered, prefix: "1. ", line: true },
];

type Cleaner = (html: string) => string;

/** DOMPurify needs a browser, so it loads after the first paint. */
function useCleaner(): Cleaner | null {
	const [cleaner, setCleaner] = useState<{ run: Cleaner } | null>(null);
	useEffect(() => {
		let live = true;
		void import("dompurify").then(({ default: purify }) => {
			if (live) setCleaner({ run: (html) => purify.sanitize(html, { FORBID_TAGS: ["style", "form"], ADD_ATTR: ["target"] }) });
		});
		return () => {
			live = false;
		};
	}, []);
	return cleaner?.run ?? null;
}

export default function MarkdownStudio({ target = "html" }: { target?: Target }) {
	const [draft, setDraft] = useToolStorage<string>("markdown-editor", "draft", SAMPLE);
	const [typed, setTyped] = useState(SAMPLE);
	const source = target === "editor" ? draft : typed;
	const setSource = target === "editor" ? setDraft : setTyped;
	const [view, setView] = useState<View>(target === "html" ? "html" : "preview");
	const [breaks, setBreaks] = useState(false);
	const [headingIds, setHeadingIds] = useState(false);
	const [wholePage, setWholePage] = useState(false);
	const [webImages, setWebImages] = useState(false);
	const [paper, setPaper] = useState<Paper>("A4");
	const [margin, setMargin] = useState("20");
	const [fontSize, setFontSize] = useState("11");
	const [error, setError] = useState("");
	const field = useRef<HTMLTextAreaElement>(null);
	const clean = useCleaner();

	// Long documents keep typing smooth: the result follows a moment later.
	const settled = useDeferredValue(source);
	const raw = useMemo(() => markdownToHtml(settled, { breaks, headingIds }), [settled, breaks, headingIds]);
	const body = useMemo(() => (clean ? clean(raw) : ""), [clean, raw]);
	const title = useMemo(() => documentTitle(settled), [settled]);
	const words = useMemo(() => countWords(markdownToPlain(settled)), [settled]);
	const removed = clean !== null && /<(script|iframe|object|embed|form|style)\b|<[^>]*\s(?:on\w+\s*=|(?:href|src)\s*=\s*["']?\s*javascript:)/i.test(raw);
	const hasWebImage = /<img\b[^>]*\ssrc="https?:/i.test(body);
	const html = wholePage ? htmlPage(body, { title }) : body;
	const name = fileStem(title);

	const openFile = async (file: File | undefined) => {
		if (!file) return;
		if (file.size > 5 * 1024 * 1024) {
			setError(`${file.name} is larger than 5 MB. Split the document first.`);
			return;
		}
		const text = await file.text();
		if (text.includes("\u0000")) {
			setError(`${file.name} is not a text file.`);
			return;
		}
		setError("");
		setSource(text);
	};

	const apply = (tool: (typeof TOOLS)[number]) => {
		const element = field.current;
		if (!element) return;
		const { selectionStart: from, selectionEnd: to } = element;
		let next: string;
		let start: number;
		let end: number;
		if (tool.line) {
			const lineStart = source.lastIndexOf("\n", from - 1) + 1;
			const block = source.slice(lineStart, to);
			const marked = block.split("\n").map((line, index) => (tool.prefix === "1. " ? `${index + 1}. ` : tool.prefix) + line).join("\n");
			next = source.slice(0, lineStart) + marked + source.slice(to);
			start = lineStart;
			end = lineStart + marked.length;
		} else {
			const words = source.slice(from, to) || tool.filler || "";
			next = source.slice(0, from) + tool.prefix + words + (tool.suffix ?? "") + source.slice(to);
			start = from + tool.prefix.length;
			end = start + words.length;
		}
		setSource(next);
		requestAnimationFrame(() => {
			element.focus();
			element.setSelectionRange(start, end);
		});
	};

	const print = () => {
		if (!body.trim()) {
			setError("Write or open some Markdown first.");
			return;
		}
		setError("");
		const frame = document.createElement("iframe");
		frame.title = "Document to print";
		frame.setAttribute("sandbox", "allow-same-origin allow-modals");
		frame.setAttribute("aria-hidden", "true");
		frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
		frame.srcdoc = htmlPage(body, {
			title,
			policy: webImages ? "preview-with-images" : "preview",
			fontSize: Number(fontSize),
			css: `@page{size:${paper};margin:${margin}mm}body{margin:0}`,
		});
		frame.onload = () => {
			const view = frame.contentWindow;
			if (!view) return;
			view.onafterprint = () => setTimeout(() => frame.remove(), 1000);
			view.focus();
			view.print();
		};
		document.body.appendChild(frame);
	};

	const preview = (
		<iframe
			title="Preview of the document"
			sandbox=""
			className="h-[28rem] w-full rounded-(--radius-container) border border-(--color-border) bg-white"
			srcDoc={htmlPage(body, {
				title,
				policy: webImages ? "preview-with-images" : "preview",
				fontSize: target === "pdf" ? Number(fontSize) : undefined,
				css: "body{margin:1rem}",
			})}
		/>
	);

	return (
		<ToolShell>
			<ToolPanel>
				<ResultHeader title="Markdown">
					<Button type="button" size="sm" variant="ghost" disabled={!source} onClick={() => { setSource(""); setError(""); field.current?.focus(); }}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</ResultHeader>
				<div role="group" aria-label="Formatting" className="flex flex-wrap gap-1">
					{TOOLS.map((tool) => (
						<Button key={tool.label} type="button" size="sm" variant="ghost" title={tool.label} aria-label={tool.label} onClick={() => apply(tool)}>
							<tool.icon className="h-4 w-4" aria-hidden="true" />
						</Button>
					))}
				</div>
				<ToolField label="Markdown source" fieldId="markdown-source" hint={target === "editor" ? "Your draft stays in this browser until you clear it." : undefined}>
					<Textarea id="markdown-source" ref={field} value={source} onChange={(event) => setSource(event.target.value)} spellCheck={target === "editor"} placeholder="# Title" className="min-h-72 font-mono text-sm" />
				</ToolField>
				<p className="text-xs text-(--color-text-secondary)">
					{words.toLocaleString("en-US")} words, {Array.from(source).length.toLocaleString("en-US")} characters of Markdown
				</p>
				{(source === SAMPLE || !source.trim()) && (
					<ToolDropzone title="Open a Markdown file" subtitle="Drop a .md or .txt file here, or select one. Up to 5 MB." accept=".md,.markdown,.mdown,.txt,text/markdown,text/plain" onFiles={(files) => void openFile(files[0])} enablePaste={false} />
				)}
				{error && <ErrorNote>{error}</ErrorNote>}
			</ToolPanel>

			{target === "pdf" && (
				<ToolPanel>
					<ToolSectionTitle>Page setup</ToolSectionTitle>
					<div className="grid gap-4 sm:grid-cols-3">
						<SelectField label="Paper size" value={paper} onChange={setPaper} options={PAPERS} />
						<SelectField label="Margins" value={margin} onChange={setMargin} options={MARGINS} />
						<SelectField label="Text size" value={fontSize} onChange={setFontSize} options={SIZES} />
					</div>
					<Button type="button" onClick={print} disabled={!clean}>
						<Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
					</Button>
					<p className="text-sm text-(--color-text-secondary)">
						The print window of your browser opens. Choose <strong>Save as PDF</strong> as the printer. The file gets real text that you can search and copy, and long documents run over several pages.
					</p>
				</ToolPanel>
			)}

			<ToolPanel>
				{target !== "pdf" && (
					<ToolModeTabs
						ariaLabel="Result"
						value={view}
						onChange={(value) => setView(value as View)}
						tabs={target === "html" ? [{ value: "html", label: "HTML code" }, { value: "preview", label: "Preview" }] : [{ value: "preview", label: "Preview" }, { value: "html", label: "HTML code" }]}
					/>
				)}
				<ResultHeader title={target === "pdf" ? "Preview" : view === "html" ? "HTML code" : "Preview"}>
					{target !== "pdf" && (
						<>
							<CopyButton text={html} label="Copy HTML" />
							<SaveButton content={htmlPage(body, { title })} name={`${name}.html`} type="text/html;charset=utf-8" label="Download .html" disabled={!body} />
						</>
					)}
					<SaveButton content={source} name={`${name}.md`} type="text/markdown;charset=utf-8" label="Download .md" disabled={!source} />
				</ResultHeader>
				{target === "pdf" || view === "preview" ? preview : (
					<pre className={`${PRE_CLASS} max-h-[28rem]`} tabIndex={0} aria-label="HTML code"><code>{html || "The HTML appears here."}</code></pre>
				)}
				<div className="grid gap-3 sm:grid-cols-2">
					<SwitchRow id="markdown-breaks" label="Keep single line breaks" hint="Standard Markdown joins them into one paragraph." checked={breaks} onChange={setBreaks} />
					{target !== "pdf" && <SwitchRow id="markdown-ids" label="Add ids to headings" hint="For links such as #what-changed, with GitHub's rules." checked={headingIds} onChange={setHeadingIds} />}
					{target !== "pdf" && <SwitchRow id="markdown-page" label="Copy a complete page" hint="Adds the head and a small style sheet around the HTML." checked={wholePage} onChange={setWholePage} />}
					{hasWebImage && <SwitchRow id="markdown-images" label="Load pictures from the web" hint="Off: your browser contacts no other site for the preview." checked={webImages} onChange={setWebImages} />}
				</div>
				{removed && <p className="text-sm text-(--color-text-secondary)">Scripts, forms, embedded frames and event attributes in the source were removed from the HTML.</p>}
			</ToolPanel>
		</ToolShell>
	);
}
