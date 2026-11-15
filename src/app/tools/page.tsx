import React from "react";
import { Metadata } from "next";
import { generateMetadata as baseGenerateMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/constants/config";
import AdPlacement from "@/components/ads/AdPlacement";
import { PageIntro, PageMain } from "@/components/layout/PageBlocks";
import { SearchButton } from "@/components/layout/SiteActions";
import { ToolDirectory, getDirectoryCategories } from "@/components/layout/ToolDirectory";

export async function generateMetadata(): Promise<Metadata> {
	return baseGenerateMetadata({
		title: `All Free Online Tools Directory (${SITE_CONFIG.toolCountString} Tools) | SopKit`,
		description: `Browse a curated directory of SopKit browser utilities for Image, PDF, Video, Audio, SEO, and developer workflows, with processing details shown on each tool page.`,
		path: "/tools",
	});
}

export default function ToolsDirectoryPage() {
	const categories = getDirectoryCategories();
	const listed = categories.reduce((sum, category) => sum + category.tools.length, 0);

	return (
		<PageMain>
			<PageIntro
				breadcrumbs={[{ name: "All tools" }]}
				eyebrow="Directory"
				title="All tools"
				description={`Every tool on ${SITE_CONFIG.siteName}, grouped by category and sorted A–Z. Each tool page explains its inputs, its limits and where processing happens.`}
				facts={[`${listed} tools listed`, `${categories.length} categories`]}
				actions={<SearchButton variant="primary" label="Search tools" />}
			/>

			<AdPlacement placement="after-hero" pageType="category" />

			<ToolDirectory categories={categories} />

			<AdPlacement placement="footer" pageType="category" />
		</PageMain>
	);
}
