import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import CrontabGeneratorTool from "@/components/tools/developer/CrontabGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "Crontab Expression Generator",
	description: "Private Crontab Expression: privately generate code and data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/crontab-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/crontab-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CrontabGeneratorTool />
		</ToolLayout>
	);
}
