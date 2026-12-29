import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SemVer Calculator",
	description: "Parse, compare and bump versions; check npm ranges. Free SemVer Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/semver-calculator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/semver-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="semver-calculator" />
		</ToolLayout>
	);
}
