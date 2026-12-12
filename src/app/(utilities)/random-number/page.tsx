import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Random Number Generator",
	description: "Secure random numbers in any range, unique or sorted. Free Random Number Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/random-number",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-number");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="random-number" />
		</ToolLayout>
	);
}
