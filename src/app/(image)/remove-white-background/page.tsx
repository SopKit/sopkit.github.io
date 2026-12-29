import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove White Background",
	description: "Make the white in a logo, scan or drawing transparent, including inside letters, without a pale halo. Adjustable range for grey paper. Saves a PNG.",
	route: "/remove-white-background",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/remove-white-background");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="remove-white-background" />
		</ToolLayout>
	);
}
