"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface TextStat {
	label: string;
	value: number;
}

const plain = new Intl.NumberFormat("en-US");

/** Row of counts for the text counters; the first one or two are shown larger. */
export function TextStatGrid({ stats, lead = 2, className }: { stats: TextStat[]; lead?: number; className?: string }) {
	return (
		<dl className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)}>
			{stats.map(({ label, value }, index) => (
				<div
					key={label}
					className="flex flex-col-reverse rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-3 py-2"
				>
					<dt className="text-xs text-(--color-text-secondary)">{label}</dt>
					<dd className={cn("font-semibold tabular-nums text-(--color-text-primary)", index < lead ? "text-2xl" : "text-lg")}>
						{plain.format(value)}
					</dd>
				</div>
			))}
		</dl>
	);
}

/** Tells screen readers the result once typing pauses, instead of on every key. */
export function PausedStatus({ message }: { message: string }) {
	const [spoken, setSpoken] = useState("");
	useEffect(() => {
		const timer = window.setTimeout(() => setSpoken(message), 1200);
		return () => window.clearTimeout(timer);
	}, [message]);
	return (
		<p role="status" className="sr-only">
			{spoken}
		</p>
	);
}
