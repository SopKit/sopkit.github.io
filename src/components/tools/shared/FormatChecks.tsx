import { Check, X } from "lucide-react";

/** Pass or fail line for every part of a format, with the outcome in words for screen readers. */
export function FormatChecks({ checks }: { checks: readonly { label: string; ok: boolean }[] }) {
	return (
		<ul className="space-y-2 text-sm">
			{checks.map(({ label, ok }) => (
				<li key={label} className="flex items-start gap-2">
					{ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-success)" aria-hidden="true" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-error)" aria-hidden="true" />}
					<span>
						<span className="sr-only">{ok ? "Passed: " : "Failed: "}</span>
						{label}
					</span>
				</li>
			))}
		</ul>
	);
}
