import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Wi-Fi QR Code",
	description: "Let guests join your Wi-Fi by scanning. Free Wi-Fi QR Code on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/wifi-qr",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/wifi-qr");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="wifi-qr" />
		</ToolLayout>
	);
}
