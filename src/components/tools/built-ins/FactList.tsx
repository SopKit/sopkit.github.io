import type { ReactNode } from "react";

export interface Fact {
	label: string;
	value: ReactNode;
	hint?: string;
}

/** Names on the left, values on the right, under each other on phones. */
export function FactList({ facts, mono = false }: { facts: Fact[]; mono?: boolean }) {
	return (
		<dl className="divide-y divide-(--color-border)">
			{facts.map((fact) => (
				<div key={fact.label} className="grid gap-1 py-2 text-sm sm:grid-cols-[11rem_1fr] sm:gap-4">
					<dt className="text-(--color-text-secondary)">{fact.label}</dt>
					<dd className="min-w-0 space-y-0.5">
						<span className={`block break-words [overflow-wrap:anywhere] text-(--color-text-primary) ${mono ? "font-mono" : "font-medium"}`}>{fact.value}</span>
						{fact.hint && <span className="block text-xs [overflow-wrap:anywhere] text-(--color-text-secondary)">{fact.hint}</span>}
					</dd>
				</div>
			))}
		</dl>
	);
}
