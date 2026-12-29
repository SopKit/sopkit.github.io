import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BuiltInCalculators from "@/components/tools/built-ins/BuiltInCalculators";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "AdSense Calculator",
	description: "Estimate AdSense income from page views and your page RPM, or from clicks if you have no ads yet. See the month, the year and the traffic you need.",
	route: "/adsense-calculator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/adsense-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInCalculators kind="adsense-calculator" />
		</ToolLayout>
	);
}
