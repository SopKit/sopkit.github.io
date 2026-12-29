import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import ReactionTimeTest from "@/components/tools/device/ReactionTimeTest";

export const metadata = generateToolMetadata({
	name: "Reaction Time Test",
	description: "Click when the panel changes colour and see your reaction time in milliseconds, with the average, median and best of five tries.",
	route: "/reaction-time-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/reaction-time-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ReactionTimeTest />
		</ToolLayout>
	);
}
