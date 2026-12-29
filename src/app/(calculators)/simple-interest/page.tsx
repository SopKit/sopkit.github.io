import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Simple Interest",
	description: "Interest on a principal without compounding. Free Simple Interest on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/simple-interest",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/simple-interest");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="simple-interest" />
		</ToolLayout>
	);
}
