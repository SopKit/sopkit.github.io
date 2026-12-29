import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import WebTools from "@/components/tools/impl/WebTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Website Cost Calculator",
	description: "Budget for a website from your own hourly rate and hours for pages, design, content or a shop. Shows a build range and what it costs in the first year.",
	route: "/website-cost-calculator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/website-cost-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<WebTools defaultTab="cost" />
		</ToolLayout>
	);
}
