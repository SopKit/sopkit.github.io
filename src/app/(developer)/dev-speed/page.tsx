import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Code Typing Test",
	description: "Typing test with real code in JavaScript, Python, Rust, Go, SQL and more, or your own. Shows speed, accuracy and the symbols you miss most often.",
	route: "/dev-speed",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/dev-speed");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="dev-speed" />
		</ToolLayout>
	);
}
