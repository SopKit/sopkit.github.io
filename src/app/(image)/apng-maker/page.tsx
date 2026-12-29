import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Animated PNG Maker",
	description: "Make an APNG from still PNGs with individual frame durations and loop settings. Free Animated PNG Maker on SopKit. Runs locally in your browser, no signup.",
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
