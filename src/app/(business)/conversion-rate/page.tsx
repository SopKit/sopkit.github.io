import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Conversion Rate Calculator",
	description: "Conversions as a share of visitors. Free Conversion Rate Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/conversion-rate",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/conversion-rate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="conversion-rate" />
		</ToolLayout>
	);
}
