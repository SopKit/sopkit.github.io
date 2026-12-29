import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "LinkedIn Banner Maker",
	description: "Make a 1584 × 396 LinkedIn banner or a 1512 × 256 page cover. Shows the corner behind your profile photo and keeps your text to the right of it.",
	route: "/linkedin-banner-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/linkedin-banner-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="linkedin-banner-image" />
		</ToolLayout>
	);
}
