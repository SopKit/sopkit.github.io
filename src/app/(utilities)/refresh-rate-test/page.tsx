import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import RefreshRateTest from "@/components/tools/device/RefreshRateTest";

export const metadata = generateToolMetadata({
	name: "Refresh Rate Test",
	description: "Measure how many frames per second your browser is really drawing, compare it with common monitor rates and see 30, 60 and full speed side by side.",
	route: "/refresh-rate-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/refresh-rate-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<RefreshRateTest />
		</ToolLayout>
	);
}
