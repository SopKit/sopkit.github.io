import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "Domain Age and Reputation Checker",
	description: "Find a domain's registration date, age, registrar and expiry, and ask Cloudflare's malware list about it. Shows facts and gaps, not a trust score.",
	route: "/domain-reputation-checker",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/domain-reputation-checker");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="domain-reputation-checker" />
		</ToolLayout>
	);
}
