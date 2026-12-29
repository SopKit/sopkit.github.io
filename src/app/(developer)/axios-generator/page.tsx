import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Axios Code Generator",
	description: "Axios request code for any request. Free Axios Code Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/axios-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/axios-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="axios-generator" />
		</ToolLayout>
	);
}
