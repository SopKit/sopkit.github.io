"use client";

import { Trash2 } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { decodeCsv, writeCsv } from "@/lib/csv/table";
import { type HtmlItem, htmlImages, htmlLinks, htmlMeta, missingMeta } from "@/lib/text/html-extract";

type Mode = "link" | "image" | "meta";

const MODES: Record<Mode, { one: string; many: string; file: string; none: string; sample: string }> = {
	link: {
		one: "link",
		many: "links",
		file: "links",
		none: "There is no <a href> in this HTML.",
		sample: '<nav><a href="/docs/">Documentation</a> <a href="#faq">Questions</a></nav>\n<p><a href="https://example.org/partner" rel="nofollow" target="_blank">Partner site</a>\n<a href="mailto:help@example.com">Write to us</a> <a href="/"><img src="logo.png" alt="Home"></a></p>',
	},
	image: {
		one: "picture address",
		many: "picture addresses",
		file: "images",
		none: "There is no picture in this HTML.",
		sample: '<meta property="og:image" content="https://example.com/share.png">\n<img src="/hero.jpg" srcset="/hero-480.jpg 480w, /hero-960.jpg 960w" alt="Shop front" width="960" height="540">\n<img src="/line.svg" alt=""> <img data-src="/later.jpg">\n<div style="background-image: url(\'/paper.png\')"></div>',
	},
	meta: {
		one: "entry",
		many: "entries",
		file: "page-data",
		none: "There is no title, meta tag or heading in this HTML.",
		sample: '<html lang="en"><head>\n<title>Chai recipes for cold mornings</title>\n<meta name="description" content="Five ways to make masala chai at home, with times and amounts.">\n<link rel="canonical" href="https://example.com/chai/">\n<meta property="og:title" content="Chai recipes">\n<script type="application/ld+json">{"@type":"Recipe","name":"Masala chai"}</script>\n</head><body><h1>Chai recipes</h1><h2>Masala chai</h2></body></html>',
	},
};
const SHOWN = 500;

export default function HtmlExtractorTool({ mode }: { mode: Mode }) {
	const definition = MODES[mode];
	const [html, setHtml] = useState(definition.sample);
	const [pageUrl, setPageUrl] = useState("");
	const [show, setShow] = useState<"all" | "other" | "same" | "contact">("all");
	const [unique, setUnique] = useState(true);
	const [fileError, setFileError] = useState("");
	const [items, setItems] = useState<HtmlItem[]>([]);
	const settled = useDeferredValue(html);

	// DOMParser exists only in the browser.
	useEffect(() => {
		const document = new DOMParser().parseFromString(settled, "text/html");
		setItems(mode === "link" ? htmlLinks(document, pageUrl) : mode === "image" ? htmlImages(document, pageUrl) : htmlMeta(document, settled));
	}, [mode, settled, pageUrl]);

	const list = useMemo(() => {
		const wanted = show === "all" ? items : items.filter((item) => item.group === show);
		if (!unique || mode === "meta") return wanted;
		const seen = new Set<string>();
		return wanted.filter((item) => !seen.has(item.value) && seen.add(item.value));
	}, [items, show, unique, mode]);
	const text = list.map((item) => (mode === "meta" ? `${item.kind}: ${item.value}` : item.value)).join("\n");
	const csv = useMemo(() => writeCsv([[mode === "meta" ? "value" : "address", "kind", "details"], ...list.map((item) => [item.value, item.kind, item.detail])], { delimiter: ",", newline: "\r\n", bom: true }), [list, mode]);

	const open = async (file: File | undefined) => {
		if (!file) return;
		if (file.size > 20 * 1024 * 1024) {
			setFileError(`${file.name} is larger than 20 MB.`);
			return;
		}
		try {
			setHtml(decodeCsv(new Uint8Array(await file.arrayBuffer())).text.replace(/^\ufeff/, ""));
			setFileError("");
		} catch {
			setFileError(`${file.name} is not a text file.`);
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="HTML source" fieldId="html-source" hint="In the browser, press Ctrl+U on a page (Cmd+Option+U on a Mac) and copy everything.">
					<Textarea id="html-source" value={html} onChange={(event) => setHtml(event.target.value)} spellCheck={false} className="min-h-52 font-mono text-sm" placeholder="Paste the source of a page or a part of it" />
				</ToolField>
				{(html === definition.sample || !html.trim()) && <ToolDropzone title="Open an HTML file" subtitle="HTML, HTM or a saved page, up to 20 MB" accept=".html,.htm,.xhtml,.txt,text/html,text/plain" onFiles={(files) => void open(files[0])} enablePaste={false} />}
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
				<div>
					<Button type="button" size="sm" variant="ghost" onClick={() => setHtml("")} disabled={!html}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
				{mode !== "meta" && (
					<div className="grid gap-4 sm:grid-cols-2">
						<ToolField label="Address of the page" fieldId="html-base" hint="Optional. Makes /docs/ a full address.">
							<Input id="html-base" type="url" inputMode="url" value={pageUrl} onChange={(event) => setPageUrl(event.target.value)} placeholder="https://example.com/blog/" autoComplete="off" />
						</ToolField>
						{mode === "link" && <SelectField label="Show" value={show} onChange={setShow} options={[{ value: "all", label: "All links" }, { value: "other", label: "Links to other sites" }, { value: "same", label: "Links inside the site" }, { value: "contact", label: "E-mail and phone links" }]} />}
						<SwitchRow id="html-unique" label="List each address once" checked={unique} onChange={setUnique} />
					</div>
				)}
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title={<span role="status">{list.length.toLocaleString("en-US")} {list.length === 1 ? definition.one : definition.many}</span>}>
					<CopyButton text={text} label="Copy list" variant="default" />
					<SaveButton content={csv} name={`${definition.file}.csv`} type="text/csv;charset=utf-8" label="Download .csv" disabled={!list.length} />
				</ResultHeader>
				{list.length ? (
					<ul className="max-h-[32rem] divide-y divide-(--color-border) overflow-auto" aria-label={`Found ${definition.many}`} tabIndex={0}>
						{list.slice(0, SHOWN).map((item, i) => (
							<li key={i} className="flex items-center justify-between gap-3 py-2">
								<div className="min-w-0">
									{mode === "meta" && <p className="text-xs font-semibold text-(--color-text-secondary)">{item.kind}</p>}
									<p className="font-mono text-sm break-all text-(--color-text-primary)">{item.value.length > 300 ? `${item.value.slice(0, 300)}…` : item.value}</p>
									{(item.detail || mode === "image") && <p className="text-xs text-(--color-text-secondary)">{[mode === "image" && item.kind, item.detail].filter(Boolean).join(": ")}</p>}
								</div>
								<CopyButton text={item.value} ariaLabel={`Copy ${item.value.slice(0, 80)}`} iconOnly variant="ghost" />
							</li>
						))}
					</ul>
				) : (
					<p className="text-sm text-(--color-text-secondary)">{!settled.trim() ? "Paste some HTML to start." : items.length ? "No link of this kind." : definition.none}</p>
				)}
				{list.length > SHOWN && <p className="text-sm text-(--color-text-secondary)">The first {SHOWN} are shown. Copy and download include all {list.length.toLocaleString("en-US")}.</p>}
				{mode === "meta" && list.length > 0 && <NoteList notes={missingMeta(items)} />}
			</ToolPanel>
		</ToolShell>
	);
}
