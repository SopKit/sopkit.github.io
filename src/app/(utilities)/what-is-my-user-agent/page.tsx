import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UserAgentTool from "@/components/tools/built-ins/UserAgentTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "What Is My User Agent",
	description: "Private What Is My User Agent: privately process web data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/what-is-my-user-agent",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/what-is-my-user-agent");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UserAgentTool />
		</ToolLayout>
	);
}
