import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Random Color Generator",
	description: "Random colors with HEX, RGB and HSL. Free Random Color Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/random-color",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-color");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="random-color" />
		</ToolLayout>
	);
}
