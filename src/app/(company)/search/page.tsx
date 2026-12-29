import { buildCanonicalUrl } from "@/seo/canonical";
import { Suspense } from "react";
import SearchContent from "./SearchContent";
import { SITE_CONFIG } from "@/constants/config";
import toolsData from "@/constants/tools.json";

export const metadata = {
	title: "Search All Tools | SopKit",
	description: "Find a SopKit tool by its name or by the job you want done, such as merge PDF, resize photo or convert CSV. Filter the results by category.",
	alternates: {
		canonical: buildCanonicalUrl("/search"),
	},
	openGraph: {
		title: "Search All Tools | SopKit",
		description: "Find a SopKit tool by its name or by the job you want done, such as merge PDF, resize photo or convert CSV. Filter the results by category.",
		url: buildCanonicalUrl("/search"),
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		site: "@sopkit",
		title: "Search All Tools | SopKit",
		description: "Find a SopKit tool by its name or by the job you want done, such as merge PDF, resize photo or convert CSV. Filter the results by category.",
		images: ["/og-image.jpg"],
	},
	robots: { index: false, follow: true },
};

export default async function SearchPage() {
	const cats = (toolsData as any).categories || {};
	const categoryEntries: {
		key: string;
		name: string;
		slug: string;
		description: string;
		tools: any[];
	}[] = [];

	const enrichedTools: any[] = [];

	for (const [key, cat] of Object.entries(cats)) {
		const category = cat as any;
		const tools = (category.tools || []).map((tool: any) => ({
			...tool,
			category: category.slug || key,
			categoryName: category.name,
			categorySlug: category.slug,
		}));
		enrichedTools.push(...tools);
		categoryEntries.push({
			key, // Use the actual object key (e.g. "image", "generators", "others")
			name: category.name,
			slug: category.slug,
			description: category.description || "",
			tools,
		});
	}

	// Filter out empty categories
	const populatedCategories = categoryEntries.filter(ce => ce.tools.length > 0);

	return (
		<div className="min-h-screen bg-background flex flex-col">
			<div className="flex-1">
				<div className="container mx-auto px-4 py-12 max-w-6xl space-y-12">
					{/* Search header — server-rendered, visible to crawlers */}
					<div className="space-y-6 text-center max-w-3xl mx-auto">
						<h1 className="text-4xl md:text-6xl font-black tracking-tighter">
							Search <span className="text-primary">SopKit</span>
						</h1>
						<p className="text-xl text-muted-foreground">
							Type a tool name or the job you want done. {SITE_CONFIG.toolCountString} tools are listed below.
						</p>
					</div>

					{/* 
						SearchContent handles ALL rendering: search input, filters, and tool grid.
						On first SSR/hydration it renders the full enriched tool list — crawlers see it,
						users can interact with it, and there's no duplicate content.
					*/}
					<Suspense fallback={<div className="h-48 flex items-center justify-center text-muted-foreground">Loading search engine...</div>}>
						<SearchContent
							initialTools={enrichedTools}
							initialCategories={populatedCategories}
						/>
					</Suspense>
				</div>
			</div>
		</div>
	);
}
