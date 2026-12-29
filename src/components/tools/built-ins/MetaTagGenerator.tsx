"use client";

import { useState } from "react";
import { AdviceList, CodeOutput, PickField, SwitchRow } from "@/components/tools/seo/HeadTagOutput";
import { SearchResultPreview, WidthMeter } from "@/components/tools/seo/SearchResultPreview";
import { useTextMeasure } from "@/components/tools/seo/useTextMeasure";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addressProblem, type Advice, buildMetaTags, type MetaTagInput, ROBOTS_CHOICES } from "@/lib/seo-tools/head-tags";
import { DESCRIPTION_LIMIT, TITLE_LIMIT } from "@/lib/seo-tools/text-width";

const SAMPLE: MetaTagInput = {
	title: 'How to Fix a "No Signal" Screen on a TV',
	description: "Work through seven checks in order, from the input button to a faulty HDMI cable. Most take under a minute and none need tools.",
	canonical: "https://example.com/tv-no-signal",
	robots: ROBOTS_CHOICES[0],
	keywords: "",
	image: "https://example.com/images/tv-no-signal.jpg",
	siteName: "Example Repairs",
	ogTitle: "",
	ogDescription: "",
	documentBasics: true,
	social: true,
};
const EMPTY: MetaTagInput = { ...SAMPLE, title: "", description: "", canonical: "", image: "", siteName: "" };

const ROBOTS_LABELS: Record<string, string> = {
	"index, follow": "Show in search (no tag needed)",
	"noindex, follow": "Keep out of search: noindex",
	"index, nofollow": "Show, but do not follow links: nofollow",
	"noindex, nofollow": "Keep out and do not follow links",
};

export default function MetaTagGenerator() {
	const [input, setInput] = useState(SAMPLE);
	const measure = useTextMeasure();
	const set = (key: keyof MetaTagInput) => (event: { target: { value: string } }) => setInput((previous) => ({ ...previous, [key]: event.target.value }));

	const advice: Advice = { fix: [], check: [] };
	if (!input.title.trim()) advice.fix.push("Add a page title.");
	for (const problem of [addressProblem("Page address", input.canonical), addressProblem("Preview image address", input.image)]) if (problem) advice.fix.push(problem);
	if (input.robots.includes("noindex") && input.canonical.trim()) advice.check.push("This page asks to stay out of search and also names a canonical address. Use one or the other, unless you are sure.");
	if (input.keywords.trim()) advice.check.push("Google Search does not use the keywords tag. It is included only because you filled it in.");
	if (input.social && !input.image.trim()) advice.check.push("Without a preview image, links shared on social sites may have no picture.");

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Page details" subtitle="An example is filled in. Type over it." />
						<ToolField label="Page title" value={input.title} onChange={set("title")} />
						<WidthMeter label="Title" text={input.title} limit={TITLE_LIMIT} measure={measure.title} />
						<ToolField label="Meta description">
							<Textarea rows={3} value={input.description} onChange={set("description")} />
						</ToolField>
						<WidthMeter label="Description" text={input.description} limit={DESCRIPTION_LIMIT} measure={measure.description} />
						<ToolField label="Page address (canonical)" inputMode="url" value={input.canonical} onChange={set("canonical")} hint="The address you want in search results, without tracking parameters." />
						<PickField id="meta-robots" label="Search engines" value={input.robots} onChange={(robots) => setInput((previous) => ({ ...previous, robots }))} options={ROBOTS_CHOICES.map((value) => ({ value, label: ROBOTS_LABELS[value] }))} />
						<SwitchRow id="meta-basics" label="Add charset and viewport tags" checked={input.documentBasics} onChange={(documentBasics) => setInput((previous) => ({ ...previous, documentBasics }))} />
						<SwitchRow id="meta-social" label="Add tags for shared links" checked={input.social} onChange={(social) => setInput((previous) => ({ ...previous, social }))} />
						{input.social && (
							<>
								<ToolField label="Preview image address" inputMode="url" value={input.image} onChange={set("image")} hint="1200 × 630 pixels works on Facebook and LinkedIn." />
								<ToolField label="Site name" value={input.siteName} onChange={set("siteName")} />
								<ToolField label="Different title for social sites (optional)" value={input.ogTitle} onChange={set("ogTitle")} />
								<ToolField label="Different description for social sites (optional)" value={input.ogDescription} onChange={set("ogDescription")} />
							</>
						)}
						<ToolField label="Keywords (optional, ignored by Google)" value={input.keywords} onChange={set("keywords")} />
						<Button type="button" variant="outline" onClick={() => setInput(EMPTY)}>
							Clear all fields
						</Button>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<CodeOutput title="Tags for your <head>" code={buildMetaTags(input)} empty="Fill in a field to see its tag." copyLabel="Copy tags" />
						<AdviceList advice={advice} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Search result, roughly" />
						<SearchResultPreview title={input.title} address={input.canonical} description={input.description} titleLimit={TITLE_LIMIT} descriptionLimit={DESCRIPTION_LIMIT} measure={measure} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
