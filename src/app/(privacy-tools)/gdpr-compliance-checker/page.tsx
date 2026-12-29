import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "GDPR Checklist and Privacy Policy Checker",
	description: "Work through 16 GDPR duties with article numbers, and scan a privacy policy for the points of Article 13. A to-do list, not a certificate or legal advice.",
	route: "/gdpr-compliance-checker",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/gdpr-compliance-checker");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="gdpr-compliance-checker" />
		</ToolLayout>
	);
}
