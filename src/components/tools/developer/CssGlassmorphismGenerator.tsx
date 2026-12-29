"use client";

import { CssLab } from "@/components/tools/css-lab/CssLab";
import { ToolShell } from "@/components/tools/shared/design-system";
import { glass } from "@/lib/css/lab/glass";

export default function CssGlassmorphismGenerator() {
	return (
		<ToolShell>
			<CssLab definition={glass} />
		</ToolShell>
	);
}
