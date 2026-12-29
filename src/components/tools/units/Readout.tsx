import type { ReactNode } from "react";

/** Two-column list of result lines. The value wraps instead of being cut on a phone. */
export function Readout({ rows }: { rows: { label: string; value: ReactNode; note?: string }[] }) {
	return (
		<dl className="divide-y divide-(--color-border) text-sm">
			{rows.map((row) => (
				<div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
					<dt className="min-w-0 text-(--color-text-secondary)">
						{row.label}
						{row.note && <span className="block text-xs">{row.note}</span>}
					</dt>
					<dd className="max-w-[70%] shrink-0 break-words text-right font-mono font-medium text-(--color-text-primary)">{row.value}</dd>
				</div>
			))}
		</dl>
	);
}
