"use client";

import { useState } from "react";
import { ToolField, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Readout } from "@/components/tools/units/Readout";
import { Input } from "@/components/ui/input";
import { localLandArea } from "@/lib/units/local-land";

/** For a bigha, katha, marla or ground whose size the visitor knows, because the name alone does not fix it. */
export function LocalLandUnit() {
	const [count, setCount] = useState("2");
	const [size, setSize] = useState("27225");
	const result = localLandArea(count, size);
	const errorFor = (field: "count" | "size") => (result.ok === false && result.field === field ? result.error : undefined);

	return (
		<ToolPanel>
			<ToolSectionTitle
				title="Bigha, katha or another local unit"
				subtitle="The size changes with the state, and sometimes with the district. Type the size used where the land is."
			/>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<ToolField label="How many" fieldId="land-count" error={errorFor("count")}>
					<Input
						id="land-count"
						type="text"
						inputMode="decimal"
						autoComplete="off"
						value={count}
						onChange={(e) => setCount(e.target.value)}
						className="h-11 font-mono text-base"
					/>
				</ToolField>
				<ToolField label="Square feet in one" fieldId="land-size" hint="27,225 is the bigha of Rajasthan. Replace it with your local size." error={errorFor("size")}>
					<Input
						id="land-size"
						type="text"
						inputMode="decimal"
						autoComplete="off"
						value={size}
						onChange={(e) => setSize(e.target.value)}
						className="h-11 font-mono text-base"
					/>
				</ToolField>
			</div>
			<div aria-live="polite">
				{result.ok ? <Readout rows={result.rows} /> : <p className="text-sm text-(--color-text-secondary)">Correct the number above to see the area.</p>}
			</div>
		</ToolPanel>
	);
}
