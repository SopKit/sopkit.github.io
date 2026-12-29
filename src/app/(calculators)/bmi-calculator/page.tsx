import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import BuiltInCalculators from "@/components/tools/built-ins/BuiltInCalculators";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "BMI Calculator",
	description: "Find your adult BMI in kg and cm or in pounds and feet. See the WHO class, the lower cut-offs used in India, and the normal weight for your height.",
	route: "/bmi-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/bmi-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInCalculators kind="bmi-calculator" />
		</ToolLayout>
	);
}
