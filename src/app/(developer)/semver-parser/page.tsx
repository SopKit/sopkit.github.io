import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SemVer Parser",
	description: "Major, minor, patch, pre-release and build parts. Free SemVer Parser on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/semver-parser",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/semver-parser");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="semver-parser" />
		</ToolLayout>
	);
}
