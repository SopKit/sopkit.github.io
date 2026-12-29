import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "chmod Calculator",
	description: "Unix permissions: checkboxes, octal, symbolic and umask. Free chmod Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/chmod-calculator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/chmod-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="chmod-calculator" />
		</ToolLayout>
	);
}
