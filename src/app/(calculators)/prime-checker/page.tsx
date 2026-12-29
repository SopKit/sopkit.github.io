import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Prime Number Checker",
	description: "Is it prime? Prime factorization and the next prime. Free Prime Number Checker on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/prime-checker",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/prime-checker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="prime-checker" />
		</ToolLayout>
	);
}
