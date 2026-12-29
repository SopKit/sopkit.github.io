"use client";

import { useState } from "react";
import { AdviceList, CodeOutput, PickField } from "@/components/tools/seo/HeadTagOutput";
import { ShareCardPreview } from "@/components/tools/seo/ShareCardPreview";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { buildOpenGraph, OG_TYPES, openGraphAdvice, type OpenGraphInput } from "@/lib/seo-tools/head-tags";

const SAMPLE: OpenGraphInput = {
	title: "Monsoon Trek Checklist: 21 Things to Pack",
	type: "article",
	url: "https://example.com/monsoon-trek-checklist",
	image: "https://example.com/images/monsoon-trek.jpg",
	imageAlt: "Two hikers in rain jackets crossing a stream",
	imageWidth: "1200",
	imageHeight: "630",
	description: "What to carry, what to leave at home and how to keep a phone dry on a one-day trek.",
	siteName: "Example Trails",
	locale: "en_IN",
};
const EMPTY: OpenGraphInput = { title: "", type: "website", url: "", image: "", imageAlt: "", imageWidth: "", imageHeight: "", description: "", siteName: "", locale: "" };

export default function OpenGraphGenerator() {
	const [input, setInput] = useState(SAMPLE);
	const set = (key: keyof OpenGraphInput) => (event: { target: { value: string } }) => setInput((previous) => ({ ...previous, [key]: event.target.value }));
	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Required by the protocol" subtitle="An example is filled in. Type over it." />
						<ToolField label="Title" value={input.title} onChange={set("title")} hint="Facebook asks for the title without your site name in it." />
						<PickField id="og-type" label="Type" value={input.type} onChange={(type) => setInput((previous) => ({ ...previous, type }))} options={OG_TYPES.map((value) => ({ value, label: value }))} hint="website for a home or landing page, article for a post or news story." />
						<ToolField label="Page address" inputMode="url" value={input.url} onChange={set("url")} hint="The clean address, without tracking parameters." />
						<ToolField label="Image address" inputMode="url" value={input.image} onChange={set("image")} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Recommended" />
						<ToolField label="Description">
							<Textarea rows={3} value={input.description} onChange={set("description")} />
						</ToolField>
						<div className="grid grid-cols-2 gap-4">
							<ToolField label="Image width (px)" inputMode="numeric" value={input.imageWidth} onChange={set("imageWidth")} />
							<ToolField label="Image height (px)" inputMode="numeric" value={input.imageHeight} onChange={set("imageHeight")} />
						</div>
						<ToolField label="Image description" value={input.imageAlt} onChange={set("imageAlt")} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Site name" value={input.siteName} onChange={set("siteName")} />
							<ToolField label="Locale" value={input.locale} onChange={set("locale")} hint="Such as en_IN. Leave empty for en_US." />
						</div>
						<Button type="button" variant="outline" onClick={() => setInput(EMPTY)}>
							Clear all fields
						</Button>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<CodeOutput title="Open Graph tags" code={buildOpenGraph(input)} empty="Fill in a field to see its tag." copyLabel="Copy tags" />
						<AdviceList advice={openGraphAdvice(input)} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="What goes into the card" subtitle="Each site draws its own card. The picture is not loaded here." />
						<ShareCardPreview title={input.title} description={input.description} address={input.url} image={input.image} ratio={1.91} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
