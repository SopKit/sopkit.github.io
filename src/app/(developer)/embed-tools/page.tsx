import { SITE_URL } from "@/constants/config";
import { Card } from "@astryxdesign/core/Card";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/Stack";
import { pageHref } from "@/seo/canonical";
import { PageIntro, PageMain, PageSection } from "@/components/layout/PageBlocks";

export const metadata = {
	title: "Embed Free Tools on Your Website — Iframe Widgets | SopKit",
	description:
		"Copy-paste iframe widgets for QR codes, password generation, JSON formatting and more. Free, sandboxed, themeable embeds — no backend or signup required.",
	keywords:
		"embed widgets, add free tools to your website, iframe widgets, embed tools, website tools widget, qr code embed, json formatter embed, free website widgets",
	alternates: {
		canonical: `${SITE_URL}/embed-tools`,
	},
	openGraph: {
		title: "Embed Free Tools on Your Website — Iframe Widgets | SopKit",
		description:
			"Copy-paste iframe widgets for QR codes, password generation, JSON formatting and more. Free, sandboxed, themeable embeds — no backend or signup required.",
		url: `${SITE_URL}/embed-tools`,
		siteName: "SopKit",
		images: [{ url: "/og-image.jpg" }],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Embed Free Tools on Your Website — Iframe Widgets | SopKit",
		description:
			"Copy-paste iframe widgets for QR codes, password generation, JSON formatting and more. Free, sandboxed, themeable embeds — no backend or signup required.",
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

const EMBED_BASE = `${SITE_URL}/embed-tool/`;

interface EmbeddableTool {
	id: string;
	name: string;
	description: string;
}

const EMBEDDABLE_TOOLS: EmbeddableTool[] = [
	{ id: "qr-code-generator", name: "QR Code Generator", description: "Make a QR code for a link or text in your colors, with an optional logo." },
	{ id: "password-generator", name: "Password Generator", description: "Random passwords of 4 to 128 characters with the character types you choose." },
	{ id: "json-formatter", name: "JSON Formatter", description: "Indent JSON, sort its keys or put it on one line. Faults are shown with line and column." },
	{ id: "word-counter", name: "Word Counter", description: "Count words, characters, sentences and paragraphs, with reading and speaking time." },
	{ id: "case-converter", name: "Case Converter", description: "Change text to upper, lower, title or sentence case, or names to camelCase and snake_case." },
	{ id: "uuid-generator", name: "UUID/GUID Generator", description: "Make UUIDs of version 4, 7 or 5, one or many at once." },
	{ id: "length-converter", name: "Length Converter", description: "Convert cm, inches, feet, meters and miles. Reads heights like 5'11\"." },
	{ id: "temperature-converter", name: "Temperature Converter", description: "Convert °C, °F, kelvin and Rankine with the formula shown." },
	{ id: "rgb-to-hex-converter", name: "RGB to HEX Converter", description: "Turn rgb() or rgba() into a HEX color code." },
	{ id: "color-converter", name: "Color Converter", description: "Paste any color and read it as HEX, RGB, HSL, OKLCH, CMYK and more." },
	{ id: "markdown-to-html", name: "Markdown to HTML Converter", description: "Convert Markdown to clean HTML with tables and task lists." },
	{ id: "base64-tool", name: "Base64 Encoder and Decoder", description: "Encode text or files to Base64 and decode it back." },
];

function buildSnippet(toolId: string, theme: string = "light"): string {
	return `<iframe src="${EMBED_BASE}?id=${toolId}&theme=${theme}" width="100%" height="600" frameborder="0" loading="lazy"></iframe>`;
}

const PARAM_DOCS = [
	{ param: "id", values: "any tool ID", description: "Which tool to load, e.g. qr-code-generator. See the gallery above for verified IDs." },
	{ param: "theme", values: "light | dark", description: "Color scheme of the embedded tool. Defaults to dark if omitted." },
	{ param: "accent", values: "blue | purple | emerald | orange", description: "Accent color applied to buttons and highlights. Defaults to blue." },
];

function EmbedCard({ tool }: { tool: EmbeddableTool }) {
	const snippet = buildSnippet(tool.id);
	return (
		<Card padding={5} height="100%">
			<VStack gap={3}>
				<VStack gap={1}>
					<Heading level={3}>{tool.name}</Heading>
					<Text as="p" type="supporting" color="secondary">
						{tool.description}
					</Text>
				</VStack>
				<CodeBlock code={snippet} language="html" hasCopyButton isWrapped size="sm" />
				<Collapsible trigger={<Text weight="semibold">Live preview</Text>}>
					<iframe
						src={`${EMBED_BASE}?id=${tool.id}&theme=light`}
						width="100%"
						height="500"
						frameBorder={0}
						title={`${tool.name} embedded preview`}
						loading="lazy"
					/>
				</Collapsible>
			</VStack>
		</Card>
	);
}

const BENEFITS = [
	["Free to use", "No usage caps, no watermark, no attribution required."],
	["No backend needed", "One static snippet works on WordPress, Ghost, Hugo or plain HTML."],
	["Sandboxed iframe", "The widget is isolated from your page's scripts and styles."],
	["Theme and accent options", "Match light or dark mode and pick from four accent colors."],
];

export default function EmbedToolsPage() {
	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "CollectionPage",
						name: "Embed Free Tools on Your Website",
						description:
							"Copy-paste iframe widgets for 12 popular SopKit tools. Free, sandboxed, themeable embeds with no backend required.",
						url: `${SITE_URL}/embed-tools`,
						isAccessibleForFree: true,
					}),
				}}
			/>
			<PageMain landmark={false}>
				<PageIntro
					breadcrumbs={[{ name: "Embed tools" }]}
					eyebrow="Embeds"
					title="Embed Free Tools on Your Website"
					description="Add a working calculator, converter or generator to any page with a single iframe snippet. Widgets are free, need no backend on your side, and run inside a sandboxed iframe."
				/>

				<Grid columns={{ minWidth: 220, repeat: "fill" }} gap={3}>
					{BENEFITS.map(([title, body]) => (
						<Card key={title} padding={4} height="100%">
							<VStack gap={1}>
								<Text weight="semibold">{title}</Text>
								<Text type="supporting" color="secondary">
									{body}
								</Text>
							</VStack>
						</Card>
					))}
				</Grid>

				<PageSection
					title="Ready-made embed snippets"
					description="Copy the snippet, paste it into your page's HTML, and the tool works. Open the live preview to try each widget before embedding it."
				>
					<Grid columns={{ minWidth: 320, repeat: "fill" }} gap={4}>
						{EMBEDDABLE_TOOLS.map((tool) => (
							<EmbedCard key={tool.id} tool={tool} />
						))}
					</Grid>
				</PageSection>

				<PageSection title="URL parameters">
					<Grid columns={{ minWidth: 260, repeat: "fill" }} gap={3}>
						{PARAM_DOCS.map((row) => (
							<Card key={row.param} padding={4} height="100%">
								<VStack gap={1}>
									<Heading level={3}>{row.param}</Heading>
									<Text type="code" color="secondary">
										{row.values}
									</Text>
									<Text as="p" type="supporting" color="secondary">
										{row.description}
									</Text>
								</VStack>
							</Card>
						))}
					</Grid>
					<Text as="p" color="secondary">
						Framing policy: the /embed-tool/ routes allow framing on other domains, so browsers do not block these widgets. Regular site pages stay protected against clickjacking.
					</Text>
				</PageSection>

				<PageSection title="Need a different tool?">
					<Text as="p" color="secondary">
						Any tool ID from the library works with the same URL pattern. Browse everything on the{" "}
						<Link href={pageHref("/online-tools")} type="inherit">
							online tools hub
						</Link>{" "}
						and change the id parameter.
					</Text>
				</PageSection>
			</PageMain>
		</>
	);
}
