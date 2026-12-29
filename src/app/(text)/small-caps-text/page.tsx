import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Small Caps Text",
	description: "sᴍᴀʟʟ ᴄᴀᴘs Unicode text. Free Small Caps Text on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/small-caps-text",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/small-caps-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="small-caps-text" />
		</ToolLayout>
	);
}
