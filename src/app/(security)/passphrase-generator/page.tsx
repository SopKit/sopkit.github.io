import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Passphrase Generator",
	description: "Make a passphrase from the EFF list of 7,776 words. Choose 3 to 20 words and the separator, and see how long it would take to guess it.",
	route: "/passphrase-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/passphrase-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="passphrase-generator" />
		</ToolLayout>
	);
}
