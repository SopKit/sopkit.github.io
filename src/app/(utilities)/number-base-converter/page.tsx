import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Number Base Converter",
	description: "Binary, octal, decimal, hex and any base 2–36, any size. Free Number Base Converter on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/number-base-converter",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/number-base-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="number-base-converter" />
		</ToolLayout>
	);
}
