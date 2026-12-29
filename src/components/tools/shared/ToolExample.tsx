import { getToolExample } from "@/data/tool-examples";

// Short "Example" section with a sample input/output pair, shown right
// under the tool workspace for tools that have one (issue #14).
// Renders nothing for tools without an example entry.
export function ToolExample({ toolId }: { toolId: string }) {
	const example = getToolExample(toolId);
	if (!example) return null;

	return (
		<section
			aria-label="Example"
			className="rounded-2xl border border-border/60 bg-card/40 p-4 sm:p-5 space-y-2 [overflow-wrap:anywhere]"
		>
			<h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
				Example
			</h2>
			<p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
				<span className="font-medium text-foreground">Input:</span> {example.input}
			</p>
			<p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
				<span className="font-medium text-foreground">Output:</span> {example.output}
			</p>
		</section>
	);
}
