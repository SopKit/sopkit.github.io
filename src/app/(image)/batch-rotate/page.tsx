import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Rotate Images",
	description: "Rotate many photos at once by 90°, 180° or any angle, or mirror them. A rule turns only wide or only tall pictures. PNG pixels stay exact. ZIP download.",
	route: "/batch-rotate",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/batch-rotate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="batch-rotate" />
		</ToolLayout>
	);
}
