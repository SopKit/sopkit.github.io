import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { EnvFileConverter } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: ".env File Converter",
	description: "Convert .env files to JSON, Docker -e flags, Docker Compose, Kubernetes env and shell exports entirely in your browser. Secrets never upload.",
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
			<EnvFileConverter />
		</ToolLayout>
	);
}
