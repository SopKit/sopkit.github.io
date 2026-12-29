import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Title Case",
	description: "Convert text to Title Case. Free Title Case on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/title-case",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/title-case");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="title-case" />
		</ToolLayout>
	);
}
