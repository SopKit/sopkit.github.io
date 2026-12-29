import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "Cookie Consent Banner Generator",
	description: "Generate a cookie banner that keeps analytics and ad scripts off until visitors agree, with equal accept and reject buttons. You must mark your own scripts.",
	route: "/cookie-consent-generator",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/cookie-consent-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="cookie-consent-generator" />
		</ToolLayout>
	);
}
