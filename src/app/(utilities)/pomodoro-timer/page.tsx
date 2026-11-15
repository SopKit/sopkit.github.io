import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PomodoroTimer from "@/components/tools/utilities/PomodoroTimer";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Pomodoro Timer",
	description: "A Pomodoro timer with editable focus and break lengths, long breaks every four sessions, tab-title countdown, optional beep and desktop notifications.",
	route: "/pomodoro-timer",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/pomodoro-timer");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PomodoroTimer />
		</ToolLayout>
	);
}
