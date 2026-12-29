import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GCD & LCM Calculator",
	description: "Greatest common divisor and least common multiple. Free GCD & LCM Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/gcd-lcm",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/gcd-lcm");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="gcd-lcm" />
		</ToolLayout>
	);
}
