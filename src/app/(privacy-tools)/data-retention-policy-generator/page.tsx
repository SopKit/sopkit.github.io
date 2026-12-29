import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "Data Retention Policy Generator",
	description: "Draft a data retention policy with legal periods for India, the UK and the US and their sources. Your own decisions stay in brackets. A draft, not legal advice.",
	route: "/data-retention-policy-generator",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/data-retention-policy-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="data-retention-policy-generator" />
		</ToolLayout>
	);
}
