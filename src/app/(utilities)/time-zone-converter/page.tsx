import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import TimeZoneConverter from "@/components/tools/utilities/TimeZoneConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Time Zone Converter",
	description: "Convert a date and time between any time zones with correct daylight saving handling, see UTC offsets, and find shared working hours for a meeting.",
	route: "/time-zone-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/time-zone-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TimeZoneConverter />
		</ToolLayout>
	);
}
