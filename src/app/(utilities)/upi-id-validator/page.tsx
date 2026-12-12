import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { UpiValidator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "UPI ID Validator & Pay Link",
	description: "Validate a UPI ID format, split handle and bank suffix, and build a upi://pay link with amount for sharing or QR codes. Free, no signup.",
	route: "/upi-id-validator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/upi-id-validator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UpiValidator />
		</ToolLayout>
	);
}
