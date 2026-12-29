import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import TypingSpeedTest from "@/components/tools/utilities/TypingSpeedTest";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Typing Speed Test",
	description: "English typing test of 1 to 10 minutes: gross and net words per minute, accuracy and key depressions per hour. One slip counts once, not to the end.",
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
