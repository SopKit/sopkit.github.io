import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "IPv6 Calculator",
	description: "Compress, expand and analyse IPv6 addresses and prefixes. Free IPv6 Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/ipv6-calculator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ipv6-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ipv6-calculator" />
		</ToolLayout>
	);
}
