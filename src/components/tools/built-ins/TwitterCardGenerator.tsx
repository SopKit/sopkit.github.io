"use client";

import { useState } from "react";
import { AdviceList, CodeOutput } from "@/components/tools/seo/HeadTagOutput";
import { ShareCardPreview } from "@/components/tools/seo/ShareCardPreview";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { buildTwitterCard, CARD_TYPES, twitterAdvice, type TwitterInput } from "@/lib/seo-tools/head-tags";

const SAMPLE: TwitterInput = {
	card: "summary_large_image",
	title: "We Measured 40 Phone Chargers. Nine Missed Their Rating",
	description: "Charging speed, heat and standby draw for each one, with the raw readings.",
	image: "https://example.com/images/charger-test.png",
	imageAlt: "Forty phone chargers laid out in a grid on a workbench",
	site: "@example",
	creator: "",
};
const EMPTY: TwitterInput = { card: "summary_large_image", title: "", description: "", image: "", imageAlt: "", site: "", creator: "" };

export default function TwitterCardGenerator() {
	const [input, setInput] = useState(SAMPLE);
	const set = (key: keyof TwitterInput) => (event: { target: { value: string } }) => setInput((previous) => ({ ...previous, [key]: event.target.value }));
	const type = CARD_TYPES.find((card) => card.value === input.card) ?? CARD_TYPES[0];
	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Card" subtitle="An example is filled in. Type over it." />
						<ToolModeTabs ariaLabel="Card type" value={input.card} onChange={(card) => setInput((previous) => ({ ...previous, card }))} tabs={CARD_TYPES.map(({ value, label }) => ({ value, label }))} />
						<ToolField label="Title" value={input.title} onChange={set("title")} />
						<ToolField label="Description">
							<Textarea rows={3} value={input.description} onChange={set("description")} />
						</ToolField>
						<ToolField label="Image address" inputMode="url" value={input.image} onChange={set("image")} hint={`${type.image}, under 5 MB. JPG, PNG, WebP or GIF.`} />
						<ToolField label="Image description" value={input.imageAlt} onChange={set("imageAlt")} hint={`${[...input.imageAlt.trim()].length} of 420 characters`} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Site account (optional)" value={input.site} onChange={set("site")} placeholder="@yoursite" />
							<ToolField label="Author account (optional)" value={input.creator} onChange={set("creator")} placeholder="@author" />
						</div>
						<Button type="button" variant="outline" onClick={() => setInput(EMPTY)}>
							Clear all fields
						</Button>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<CodeOutput title="Card tags" code={buildTwitterCard(input)} empty="" copyLabel="Copy tags" />
						<AdviceList advice={twitterAdvice(input)} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="What goes into the card" subtitle="X draws the final card and may leave out some of the text. The picture is not loaded here." />
						<ShareCardPreview title={input.title} description={input.description} address={input.image} image={input.image} ratio={type.ratio} small={type.value === "summary"} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
