import React from "react";
import { Metadata } from "next";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { getAllToolsByCategory, getToolById, getToolByRoute, type Tool } from "@/lib/tools";
import { blogs } from "@/constants/blog-data";
import toolLastmodData from "@/data/tool-lastmod.json";
import { getMonetizationDecision } from "@/data/monetization";
import { SITE_CONFIG } from "@/constants/config";
import { STATIC_ROUTES } from "@/constants/routes";
import { generateMetadata as baseGenerateMetadata } from "@/lib/seo";
import { pageHref } from "@/seo/canonical";
import StructuredData from "@/components/shared/StructuredData";
import AdPlacement from "@/components/ads/AdPlacement";
import { HUB_CATEGORIES } from "@/components/layout/site-nav";
import { SearchButton } from "@/components/layout/SiteActions";
import {
	FaqList,
	PageIntro,
	PageMain,
	PageSection,
	ToolCardGrid,
	type ToolCardItem,
} from "@/components/layout/PageBlocks";

export async function generateMetadata(): Promise<Metadata> {
	return baseGenerateMetadata({
		title: `Free Online Tools (${SITE_CONFIG.toolCountString}) — Private & Browser-Based`,
		description: `${SITE_CONFIG.toolCountString} free online tools for PDF, image, audio, developer code, and SEO. Most tools process files in your browser without uploading them. No signup required.`,
		path: "/",
	});
}

// Hand-picked everyday tools. Resolved against the registry at build time, so
// a retired id simply drops out instead of rendering a dead link.
const POPULAR_TOOL_IDS = [
	"pdf-merger",
	"image-compressor",
	"pdf-compressor",
	"image-resizer",
	"json-formatter",
	"image-to-pdf",
	"word-counter",
	"qr-code-generator",
	"password-generator",
	"emi-calculator",
	"cgpa-calculator",
	"case-converter",
];

const FAQ_ITEMS: { question: string; answer: string }[] = [
	{
		question: `Is ${SITE_CONFIG.siteName} free to use?`,
		answer: `Yes. Every tool is free and works without an account or subscription. The site is supported by advertising. Some tools have practical limits set by your browser or device, such as very large files.`,
	},
	{
		question: "Are my files uploaded?",
		answer:
			"Most tools process files inside your browser, so the file never leaves your device. A few tools need an outside service (for example AI generation or DNS lookups); those pages say so before you start.",
	},
	{
		question: "Who maintains these tools?",
		answer: `${SITE_CONFIG.siteName} is an independent, open-source project. Tool pages are written and reviewed under our editorial policy, and broken tools are fixed or retired. You can report a problem through the contact page or on GitHub.`,
	},
	{
		question: "Can I use the tools on my phone?",
		answer:
			"Yes. Pages work on phones, tablets and desktops. Heavy jobs such as long videos or large PDFs run faster on a desktop browser because the work happens on your device.",
	},
	{
		question: "Can I embed a tool on my own site?",
		answer: `Yes. Supported tools have an embed URL of the form ${SITE_CONFIG.siteUrl}/embed-tool/?id=<tool-id>. The embed page lists the available tool IDs.`,
	},
];

function faqSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: FAQ_ITEMS.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: { "@type": "Answer", text: item.answer },
		})),
	};
}

// Registry groups that hold site pages (company, guides, blog, and "others":
// about, contact, search, new-tools and hub links) rather than tools.
const NON_TOOL_CATEGORY_KEYS = new Set(["company", "content", "blog", "others"]);

/** A real, indexable tool page: not a hub, guide or company page. */
function isListableTool(tool: Tool): boolean {
	if (NON_TOOL_CATEGORY_KEYS.has(tool.categoryKey ?? "")) return false;
	if (/^\/[a-z-]+-tools$/.test(tool.route) || HUB_CATEGORIES.some((c) => c.href === tool.route)) return false;
	return isIndexable(tool);
}

function isIndexable(tool: Tool): boolean {
	return getMonetizationDecision({ slug: tool.id, category: tool.category }).indexable;
}

function formatDate(iso: string): string {
	// Fixed locale and UTC so the static HTML never depends on the build host.
	return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	});
}

function getHomeData() {
	const categories = HUB_CATEGORIES.map((category) => ({
		...category,
		count: getAllToolsByCategory(category.key).length,
	})).filter((category) => category.count > 0);

	const popular: ToolCardItem[] = POPULAR_TOOL_IDS.map((id) => getToolById(id))
		.filter((tool): tool is Tool => Boolean(tool))
		.map(({ id, name, route, description }) => ({ id, name, route, description }));

	const lastmod = (toolLastmodData as { lastmod: Record<string, string> }).lastmod;
	const datedTools = Object.entries(lastmod)
		.map(([route, date]) => ({ tool: getToolByRoute(route), date }))
		.filter((entry): entry is { tool: Tool; date: string } => Boolean(entry.tool) && isListableTool(entry.tool!))
		.sort((a, b) => b.date.localeCompare(a.date) || a.tool.name.localeCompare(b.tool.name));
	const recent: ToolCardItem[] = datedTools.slice(0, 8).map(({ tool, date }) => ({
		id: tool.id,
		name: tool.name,
		route: tool.route,
		description: tool.description,
		meta: `Updated ${formatDate(date)}`,
	}));
	const latestUpdate = datedTools[0]?.date;

	const guides = [...blogs]
		.sort((a, b) => b.date.localeCompare(a.date))
		.slice(0, 3)
		.map(({ slug, title, description, date, readTimeMinutes }) => ({
			slug,
			title,
			description,
			meta: `${formatDate(date)}${readTimeMinutes ? ` · ${readTimeMinutes} min read` : ""}`,
		}));

	return { categories, popular, recent, latestUpdate, guides };
}

const PRINCIPLES = [
	{
		title: "Processed on your device",
		body: "Most tools run in your browser with standard web APIs, so files are not uploaded. Pages that use an outside service label it before you start.",
	},
	{
		title: "No account, no paywall",
		body: "Open a tool and use it. There is no sign-up, no email gate and no premium tier hiding the download button.",
	},
	{
		title: "Reviewed and maintained",
		body: "Tool pages explain inputs, limits and steps, follow our editorial policy, and are retired when they stop working well.",
	},
];

export default function LandingPage() {
	const { categories, popular, recent, latestUpdate, guides } = getHomeData();

	const facts = [
		`${SITE_CONFIG.toolCount} tools`,
		`${categories.length} categories`,
		"No sign-up",
		...(latestUpdate ? [`Last updated ${formatDate(latestUpdate)}`] : []),
	];

	return (
		<>
			{/* WebSite/Organization JSON-LD; the FAQ schema is emitted below. */}
			<StructuredData isHome={true} includeFAQ={false} />
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema()).replace(/</g, "\\u003c") }}
			/>

			<PageMain>
				<PageIntro
					eyebrow="Free browser tools"
					title="Everyday file, text and data tools that run in your browser"
					description={`${SITE_CONFIG.siteName} is a maintained collection of ${SITE_CONFIG.toolCount} free tools for PDFs, images, text, code and calculations. Most of them work on your device without uploading anything, and every tool page explains what it does and where processing happens.`}
					facts={facts}
					actions={
						<>
							<SearchButton variant="primary" label="Search tools" />
							<Button label="Browse all tools" variant="secondary" href={pageHref(STATIC_ROUTES.TOOLS)} />
						</>
					}
				/>

				<AdPlacement placement="after-hero" pageType="home" />

				<PageSection
					id="categories"
					title="Browse by category"
					description="Each category page lists every tool in it, with a short guide to choosing the right one."
					action={{ label: "See all tools", href: STATIC_ROUTES.TOOLS }}
				>
					<ToolCardGrid
						tools={categories.map((category) => ({
							id: category.key,
							name: category.name,
							route: category.href,
							description: category.blurb,
							badge: `${category.count} tools`,
						}))}
					/>
				</PageSection>

				<PageSection
					id="popular"
					title="Popular tools"
					description="The tools people open most often for everyday paperwork, images and quick calculations."
				>
					<ToolCardGrid tools={popular} />
				</PageSection>

				<PageSection
					id="recently-updated"
					title="Recently updated"
					description="Tool pages changed most recently, dated from the last change to each page."
					action={{ label: "New tools", href: STATIC_ROUTES.NEW_TOOLS }}
				>
					<ToolCardGrid tools={recent} />
				</PageSection>

				<AdPlacement placement="in-content" pageType="home" />

				<PageSection id="how-it-works" title={`How ${SITE_CONFIG.siteName} works`}>
					<Grid columns={{ minWidth: 260, repeat: "fill" }} gap={3}>
						{PRINCIPLES.map((item) => (
							<Card key={item.title} padding={5} height="100%">
								<VStack gap={2}>
									<Heading level={3}>{item.title}</Heading>
									<Text as="p" color="secondary">
										{item.body}
									</Text>
								</VStack>
							</Card>
						))}
					</Grid>
					<Text as="p" color="secondary">
						Read the <Link href={pageHref(STATIC_ROUTES.EDITORIAL_POLICY)} type="inherit">editorial policy</Link>,
						the <Link href={pageHref(STATIC_ROUTES.PRIVACY)} type="inherit">privacy policy</Link> or{" "}
						<Link href={pageHref(STATIC_ROUTES.ABOUT)} type="inherit">who runs {SITE_CONFIG.siteName}</Link>.
					</Text>
				</PageSection>

				{guides.length > 0 ? (
					<PageSection
						id="guides"
						title="Guides and articles"
						description="Step-by-step walkthroughs for common jobs, written alongside the tools."
						action={{ label: "All guides", href: STATIC_ROUTES.TOOL_GUIDES }}
					>
						<ToolCardGrid
							tools={guides.map((guide) => ({
								id: guide.slug,
								name: guide.title,
								route: `${STATIC_ROUTES.BLOG}/${guide.slug}`,
								description: guide.description,
								meta: guide.meta,
							}))}
						/>
						<HStack>
							<Link href={pageHref(STATIC_ROUTES.BLOG)} weight="semibold" isStandalone>
								Read the blog
							</Link>
						</HStack>
					</PageSection>
				) : null}

				<PageSection id="faq" title="Frequently asked questions">
					<FaqList items={FAQ_ITEMS} />
				</PageSection>

				<AdPlacement placement="footer" pageType="home" />
			</PageMain>
		</>
	);
}
