import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UserAgentTool from "@/components/tools/built-ins/UserAgentTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "What Is My User Agent",
	description: "Copy the full User-Agent of your browser and see what each piece means. Also shows the client hints that hold the version and system it leaves out.",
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
