import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import DomainNameGenerator from "@/components/tools/generators/DomainNameGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Domain Name Generator",
	description: "Turn one to three words into valid domain names: joined, swapped, hyphenated or with a short word added, across 12 endings. Copy the list to a registrar.",
	route: "/domain-name-generator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/domain-name-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<DomainNameGenerator />
		</ToolLayout>
	);
}
