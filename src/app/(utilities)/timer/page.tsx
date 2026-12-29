import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import CountdownTimer from "@/components/tools/utilities/CountdownTimer";

export const metadata = generateToolMetadata({
	name: "Online Timer with Alarm",
	description: "Set a timer in hours, minutes and seconds with an alarm you can test first. Shows in the tab title and stays right in the background, but cannot wake a phone.",
	route: "/timer",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/timer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CountdownTimer />
		</ToolLayout>
	);
}
