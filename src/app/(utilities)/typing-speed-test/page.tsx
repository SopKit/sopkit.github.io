import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { TypingSpeedTest } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Typing Speed Test",
	description: "Test your typing speed in words per minute with live character accuracy on practice paragraphs. Free online WPM test, no signup needed.",
	route: "/typing-speed-test",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/typing-speed-test");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TypingSpeedTest />
		</ToolLayout>
	);
}
