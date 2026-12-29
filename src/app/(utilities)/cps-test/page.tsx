import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import CpsTest from "@/components/tools/device/CpsTest";

export const metadata = generateToolMetadata({
	name: "CPS Test",
	description: "Measure how many times you click or press the spacebar per second over a fixed time, with best scores kept on your device.",
	route: "/cps-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/cps-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CpsTest />
		</ToolLayout>
	);
}
