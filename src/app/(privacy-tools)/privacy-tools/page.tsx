import { getAllToolsByCategory, type Tool } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { PRIVACY_HUB_GROUPS } from "@/data/privacy-hub-groups";
import { constructPageMetadata } from "@/seo/metadata";

// Page metadata, not generateToolMetadata: this hub is not in the registry.
// It stays indexable, because no monetization rule marks the privacy-tools
// category risky. Several of the listed tools ask an outside service, so the
// copy below makes no blanket claim that everything stays in the browser.
export const metadata = constructPageMetadata({
	title: "Free Privacy & Security Tools | SopKit",
	description:
		"Check a link, a website's headers or certificate, email records and passwords, and draft cookie banners, breach notices and data retention rules.",
	pathname: "/privacy-tools",
});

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
				title="Privacy & Security Tools — Checks and First Drafts"
				description="Find out where a link leads, whether a password has leaked and what a site or an email gives away. Then draft the notices and records that privacy law asks for."
				route="/privacy-tools"
				tools={tools}
				groups={groups}
				badge="Privacy & security"
				includeSiteSchema={false}
				includeItemList={false}
			>
				<HubProse title="How these privacy tools work">
					<HubParagraph>
						Link, domain, header and certificate checks come first, then pages for email, then drafts of banners, records and notices. The two pages about AI text and AI images report signs and labels. They cannot prove who made something.
					</HubParagraph>
					<HubParagraph>
						Some of these tools look up public information, such as a domain, a certificate or a breach record, and therefore ask an outside service. Others only read the text you paste. Each page says which it is. The Data Breach Checker sends the first five characters of a password&apos;s hash, never the password.
					</HubParagraph>
					<HubParagraph>
						Banners, notices and policies are drafts. Have somebody who knows the law check them before you publish or send them.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
