import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Decrypt File",
	description: "Open a .enc file encrypted with Encrypt File. Free Decrypt File on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/decrypt-file",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/decrypt-file");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="decrypt-file" />
		</ToolLayout>
	);
}
