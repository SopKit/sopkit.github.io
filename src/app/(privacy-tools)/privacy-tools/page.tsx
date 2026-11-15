import { getAllToolsByCategory, type Tool } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { PRIVACY_HUB_GROUPS } from "@/data/privacy-hub-groups";
import { SITE_URL } from "@/constants/config";

// Literal metadata (online-tools precedent): this hub is not a registry
// tool, so there is no registry title or description to fall back on,
// and the values below are checked by scripts/validate-page-metadata.ts
// (title ≤60, description 100–160, including the OG/Twitter copies).
// Robots are index: true, follow: true: unlike the YouTube hub, no
// monetization rule marks the privacy-tools category risky, so the hub
// is listed in both sitemaps. The hub itself checks nothing and stores
// nothing; several of the listed tools look up public information from
// outside services, so the copy below does not claim blanket
// client-side processing — each tool page states its own model.
export const metadata = {
	title: "Free Privacy & Security Tools | SopKit",
	description:
		"Browse 23 free privacy and security helpers: check links, headers and certificates, test email deliverability, and generate consent and compliance documents.",
	keywords:
		"privacy tools, security tools, phishing url checker, ssl certificate checker, password strength checker, email validator, gdpr compliance checker, cookie consent generator, pii scrubber, ai text detector",
	alternates: {
		canonical: `${SITE_URL}/privacy-tools`,
	},
	openGraph: {
		title: "Free Privacy & Security Tools | SopKit",
		description:
			"Browse 23 free privacy and security helpers: check links, headers and certificates, test email deliverability, and generate consent and compliance documents.",
		url: `${SITE_URL}/privacy-tools`,
		siteName: "SopKit",
		images: [
			{
				url: "/og-image.jpg",
				width: 1200,
				height: 630,
				alt: "Free Privacy & Security Tools",
			},
		],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Free Privacy & Security Tools | SopKit",
		description:
			"Browse 23 free privacy and security helpers: check links, headers and certificates, test email deliverability, and generate consent and compliance documents.",
		images: ["/og-image.jpg"],
	},
	robots: { index: true, follow: true },
};

export default function PrivacyHub() {
	const tools = getAllToolsByCategory("privacy-tools");
	const byId = new Map(tools.map((tool) => [tool.id, tool]));
	const groups = PRIVACY_HUB_GROUPS.map((group) => ({
		heading: group.heading,
		blurb: group.blurb,
		tools: group.toolIds.map((id) => byId.get(id)).filter((tool): tool is Tool => Boolean(tool)),
	}));

	return (
		<>
			<HubPage
				title="Privacy & Security Tools — Free Checks & Generators"
				description="Browse free privacy and security helpers for link, header and certificate checks, email safety and compliance documents. Each tool page explains its own processing model."
				route="/privacy-tools"
				tools={tools}
				groups={groups}
				badge="Privacy & security"
				includeSiteSchema={false}
				includeItemList={false}
			>
				<HubProse title="How these privacy tools work">
					<HubParagraph>
						The shelf groups detectors and checkers for links, domains, headers and certificates, email validation and deliverability tests, and generators for consent banners, policies and breach paperwork.
					</HubParagraph>
					<HubParagraph>
						Some of these tools look up public information — a domain, a certificate or a breach record — so they necessarily touch an outside service, while others work on text you paste in. Each tool page states its own processing model; read it before pasting anything, and never paste passwords, credentials or private personal data into a checker.
					</HubParagraph>
					<HubParagraph>
						Generated policies and notices are templates. Have them reviewed by someone qualified before you publish them.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
