import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = generateToolMetadata({
	name: "Other Tools",
	description: "Private Other Tools: privately process web data entirely in your browser. browser-based sandbox — most tools process on-device, no AI training on your files. Unlike tools that sell your data, most SopKit tools process on-device. Free, instant, and secure.",
	route: "/other-tools",
	category: "utilities",
});

export default function UtilitiesHub() {
	const tools = getAllToolsByCategory("utilities");

	return (
		<>
			<CollectionPageJsonLd groupKey="utilities" name="Free Utility Tools Collection" description="A collection of essential online utilities to boost your productivity." />
			<HubPage
				title="Utility Tools — Converters, QR Codes and Quick Checks"
				description="Unit converters, percentage and tax calculators, QR codes, password and hash generators, URL helpers and browser or network checks."
				route="/other-tools"
				tools={tools}
				badge="Utility tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="Finding the right utility">
					<HubParagraph>
						Unit converters cover length, weight, temperature, area, volume, speed, pressure, energy and electrical units. Money helpers include GST, sales tax, discount, margin, loan and PayPal fee calculators.
					</HubParagraph>
					<HubParagraph>
						For the web, there are URL encoders and parsers, a UTM builder, QR code and WhatsApp link generators, and checks for your IP address, browser, user agent and screen resolution.
					</HubParagraph>
					<HubParagraph>
						Network checks such as IP lookup, DNS records and the speed test have to contact outside servers; converters and generators work entirely in your browser. Each tool page says which applies.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
