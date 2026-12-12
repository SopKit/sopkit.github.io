import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import JSONMinifierTool from "@/components/tools/developer/JSONMinifierTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "JSON Minify",
	description: "Private JSON Minify: privately compress code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/json-minify",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/json-minify");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<JSONMinifierTool />
		</ToolLayout>
	);
}
