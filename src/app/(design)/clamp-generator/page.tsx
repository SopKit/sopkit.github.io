import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSS clamp() Generator",
	description: "Fluid font sizes and spacing between two viewport widths. Free CSS clamp() Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/clamp-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/clamp-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="clamp-generator" />
		</ToolLayout>
	);
}
