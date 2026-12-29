import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Hue Shift",
	description: "Rotate every color around the color wheel. Free Hue Shift on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/hue-shift",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/hue-shift");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="hue-shift" />
		</ToolLayout>
	);
}
