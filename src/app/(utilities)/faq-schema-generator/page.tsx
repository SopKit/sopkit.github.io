import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import FaqSchemaGenerator from "@/components/tools/built-ins/FaqSchemaGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "FAQ Schema Generator",
	description: "Private FAQ Schema: privately generate web data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/faq-schema-generator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/faq-schema-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<FaqSchemaGenerator />
		</ToolLayout>
	);
}
