import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import CreditCardGeneratorTool from "@/components/tools/security/CreditCardGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Test Card Numbers",
	description: "Card numbers for testing payment forms: the list Stripe publishes, plus made-up numbers with a right or wrong check digit. They cannot pay for anything.",
	route: "/credit-card-generator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/credit-card-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CreditCardGeneratorTool />
		</ToolLayout>
	);
}
