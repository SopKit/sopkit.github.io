import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { DataSizeConverter } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Data Size Converter",
	description: "Convert between bytes, KB, MB, GB, TB and binary KiB, MiB, GiB units, and estimate download time at your Mbps speed. Free, no signup.",
	route: "/data-size-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/data-size-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<DataSizeConverter />
		</ToolLayout>
	);
}
