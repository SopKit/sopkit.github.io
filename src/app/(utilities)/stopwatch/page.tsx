import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import Stopwatch from "@/components/tools/utilities/Stopwatch";

export const metadata = generateToolMetadata({
	name: "Stopwatch",
	description: "Online stopwatch with laps, keyboard keys and hundredths of a second. Marks the fastest and slowest lap, survives a reload and saves laps as CSV.",
	route: "/stopwatch",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/stopwatch");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<Stopwatch />
		</ToolLayout>
	);
}
