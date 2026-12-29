import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PascalCase",
	description: "Convert text to PascalCase. Free PascalCase on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pascal-case",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pascal-case");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pascal-case" />
		</ToolLayout>
	);
}
