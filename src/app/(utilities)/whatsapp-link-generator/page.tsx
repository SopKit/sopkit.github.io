import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "WhatsApp Link Generator",
	description: "Make a wa.me link and QR code that open a WhatsApp chat with your number and a ready message. Removes the +, spaces and leading 0 that break such links.",
	route: "/whatsapp-link-generator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/whatsapp-link-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<IntentToolDispatcher toolId={tool.id} />
			</ToolLayout>
		</>
	);
}
