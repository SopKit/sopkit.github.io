import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "APNG Maker",
	description: "Make an animated PNG from 2 to 120 PNG pictures. Set the time for each frame and the number of plays, and keep soft transparency that GIF loses.",
	route: "/apng-maker",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/apng-maker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="apng-maker" />
		</ToolLayout>
	);
}
