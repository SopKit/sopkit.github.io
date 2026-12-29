import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "SPF, DKIM and DMARC Checker",
	description: "Check a domain's SPF, DKIM and DMARC records live, count SPF lookups and see what to fix. Tries 17 common DKIM selectors. Does not predict inbox placement.",
	route: "/email-deliverability-checker",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/email-deliverability-checker");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="email-deliverability-checker" />
		</ToolLayout>
	);
}
