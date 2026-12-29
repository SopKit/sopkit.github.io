import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "X / Twitter Header (1500×500)",
	description: "Profile header with avatar overlap guide. Free X / Twitter Header (1500×500) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/x-header-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/x-header-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="x-header-image" />
		</ToolLayout>
	);
}
