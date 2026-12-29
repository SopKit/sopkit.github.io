import type { ReactNode } from "react";

interface CalcResultProps {
	/** The answer the visitor came for. */
	label: string;
	value: string;
	detail?: ReactNode;
	rows?: [label: string, value: string][];
	note?: ReactNode;
}

/** One big answer, then the supporting figures as a plain list. */
export function CalcResult({ label, value, detail, rows = [], note }: CalcResultProps) {
	return (
		<>
			<div className="space-y-1">
				<p className="text-sm text-(--color-text-secondary)">{label}</p>
				<p className="text-3xl font-bold tracking-tight break-words">{value}</p>
				{detail && <p className="text-sm">{detail}</p>}
			</div>
			{rows.length > 0 && (
				<dl className="text-sm">
					{rows.map(([name, figure], i) => (
						<div key={`${i}-${name}`} className="flex items-baseline justify-between gap-4 border-t border-(--color-border) py-2">
							<dt className="text-(--color-text-secondary)">{name}</dt>
							<dd className="text-right font-mono font-medium">{figure}</dd>
						</div>
					))}
				</dl>
			)}
			{note && <p className="text-xs leading-relaxed text-(--color-text-secondary)">{note}</p>}
		</>
	);
}

export function CalcError({ children }: { children: ReactNode }) {
	return (
		<p role="alert" className="text-sm text-(--color-text-error)">
			{children}
		</p>
	);
}
