import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PNG Validator",
	description: "Check if a PNG is corrupted. Tests the signature, every CRC, the chunk order and the packed pixels, and names the byte where the fault is. No repair.",
	route: "/png-validator",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/png-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="png-validator" />
		</ToolLayout>
	);
}
