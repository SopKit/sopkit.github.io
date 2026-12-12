import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Exponent & Root Calculator",
	description: "Powers and nth roots. Free Exponent & Root Calculator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/exponent-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/exponent-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="exponent-calculator" />
		</ToolLayout>
	);
}
