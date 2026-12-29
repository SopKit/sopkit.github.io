import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Font Viewer and Inspector",
	description: "Preview a TTF, OTF, WOFF or WOFF2 font without installing it. See its weight, metrics, license and character map, and which letters are missing.",
	route: "/font-inspector",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/font-inspector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="font-inspector" />
		</ToolLayout>
	);
}
