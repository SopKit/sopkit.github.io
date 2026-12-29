import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Git Branch Name Generator",
	description: "Clean branch names from a ticket and description. Free Git Branch Name Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/git-branch-name",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/git-branch-name");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="git-branch-name" />
		</ToolLayout>
	);
}
