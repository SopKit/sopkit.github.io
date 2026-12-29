"use client";

import { useState } from "react";
import { ToolShell, ToolPanel, ToolSectionTitle, ToolField, ToolModeTabs } from "@/components/tools/shared/design-system";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DESCRIPTION_LIMIT, fitWidth, TITLE_LIMIT } from "@/lib/seo-tools/text-width";
import { CopyButton } from "./HeadTagOutput";
import { SearchResultPreview, WidthMeter } from "./SearchResultPreview";
import { useTextMeasure } from "./useTextMeasure";
import { escapeAttribute } from "@/lib/seo-tools/head-tags";

const SAMPLE = {
	title: "Sourdough Bread for Beginners: Times, Weights and Oven Settings | Example Bakery",
	address: "https://example.com/recipes/sourdough",
	description: "Bake one 900 g loaf with a kitchen scale and a lidded pot. Covers feeding the starter, a 24-hour timetable, shaping, and what to change when the crumb comes out dense.",
};

const limitOf = (value: string, fallback: number) => {
	const number = Number(value);
	return Number.isFinite(number) && number >= 100 && number <= 3000 ? number : fallback;
};

export default function SerpSnippetPreview() {
	const [title, setTitle] = useState(SAMPLE.title);
	const [address, setAddress] = useState(SAMPLE.address);
	const [description, setDescription] = useState(SAMPLE.description);
	const [view, setView] = useState("desktop");
	const [titleLimit, setTitleLimit] = useState(String(TITLE_LIMIT));
	const [descriptionLimit, setDescriptionLimit] = useState(String(DESCRIPTION_LIMIT));
	const measure = useTextMeasure();

	const titleMax = limitOf(titleLimit, TITLE_LIMIT);
	const descriptionMax = limitOf(descriptionLimit, DESCRIPTION_LIMIT);
	const fittedTitle = fitWidth(title, titleMax, measure.title);
	const fittedDescription = fitWidth(description, descriptionMax, measure.description);
	const tags = `<title>${title.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;")}</title>\n<meta name="description" content="${escapeAttribute(description.replace(/\s+/g, " ").trim())}">`;
	const limitError = (value: string) => (limitOf(value, -1) === -1 ? "Enter 100 to 3000. The default is used until then." : undefined);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Preview" />
				<ToolModeTabs
					ariaLabel="Preview size"
					value={view}
					onChange={setView}
					tabs={[
						{ value: "desktop", label: "Desktop" },
						{ value: "phone", label: "Phone" },
					]}
				/>
				<SearchResultPreview title={title} address={address} description={description} titleLimit={titleMax} descriptionLimit={descriptionMax} measure={measure} phone={view === "phone"} />
				<p role="status" className="text-sm">
					{view === "phone"
						? "Phone layout: long titles wrap to a second line. The pixel limits below are for desktop."
						: [
								title.trim() ? (fittedTitle.cut ? "The title is likely to be cut." : "The title fits.") : "Add a title.",
								description.trim() ? (fittedDescription.cut ? "The description is likely to be cut." : "The description fits.") : "Add a description.",
							].join(" ")}
				</p>
			</ToolPanel>
			<ToolPanel>
				<ToolField label="Page title" value={title} onChange={(event) => setTitle(event.target.value)} />
				<WidthMeter label="Title" text={title} limit={titleMax} measure={measure.title} />
				<ToolField label="Page address" inputMode="url" value={address} onChange={(event) => setAddress(event.target.value)} />
				<ToolField label="Meta description">
					<Textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
				</ToolField>
				<WidthMeter label="Description" text={description} limit={descriptionMax} measure={measure.description} />
				<div className="flex flex-wrap gap-3">
					<CopyButton text={tags} label="Copy both as HTML" />
					<Button
						type="button"
						variant="outline"
						onClick={() => {
							setTitle("");
							setAddress("");
							setDescription("");
						}}
					>
						Clear the example
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Limits" subtitle="Google publishes no figure, only that text is cut to fit the screen. These defaults are the widths the Screaming Frog crawler warns at." />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Title limit (px)" type="number" min="100" max="3000" inputMode="numeric" value={titleLimit} error={limitError(titleLimit)} onChange={(event) => setTitleLimit(event.target.value)} />
					<ToolField label="Description limit (px)" type="number" min="100" max="3000" inputMode="numeric" value={descriptionLimit} error={limitError(descriptionLimit)} onChange={(event) => setDescriptionLimit(event.target.value)} />
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
