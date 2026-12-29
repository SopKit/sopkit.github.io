import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Secret Key Generator",
	description: "256-bit keys as hex, Base64 or Base64URL. Free Secret Key Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/secret-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/secret-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="secret-generator" />
		</ToolLayout>
	);
}
