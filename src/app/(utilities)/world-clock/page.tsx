import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import WorldClock from "@/components/tools/utilities/WorldClock";

export const metadata = generateToolMetadata({
	name: "World Clock",
	description: "See the time now in cities around the world, how many hours ahead or behind you they are, and when their clocks change next. Uses your device's clock.",
	route: "/world-clock",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/world-clock");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<WorldClock />
		</ToolLayout>
	);
}
