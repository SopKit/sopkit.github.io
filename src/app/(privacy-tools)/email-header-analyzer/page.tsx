import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "Email Header Analyzer",
	description: "Paste an email header to see SPF, DKIM and DMARC results, whether they match the From domain, and the delay at each server. Shows no location of the sender.",
	route: "/email-header-analyzer",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/email-header-analyzer");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="email-header-analyzer" />
		</ToolLayout>
	);
}
