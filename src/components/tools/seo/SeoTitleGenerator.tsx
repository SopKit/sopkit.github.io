"use client";

import { useState } from "react";
import { CopyButton, PickField } from "@/components/tools/seo/HeadTagOutput";
import { SearchResultPreview, WidthMeter } from "@/components/tools/seo/SearchResultPreview";
import { useTextMeasure } from "@/components/tools/seo/useTextMeasure";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { escapeAttribute } from "@/lib/seo-tools/head-tags";
import { DESCRIPTION_LIMIT, TITLE_LIMIT } from "@/lib/seo-tools/text-width";
import { draftDescriptions, type DraftInput, draftTitles, PAGE_TYPES, type PageType } from "@/lib/seo-tools/title-drafts";

const OTHER_EXAMPLE = "electric geyser";
const PLACE_EXAMPLE = "Ranchi";
const COUNT_EXAMPLE = "12";
const EMPTY: DraftInput = { type: "howto", topic: "", other: "", detail: "", contents: "", place: "", count: "" };
const SAMPLE: DraftInput = { ...EMPTY, topic: PAGE_TYPES[0].topicExample, detail: PAGE_TYPES[0].detailExample, contents: PAGE_TYPES[0].contentsExample };

export default function SeoTitleGenerator() {
	const [input, setInput] = useState(SAMPLE);
	const [brand, setBrand] = useState("Example Kitchen");
	const [picked, setPicked] = useState({ title: 0, description: 0 });
	const measure = useTextMeasure();
	const type = PAGE_TYPES.find((page) => page.value === input.type) ?? PAGE_TYPES[0];

	const suffix = brand.trim() ? ` | ${brand.trim()}` : "";
	const titles = draftTitles(input).map((title) => title + suffix);
	const descriptions = draftDescriptions(input);
	const title = titles[picked.title] ?? titles[0] ?? "";
	const description = descriptions[picked.description] ?? descriptions[0] ?? "";
	const set = (key: keyof DraftInput) => (event: { target: { value: string } }) => setInput((previous) => ({ ...previous, [key]: event.target.value }));

	const choices = (kind: "title" | "description", list: string[], chosen: string, limit: number) => (
		<fieldset className="space-y-3">
			<legend className="mb-2 text-sm font-semibold">{kind === "title" ? "Title drafts" : "Description drafts"}</legend>
			{list.map((text, index) => (
				<label key={text} className={`flex cursor-pointer items-start gap-3 rounded-(--radius-container) border p-3 ${text === chosen ? "border-(--color-border-emphasized) bg-(--color-background-muted)" : "border-(--color-border)"}`}>
					<input type="radio" name={`draft-${kind}`} className="mt-1 h-4 w-4 shrink-0" checked={text === chosen} onChange={() => setPicked((previous) => ({ ...previous, [kind]: index }))} />
					<span className="min-w-0 flex-1 space-y-2">
						<span className="block text-sm break-words">{text}</span>
						<WidthMeter label="Length" text={text} limit={limit} measure={measure[kind]} />
					</span>
				</label>
			))}
		</fieldset>
	);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="About the page" subtitle="An example is filled in. The drafts use only what you type here." />
						<PickField
							id="draft-type"
							label="Kind of page"
							value={input.type}
							onChange={(value) => {
								const next = PAGE_TYPES.find((page) => page.value === value) ?? PAGE_TYPES[0];
								// Swap the example for one that suits the new type, but never overwrite the visitor's own words.
								setInput((previous) => {
									const before = PAGE_TYPES.find((page) => page.value === previous.type) ?? PAGE_TYPES[0];
									const example = previous.topic === before.topicExample;
									return {
										...previous,
										type: value as PageType,
										topic: example ? next.topicExample : previous.topic,
										other: example ? OTHER_EXAMPLE : previous.other,
										place: example ? PLACE_EXAMPLE : previous.place,
										count: example ? COUNT_EXAMPLE : previous.count,
										detail: previous.detail === before.detailExample ? next.detailExample : previous.detail,
										contents: previous.contents === before.contentsExample ? next.contentsExample : previous.contents,
									};
								});
								setPicked({ title: 0, description: 0 });
							}}
							options={PAGE_TYPES.map(({ value, label }) => ({ value, label }))}
						/>
						<ToolField label={type.topicLabel} value={input.topic} onChange={set("topic")} placeholder={type.topicExample} />
						{input.type === "compare" && <ToolField label="Second option" value={input.other} onChange={set("other")} placeholder={OTHER_EXAMPLE} />}
						{input.type === "list" && <ToolField label="How many items (optional)" inputMode="numeric" value={input.count} onChange={set("count")} placeholder={COUNT_EXAMPLE} />}
						{input.type === "service" && <ToolField label="Town or area" value={input.place} onChange={set("place")} placeholder={PLACE_EXAMPLE} />}
						<ToolField label="One true detail" value={input.detail} onChange={set("detail")} placeholder={type.detailExample} hint="A number, time, size or condition that sets the page apart." />
						<ToolField label="What the page holds" value={input.contents} onChange={set("contents")} placeholder={type.contentsExample} />
						<ToolField label="Site name (optional)" value={brand} onChange={(event) => setBrand(event.target.value)} />
						<Button
							type="button"
							variant="outline"
							onClick={() => {
								setInput((previous) => ({ ...EMPTY, type: previous.type }));
								setBrand("");
							}}
						>
							Clear all fields
						</Button>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					{title ? (
						<>
							<ToolPanel>
								{choices("title", titles, title, TITLE_LIMIT)}
								{choices("description", descriptions, description, DESCRIPTION_LIMIT)}
							</ToolPanel>
							<ToolPanel>
								<ToolSectionTitle title="Chosen pair" />
								<SearchResultPreview title={title} address="https://example.com/your-page" description={description} titleLimit={TITLE_LIMIT} descriptionLimit={DESCRIPTION_LIMIT} measure={measure} />
								<div className="flex flex-wrap gap-3">
									<CopyButton text={title} label="Copy title" />
									<CopyButton text={description} label="Copy description" />
									<CopyButton text={`<title>${title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</title>\n<meta name="description" content="${escapeAttribute(description)}">`} label="Copy as HTML" />
								</div>
							</ToolPanel>
						</>
					) : (
						<ToolPanel>
							<p role="status" className="text-sm text-(--color-text-secondary)">
								Fill in “{type.topicLabel}” to see drafts.
							</p>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
