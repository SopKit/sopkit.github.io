import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Subnet Splitter",
	description: "Divide a network into equal smaller subnets. Free Subnet Splitter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/cidr-splitter",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/cidr-splitter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="cidr-splitter" />
		</ToolLayout>
	);
}
