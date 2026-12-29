import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Rounded Corners",
	description: "Round the corners of any image (transparent PNG). Free Rounded Corners on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/rounded-corners",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/rounded-corners");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="rounded-corners" />
		</ToolLayout>
	);
}
