import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "BMP to PNG",
	description: "Convert BMP images to PNG, one or many. Free BMP to PNG on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/bmp-to-png",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/bmp-to-png");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="bmp-to-png" />
		</ToolLayout>
	);
}
