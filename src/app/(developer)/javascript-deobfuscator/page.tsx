import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BuiltInMarkup from "@/components/tools/built-ins/BuiltInMarkup";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "JavaScript DeObfuscator",
	description: "Private JavaScript DeObfuscator: privately process code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/javascript-deobfuscator",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/javascript-deobfuscator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInMarkup toolId="javascript-deobfuscator" />
		</ToolLayout>
	);
}
