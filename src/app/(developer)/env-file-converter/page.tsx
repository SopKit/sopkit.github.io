import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import EnvFileConverterTool from "@/components/tools/developer/EnvFileConverterTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: ".env File Converter",
	description: "Convert a .env file to JSON, docker run, Docker Compose, Kubernetes env or Secret, shell or PowerShell. Handles $ and # and stays in your browser.",
	route: "/env-file-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/env-file-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<EnvFileConverterTool />
		</ToolLayout>
	);
}
