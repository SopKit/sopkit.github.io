import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Decrypt Text",
	description: "Open a message that was encrypted on SopKit: paste the block, enter the password, read the text. With help when decryption fails.",
	route: "/decrypt-text",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/decrypt-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="decrypt-text" />
		</ToolLayout>
	);
}
