import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Random Base64 / Key Generator",
	description: "Secure random bytes as hex, Base64 and Base64URL. Free Random Base64 / Key Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/random-base64",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-base64");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="random-base64" />
		</ToolLayout>
	);
}
