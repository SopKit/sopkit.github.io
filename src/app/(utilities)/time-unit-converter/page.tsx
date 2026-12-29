import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Time Unit Converter",
	description: "Convert nanoseconds through centuries using Gregorian averages for calendar units. Free Time Unit Converter on SopKit. Runs locally in your browser, no signup.",
	route: "/time-unit-converter",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/time-unit-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="time-unit-converter" />
		</ToolLayout>
	);
}
