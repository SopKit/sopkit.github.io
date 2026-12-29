import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sepia Filter",
	description: "Turn a photo sepia brown at any strength from 0 to 100%. Uses the same formula as CSS sepia(), works on many photos at once and keeps their size.",
	route: "/sepia-filter",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sepia-filter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sepia-filter" />
		</ToolLayout>
	);
}
