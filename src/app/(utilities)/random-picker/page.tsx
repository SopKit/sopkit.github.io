import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import NameWheel from "@/components/tools/utilities/NameWheel";

export const metadata = generateToolMetadata({
	name: "Random Name Picker Wheel",
	description: "Spin a wheel of names, make a yes or no wheel, or draw several winners from a list. Every line has the same chance. Up to 500 names on the wheel.",
	route: "/random-picker",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-picker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<NameWheel />
		</ToolLayout>
	);
}
