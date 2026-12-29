import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Git Command Reference",
	description: "Everyday git commands, with undo recipes. Free Git Command Reference on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/git-commands",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/git-commands");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="git-commands" />
		</ToolLayout>
	);
}
