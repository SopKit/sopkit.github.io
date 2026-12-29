import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Random Hex Generator",
	description: "Generate random hex by bytes or by digits, up to 500 values, with capitals or 0x if needed. 32 bytes give a 64-digit, 256-bit key.",
	route: "/random-hex",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-hex");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="random-hex" />
		</ToolLayout>
	);
}
