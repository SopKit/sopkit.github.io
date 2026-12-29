import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HTTP Status Codes",
	description: "Every status code with meaning and usage. Free HTTP Status Codes on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/http-status",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/http-status");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="http-status" />
		</ToolLayout>
	);
}
