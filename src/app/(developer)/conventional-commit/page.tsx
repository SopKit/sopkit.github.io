import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Conventional Commit Builder",
	description: "Well-formed commit messages with type, scope and breaking changes. Free Conventional Commit Builder on SopKit. Runs locally in your browser, no signup.",
	route: "/conventional-commit",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/conventional-commit");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="conventional-commit" />
		</ToolLayout>
	);
}
