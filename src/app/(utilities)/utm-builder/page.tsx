import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UTMBuilderTool from "@/components/tools/utilities/UTMBuilderTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "UTM Builder",
	description: "Build UTM campaign links for one or many pages, with a QR code. Shows the Google Analytics 4 channel your medium leads to and keeps existing parameters.",
	route: "/utm-builder",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/utm-builder");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UTMBuilderTool />
		</ToolLayout>
	);
}
