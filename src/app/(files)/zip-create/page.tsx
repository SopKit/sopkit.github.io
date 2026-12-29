import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "ZIP Creator",
	description: "Bundle files and folders into a ZIP. Free ZIP Creator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/zip-create",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/zip-create");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="zip-create" />
		</ToolLayout>
	);
}
