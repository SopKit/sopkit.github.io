import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import SwpCalculator from "@/components/tools/calculators/SwpCalculator";

export const metadata = generateToolMetadata({
	name: "SWP Calculator",
	description: "See how long a mutual fund investment lasts when you withdraw a fixed amount every month, with an optional yearly increase in the withdrawal.",
	route: "/swp-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/swp-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SwpCalculator />
		</ToolLayout>
	);
}
