import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "SSL Certificate Checker",
	description: "See when an SSL certificate expires, who issued it and which names it covers. Explains expired, wrong-name and incomplete-chain errors, one name at a time.",
	route: "/ssl-certificate-checker",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ssl-certificate-checker");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="ssl-certificate-checker" />
		</ToolLayout>
	);
}
