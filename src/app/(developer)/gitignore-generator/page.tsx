import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Gitignore Generator",
	description: "Combine templates for Node, Python, Go, Rust, Next.js, IDEs and OSes. Free Gitignore Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/gitignore-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/gitignore-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="gitignore-generator" />
		</ToolLayout>
	);
}
