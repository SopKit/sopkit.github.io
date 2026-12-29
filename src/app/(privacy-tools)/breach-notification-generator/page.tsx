import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "Data Breach Notification Generator",
	description: "Draft a data breach notice under GDPR Articles 33 and 34 or India's DPDP rule 7, and see when the 72 hours end. Gaps stay visible. A draft, not legal advice.",
	route: "/breach-notification-generator",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/breach-notification-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="breach-notification-generator" />
		</ToolLayout>
	);
}
