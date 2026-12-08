import { SITE_URL, TOOL_COUNT_STRING } from "@/constants/config";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { pageHref } from "@/seo/canonical";
import { PageIntro, PageMain, PageSection } from "@/components/layout/PageBlocks";
import { SearchButton } from "@/components/layout/SiteActions";
import { ToolDirectory, getDirectoryCategories } from "@/components/layout/ToolDirectory";

export const metadata = {
	title: `Free Online Tools — ${TOOL_COUNT_STRING} Browser Utilities`,
	description:
		`Browse ${TOOL_COUNT_STRING} free online tools for images, PDFs, text, video, SEO, and code. Most run in your browser, with no signup.`,
	keywords:
		"online tools, free online tools, browser tools, web utilities, image tools, pdf tools, text tools, developer tools, seo tools, converters, calculators, sopkit",
	alternates: {
		canonical: `${SITE_URL}/online-tools`,
	},
	openGraph: {
		title: `Free Online Tools — ${TOOL_COUNT_STRING} Browser Utilities`,
		description:
			`Browse ${TOOL_COUNT_STRING} free online tools for images, PDFs, text, video, SEO, and code. Most run in your browser, with no signup.`,
		url: `${SITE_URL}/online-tools`,
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: `Free Online Tools — ${TOOL_COUNT_STRING} Browser Utilities`,
		description:
			`Browse ${TOOL_COUNT_STRING} free online tools for images, PDFs, text, video, SEO, and code. Most run in your browser, with no signup.`,
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

export default function OnlineToolsHub() {
	const categories = getDirectoryCategories();
	const totalTools = categories.reduce((sum, category) => sum + category.tools.length, 0);

	const collectionSchema = {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Free Online Tools",
		description: `Browse ${totalTools} free online tools for images, PDFs, text, audio, SEO, developers, and more. Most run in your browser with no signup.`,
		url: `${SITE_URL}/online-tools`,
		isAccessibleForFree: true,
		mainEntity: {
			"@type": "ItemList",
			numberOfItems: categories.length,
			itemListElement: categories.map((category, index) => ({
				"@type": "ListItem",
				position: index + 1,
				item: {
					"@type": "CollectionPage",
					name: category.name,
					description: category.description,
				},
			})),
		},
	};

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema).replace(/</g, "\\u003c") }}
			/>
			<PageMain landmark={false}>
				<PageIntro
					breadcrumbs={[{ name: "Free online tools" }]}
					eyebrow="Tool library"
					title="Free Online Tools"
					description={`A library of ${totalTools} browser-based utilities: compress an image, format JSON, convert units or build a QR code. Most tools run on your device; the few that need an outside service say so on their page.`}
					facts={[`${totalTools} tools`, `${categories.length} categories`, "No sign-up"]}
					actions={<SearchButton variant="primary" label="Search tools" />}
				/>

				<ToolDirectory categories={categories} />

				<PageSection title="Embed a tool on your site">
					<Text as="p" color="secondary">
						Supported tools can be embedded as a sandboxed iframe with light and dark themes. Copy a ready-made snippet from the{" "}
						<Link href={pageHref("/embed-tools")} type="inherit">
							embed widgets page
						</Link>
						.
					</Text>
				</PageSection>
			</PageMain>
		</>
	);
}
