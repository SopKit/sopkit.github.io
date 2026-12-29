import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Dice Roller & Coin Flip",
	description: "Roll any dice (d4–d100) or flip a coin. Free Dice Roller & Coin Flip on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/dice-roller",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/dice-roller");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="dice-roller" />
		</ToolLayout>
	);
}
