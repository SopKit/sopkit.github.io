import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sharpen Image",
	description: "Sharpen a photo with amount, radius and a limit that protects skin and sky. See what the numbers do to a real edge and what sharpening cannot fix.",
	route: "/sharpen-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sharpen-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sharpen-image" />
		</ToolLayout>
	);
}
